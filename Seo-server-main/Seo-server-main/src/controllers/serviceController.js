import responseMessage from '../constant/responseMessage.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import { Service, Category, SubCategory, DefaultServiceItem, ActivityServiceItem } from '../model/serviceModel.js'

export const serviceController = {
     getServices: async (req, res, next) => {
          try {
               const services = await Service.find().sort({ createdAt: -1 })

               if (!services.length) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Services')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, services)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },
     getService: async (req, res, next) => {
          try {
               const { serviceId } = req.params

               const service = await Service.findById(serviceId)
                    .populate({
                         path: 'defaultCategory activityCategory',
                         populate: {
                              path: 'subCategory',
                              populate: {
                                   path: 'services'
                              }
                         }
                    })
                    .sort({ createdAt: -1 })

               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Services')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, service)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     }
}

// Admin controller - for all create, update, delete operations
export const adminServiceController = {
     createService: async (req, res, next) => {
          try {
               const { name } = req.body

               if (!name) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Name')), req, 400)
               }

               const existingService = await Service.findOne({ name })
               if (existingService) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Service')), req, 409)
               }

               const newService = await Service.create({ name })

               const populatedService = await Service.findById(newService._id).populate({
                    path: 'defaultCategory activityCategory',
                    populate: {
                         path: 'subCategory',
                         populate: {
                              path: 'services'
                         }
                    }
               })

               return httpResponse(req, res, 201, responseMessage.SUCCESS, populatedService)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     getAllServices: async (req, res, next) => {
          try {
               const services = await Service.find()
               return httpResponse(req, res, 200, responseMessage.SUCCESS, services)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     updateService: async (req, res, next) => {
          try {
               const { serviceId } = req.params
               const { name } = req.body

               if (!name) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Name')), req, 400)
               }

               const service = await Service.findById(serviceId)
               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service')), req, 404)
               }

               const existingService = await Service.findOne({ name, _id: { $ne: serviceId } })
               if (existingService) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Service')), req, 409)
               }

               service.name = name
               await service.save()

               const updatedService = await Service.findById(serviceId).populate({
                    path: 'defaultCategory activityCategory'
               })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, updatedService)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     deleteService: async (req, res, next) => {
          try {
               const { serviceId } = req.params

               const service = await Service.findById(serviceId)
               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service')), req, 404)
               }

               const categoryIds = [...service.defaultCategory, ...service.activityCategory]

               // Get all subcategories from these categories
               const categories = await Category.find({ _id: { $in: categoryIds } })
               const subCategoryIds = categories.reduce((acc, category) => [...acc, ...category.subCategory], [])

               // Get all service items from these subcategories
               const subCategories = await SubCategory.find({ _id: { $in: subCategoryIds } })

               // Delete service items
               for (const subCategory of subCategories) {
                    if (subCategory.categoryType === 'DefaultServiceItem') {
                         await DefaultServiceItem.deleteMany({
                              _id: { $in: subCategory.services }
                         })
                    } else {
                         await ActivityServiceItem.deleteMany({
                              _id: { $in: subCategory.services }
                         })
                    }
               }

               // Delete subcategories
               await SubCategory.deleteMany({ _id: { $in: subCategoryIds } })

               // Delete categories
               await Category.deleteMany({ _id: { $in: categoryIds } })

               // Finally delete the service
               await service.deleteOne()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    message: 'Service and all related items deleted successfully'
               })
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // Category Operations
     createCategory: async (req, res, next) => {
          try {
               const { name, type, totalPrice, totalPriceInInr } = req.body
               const { serviceId } = req.params

               if (!name || !type || !['Default', 'Activity'].includes(type)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Name and valid type')), req, 400)
               }

               // Validate totalPrice for Default type
               if (type === 'Default') {
                    if (totalPrice === undefined || typeof totalPrice !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('TotalPrice is required for Default type')), req, 400)
                    }

                    // Validate totalPriceInInr is provided and is a number
                    if (totalPriceInInr === undefined || typeof totalPriceInInr !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('TotalPriceInInr is required for Default type')), req, 400)
                    }
               }

               const service = await Service.findById(serviceId)
               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service')), req, 404)
               }

               // Check if a category with the same name already exists in the same service
               const existingCategoryInService = await Category.findOne({
                    name,
                    _id: { $in: [...service.defaultCategory, ...service.activityCategory] }
               })

               if (existingCategoryInService) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Category in this service')), req, 409)
               }

               // Create category with both USD and INR prices if Default type
               const newCategory = await Category.create({
                    name,
                    type,
                    totalPrice: type === 'Default' ? totalPrice : undefined,
                    totalPriceInInr: type === 'Default' ? totalPriceInInr : undefined
               })

               if (type === 'Default') {
                    service.defaultCategory.push(newCategory._id)
               } else {
                    service.activityCategory.push(newCategory._id)
               }

               await service.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, newCategory)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     updateCategory: async (req, res, next) => {
          try {
               const { categoryId } = req.params
               const { name, totalPrice, totalPriceInInr } = req.body

               if (!name && totalPrice === undefined && totalPriceInInr === undefined) {
                    return httpError(
                         next,
                         new Error(responseMessage.INVALID_INPUT('Name, totalPrice, or totalPriceInInr must be provided')),
                         req,
                         400
                    )
               }

               const category = await Category.findById(categoryId)
               if (!category) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Category')), req, 404)
               }

               // Validate price fields for Default type categories
               if (category.type === 'Default') {
                    if (totalPrice !== undefined && typeof totalPrice !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('TotalPrice must be a number for Default type')), req, 400)
                    }

                    if (totalPriceInInr !== undefined && typeof totalPriceInInr !== 'number') {
                         return httpError(
                              next,
                              new Error(responseMessage.INVALID_INPUT('TotalPriceInInr must be a number for Default type')),
                              req,
                              400
                         )
                    }
               }

               const service = await Service.findOne({
                    $or: [{ defaultCategory: categoryId }, { activityCategory: categoryId }]
               })

               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service for this Category')), req, 404)
               }

               if (name) {
                    const existingCategoryInService = await Category.findOne({
                         name,
                         _id: { $in: [...service.defaultCategory, ...service.activityCategory], $ne: categoryId }
                    })

                    if (existingCategoryInService) {
                         return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Category in this service')), req, 409)
                    }

                    category.name = name
               }

               // Update price fields for Default type
               if (category.type === 'Default') {
                    if (totalPrice !== undefined) {
                         category.totalPrice = totalPrice
                    }

                    if (totalPriceInInr !== undefined) {
                         category.totalPriceInInr = totalPriceInInr
                    }
               }

               await category.save()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, category)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     deleteCategory: async (req, res, next) => {
          try {
               const { categoryId } = req.params

               const category = await Category.findById(categoryId)
               if (!category) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Category')), req, 404)
               }

               // Remove category reference from service
               await Service.updateMany({}, { $pull: { defaultCategory: categoryId, activityCategory: categoryId } })

               // Delete all subcategories and service items associated with this category
               const subCategories = await SubCategory.find({ category: categoryId })
               for (const subCategory of subCategories) {
                    if (subCategory.categoryType === 'DefaultServiceItem') {
                         await DefaultServiceItem.deleteMany({ _id: { $in: subCategory.services } })
                    } else {
                         await ActivityServiceItem.deleteMany({ _id: { $in: subCategory.services } })
                    }
                    await subCategory.deleteOne()
               }

               // Delete the category
               await category.deleteOne()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    message: 'Category and all related items deleted successfully'
               })
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // SubCategory Operations
     createSubCategory: async (req, res, next) => {
          try {
               const { name } = req.body
               const { categoryId } = req.params

               if (!name) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Name')), req, 400)
               }

               const category = await Category.findById(categoryId)
               if (!category) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Category')), req, 404)
               }

               const categoryType = category.type === 'Default' ? 'DefaultServiceItem' : 'ActivityServiceItem'

               // Check if a subcategory with the same name already exists in the same category
               const existingSubCategoryInCategory = await SubCategory.findOne({
                    name,
                    _id: { $in: category.subCategory }
               })

               if (existingSubCategoryInCategory) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('SubCategory in this category')), req, 409)
               }

               const newSubCategory = await SubCategory.create({ name, categoryType })

               // Add the new subcategory to the category's subCategory array
               category.subCategory.push(newSubCategory._id)
               await category.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, newSubCategory)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     updateSubCategory: async (req, res, next) => {
          try {
               const { subCategoryId } = req.params
               const { name } = req.body

               if (!name) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Name')), req, 400)
               }

               const subCategory = await SubCategory.findById(subCategoryId)
               if (!subCategory) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategory')), req, 404)
               }

               // Find the category that contains this subcategory
               const category = await Category.findOne({ subCategory: subCategoryId })
               if (!category) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Category for this SubCategory')), req, 404)
               }

               // Check if a subcategory with the same name already exists in the same category (excluding the current subcategory)
               const existingSubCategoryInCategory = await SubCategory.findOne({
                    name,
                    _id: { $in: category.subCategory, $ne: subCategoryId }
               })

               if (existingSubCategoryInCategory) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('SubCategory in this category')), req, 409)
               }

               // Update the subcategory name
               subCategory.name = name
               await subCategory.save()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, subCategory)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     deleteSubCategory: async (req, res, next) => {
          try {
               const { subCategoryId } = req.params

               const subCategory = await SubCategory.findById(subCategoryId)
               if (!subCategory) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategory')), req, 404)
               }

               // Delete all service items associated with this subcategory
               if (subCategory.categoryType === 'DefaultServiceItem') {
                    await DefaultServiceItem.deleteMany({ _id: { $in: subCategory.services } })
               } else {
                    await ActivityServiceItem.deleteMany({ _id: { $in: subCategory.services } })
               }

               // Remove subcategory reference from category
               await Category.updateMany({ subCategory: subCategoryId }, { $pull: { subCategory: subCategoryId } })

               // Delete the subcategory
               await subCategory.deleteOne()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    message: 'SubCategory and all related items deleted successfully'
               })
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // Service Item Operations
     createServiceItem: async (req, res, next) => {
          try {
               const { subCategoryId } = req.params
               const { name, description, price, priceInInr, importance, maxLimit, backlinkPerItem } = req.body

               // Validate subCategoryId
               const subCategory = await SubCategory.findById(subCategoryId)
               if (!subCategory) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategory')), req, 404)
               }

               // Validate input based on categoryType
               if (subCategory.categoryType === 'DefaultServiceItem') {
                    // Validate DefaultServiceItem fields
                    if (!name || !importance || !['High', 'Medium', 'Low'].includes(importance)) {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('Name and importance (High, Medium, Low)')), req, 400)
                    }
               } else if (subCategory.categoryType === 'ActivityServiceItem') {
                    // Validate ActivityServiceItem fields with both USD and INR prices
                    if (
                         !name ||
                         !description ||
                         typeof price !== 'number' ||
                         typeof priceInInr !== 'number' ||
                         typeof maxLimit !== 'number' ||
                         typeof backlinkPerItem !== 'number'
                    ) {
                         return httpError(
                              next,
                              new Error(responseMessage.INVALID_INPUT('Name, description, price, priceInInr, maxLimit and backlinkPerItem (number)')),
                              req,
                              400
                         )
                    }
               } else {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Invalid categoryType')), req, 400)
               }

               // Check for duplicate name in the same subcategory
               let existingItem
               if (subCategory.categoryType === 'DefaultServiceItem') {
                    existingItem = await DefaultServiceItem.findOne({ name, _id: { $in: subCategory.services } })
               } else {
                    existingItem = await ActivityServiceItem.findOne({ name, _id: { $in: subCategory.services } })
               }
               if (existingItem) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Service Item in this subcategory')), req, 409)
               }

               // Create the service item based on categoryType
               let serviceItem
               if (subCategory.categoryType === 'DefaultServiceItem') {
                    serviceItem = await DefaultServiceItem.create({ name, importance })
               } else {
                    serviceItem = await ActivityServiceItem.create({
                         name,
                         description,
                         price,
                         priceInInr,
                         maxLimit,
                         backlinkPerItem
                    })
               }

               // Add the service item to the subCategory's services array
               subCategory.services.push(serviceItem._id)
               await subCategory.save()
               return httpResponse(req, res, 201, responseMessage.SUCCESS, serviceItem)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },
     updateServiceItem: async (req, res, next) => {
          try {
               const { serviceItemId } = req.params
               const updateData = req.body

               if (Object.keys(updateData).length === 0) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Update data')), req, 400)
               }

               // Try to find the service item in DefaultServiceItem
               let serviceItem = await DefaultServiceItem.findById(serviceItemId)
               let itemType = 'DefaultServiceItem'

               // If not found, try ActivityServiceItem
               if (!serviceItem) {
                    serviceItem = await ActivityServiceItem.findById(serviceItemId)
                    itemType = 'ActivityServiceItem'
               }

               if (!serviceItem) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service Item')), req, 404)
               }

               // Find the subcategory that contains this service item
               const subCategory = await SubCategory.findOne({ services: serviceItemId })
               if (!subCategory) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategory for this Service Item')), req, 404)
               }

               // Validate updateData based on itemType
               if (itemType === 'DefaultServiceItem') {
                    if (updateData.importance && !['High', 'Medium', 'Low'].includes(updateData.importance)) {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('Importance must be High, Medium, or Low')), req, 400)
                    }
               } else if (itemType === 'ActivityServiceItem') {
                    if (updateData.price !== undefined && typeof updateData.price !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('Price must be a number')), req, 400)
                    }

                    if (updateData.priceInInr !== undefined && typeof updateData.priceInInr !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('PriceInInr must be a number')), req, 400)
                    }

                    if (updateData.maxLimit !== undefined && typeof updateData.maxLimit !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('MaxLimit must be a number')), req, 400)
                    }

                    if (updateData.backlinkPerItem !== undefined && typeof updateData.backlinkPerItem !== 'number') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('BacklinkPerItem must be a number')), req, 400)
                    }
               }

               // Check for duplicate name in the same subcategory (if name is being updated)
               if (updateData.name) {
                    let existingItem
                    if (itemType === 'DefaultServiceItem') {
                         existingItem = await DefaultServiceItem.findOne({
                              name: updateData.name,
                              _id: { $in: subCategory.services, $ne: serviceItemId }
                         })
                    } else {
                         existingItem = await ActivityServiceItem.findOne({
                              name: updateData.name,
                              _id: { $in: subCategory.services, $ne: serviceItemId }
                         })
                    }
                    if (existingItem) {
                         return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Service Item in this subcategory')), req, 409)
                    }
               }

               // Update the service item
               Object.assign(serviceItem, updateData)
               await serviceItem.save()
               return httpResponse(req, res, 200, responseMessage.SUCCESS, serviceItem)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     deleteServiceItem: async (req, res, next) => {
          try {
               const { serviceItemId } = req.params

               // Try to find in DefaultServiceItem
               let serviceItem = await DefaultServiceItem.findById(serviceItemId)
               let Model = DefaultServiceItem

               // If not found in DefaultServiceItem, try ActivityServiceItem
               if (!serviceItem) {
                    serviceItem = await ActivityServiceItem.findById(serviceItemId)
                    Model = ActivityServiceItem
               }

               if (!serviceItem) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service Item')), req, 404)
               }

               // Remove reference from subcategory
               await SubCategory.updateMany({ services: serviceItemId }, { $pull: { services: serviceItemId } })

               // Delete the service item
               await Model.findByIdAndDelete(serviceItemId)

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    message: 'Service Item deleted successfully'
               })
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // Get all categories by serviceId
     getAllCategoriesByServiceId: async (req, res, next) => {
          try {
               const { serviceId } = req.params

               // Find the service by ID
               const service = await Service.findById(serviceId).populate('defaultCategory').populate('activityCategory')

               if (!service) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service')), req, 404)
               }

               // Combine default and activity categories
               const categories = [...service.defaultCategory, ...service.activityCategory]

               if (!categories.length) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Categories')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, categories)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // Get all subcategories by categoryId
     getAllSubCategoriesByCategoryId: async (req, res, next) => {
          try {
               const { categoryId } = req.params

               // Find the category by ID and populate subcategories
               const category = await Category.findById(categoryId).populate('subCategory')

               if (!category) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Category')), req, 404)
               }

               const subCategories = category.subCategory

               if (!subCategories.length) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategories')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, subCategories)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     // Get all service items by subCategoryId
     getAllServiceItemsBySubCategoryId: async (req, res, next) => {
          try {
               const { subCategoryId } = req.params

               // Find the subcategory by ID and populate service items
               const subCategory = await SubCategory.findById(subCategoryId).populate('services')

               if (!subCategory) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('SubCategory')), req, 404)
               }

               const serviceItems = subCategory.services

               if (!serviceItems.length) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service Items')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, serviceItems)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     }
}
