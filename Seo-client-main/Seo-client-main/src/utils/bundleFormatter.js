/**
 * Formats bundle data to ensure it matches the required API structure
 * for both creating and updating pre-configured services
 *
 * @param {Object} data - Bundle data to format
 * @returns {Object} - Formatted data for API request
 */
export function formatBundleData(data) {
     // Create a standardized request object
     const formattedData = {
          name: data.name,
          description: data.description,
          bulletPoints: data.bulletPoints || [], // Add bullet points to the request body
          totalAmount: data.totalAmount,
          totalAmountInInr: data.totalAmountInInr,
          services: {
               service: data.services?.service || data.projectType,
               defaultCategories: [],
               activityCategories: []
          }
     }

     // Add ID for updates
     if (data._id) {
          formattedData.id = data._id
     }

     // Add all default categories from the service
     if (data.defaultCategoryIds && Array.isArray(data.defaultCategoryIds)) {
          formattedData.services.defaultCategories = data.defaultCategoryIds.map((id) => (typeof id === 'object' ? id._id : id))
     } else if (data.services?.defaultCategories && Array.isArray(data.services.defaultCategories)) {
          formattedData.services.defaultCategories = data.services.defaultCategories.map((cat) => (typeof cat === 'object' ? cat._id : cat))
     }

     // Process activity categories
     const activityCategories = data.services?.activityCategories || []

     // Create a map to consolidate services by category
     const categoryMap = new Map()

     activityCategories.forEach((category) => {
          const categoryId = category.category?._id || category.category

          if (!categoryId) return

          // Get or create category entry
          if (!categoryMap.has(categoryId)) {
               categoryMap.set(categoryId, {
                    category: categoryId,
                    subCategories: []
               })
          }

          const catEntry = categoryMap.get(categoryId)

          // Process subcategories
          ;(category.subCategories || []).forEach((subCat) => {
               const subCategoryId = subCat.subCategory?._id || subCat.subCategory

               if (!subCategoryId) return

               // Check if subcategory already exists
               let existingSubCat = catEntry.subCategories.find((sc) => sc.subCategory === subCategoryId)

               // Create new subcategory if needed
               if (!existingSubCat) {
                    existingSubCat = {
                         subCategory: subCategoryId,
                         selectedItems: []
                    }
                    catEntry.subCategories.push(existingSubCat)
               }

               // Add selected items
               ;(subCat.selectedItems || []).forEach((item) => {
                    const itemId = item.item?._id || item.item

                    if (!itemId) return

                    // Check if item already exists to avoid duplicates
                    const existingItem = existingSubCat.selectedItems.find((i) => i.item === itemId)

                    // Add or update item
                    if (!existingItem) {
                         existingSubCat.selectedItems.push({
                              item: itemId,
                              quantity: item.quantity || 1
                         })
                    } else {
                         // Update quantity if item already exists
                         existingItem.quantity = item.quantity || 1
                    }
               })
          })
     })

     // Process services from the form (if using direct services list)
     const services = data.services || []
     if (Array.isArray(services)) {
          services.forEach((service) => {
               const categoryId = service.activityCategoryId
               const subCategoryId = service.subCategoryId

               if (!categoryId || !subCategoryId || !service._id) return

               // Get or create category
               if (!categoryMap.has(categoryId)) {
                    categoryMap.set(categoryId, {
                         category: categoryId,
                         subCategories: []
                    })
               }

               const catEntry = categoryMap.get(categoryId)

               // Get or create subcategory
               let subCat = catEntry.subCategories.find((sc) => sc.subCategory === subCategoryId)
               if (!subCat) {
                    subCat = {
                         subCategory: subCategoryId,
                         selectedItems: []
                    }
                    catEntry.subCategories.push(subCat)
               }

               // Add service if not already present
               const existingItem = subCat.selectedItems.find((item) => item.item === service._id)
               if (!existingItem) {
                    subCat.selectedItems.push({
                         item: service._id,
                         quantity: service.quantity || 1
                    })
               } else {
                    // Update quantity if already exists
                    existingItem.quantity = service.quantity || 1
               }
          })
     }

     // Add all categories to final output, filtering out empty subcategories
     formattedData.services.activityCategories = Array.from(categoryMap.values())
          .map((category) => ({
               ...category,
               subCategories: category.subCategories.filter((subCat) => subCat.selectedItems && subCat.selectedItems.length > 0)
          }))
          .filter((category) => category.subCategories && category.subCategories.length > 0)

     return formattedData
}
