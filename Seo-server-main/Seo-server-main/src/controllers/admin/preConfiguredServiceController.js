import PreConfiguredService from '../../model/preConfiguredServiceModel.js'
import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'

// Helper function to validate request body
const validateServiceData = (req, next) => {
     const { name, totalAmount, totalAmountInInr, services, bulletPoints } = req.body

     // Validate required fields
     if (!name || !totalAmount || !totalAmountInInr || !services) {
          return httpError(next, new Error(responseMessage.MISSING_SERVICE_FIELDS), req, 400)
     }

     // Validate price fields are numbers
     if (typeof totalAmount !== 'number') {
          return httpError(next, new Error(responseMessage.INVALID_INPUT('totalAmount must be a number')), req, 400)
     }

     if (typeof totalAmountInInr !== 'number') {
          return httpError(next, new Error(responseMessage.INVALID_INPUT('totalAmountInInr must be a number')), req, 400)
     }

     // Validate bulletPoints if provided
     if (bulletPoints !== undefined && !Array.isArray(bulletPoints)) {
          return httpError(next, new Error(responseMessage.INVALID_INPUT('bulletPoints must be an array')), req, 400)
     }

     // Validate service
     if (!services.service) {
          return httpError(next, new Error(responseMessage.INVALID_SERVICE_STRUCTURE), req, 400)
     }

     // Validate activity categories if provided
     if (services.activityCategories && services.activityCategories.length > 0) {
          for (const activityCategory of services.activityCategories) {
               // Check category ID
               if (!activityCategory.category) {
                    return httpError(next, new Error(responseMessage.INVALID_ACTIVITY_CATEGORY), req, 400)
               }

               // Validate subcategories if provided
               if (activityCategory.subCategories && activityCategory.subCategories.length > 0) {
                    for (const subCategory of activityCategory.subCategories) {
                         // Check subcategory ID
                         if (!subCategory.subCategory) {
                              return httpError(next, new Error(responseMessage.INVALID_SUBCATEGORY), req, 400)
                         }

                         // Validate selected items if provided
                         if (subCategory.selectedItems && subCategory.selectedItems.length > 0) {
                              for (const selectedItem of subCategory.selectedItems) {
                                   // Check item ID and quantity
                                   if (!selectedItem.item) {
                                        return httpError(next, new Error(responseMessage.INVALID_SELECTED_ITEM), req, 400)
                                   }

                                   if (!selectedItem.quantity || selectedItem.quantity < 1) {
                                        return httpError(next, new Error(responseMessage.INVALID_SELECTED_ITEM), req, 400)
                                   }
                              }
                         }
                    }
               }
          }
     }

     return null // No validation errors
}

export default {
     // Get all pre-configured services
     getAllPreConfiguredServices: async (req, res, next) => {
          try {
               const preConfiguredServices = await PreConfiguredService.getAllPreConfiguredServices()

               return httpResponse(req, res, 200, responseMessage.PRECONFIGURED_SERVICES_RETRIEVED, preConfiguredServices)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Get a single pre-configured service by ID
     getPreConfiguredServiceById: async (req, res, next) => {
          try {
               const { id } = req.params

               if (!id) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Service ID is required')), req, 400)
               }

               const preConfiguredService = await PreConfiguredService.getPreConfiguredServiceById(id)

               if (!preConfiguredService) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Pre-configured service')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.PRECONFIGURED_SERVICE_RETRIEVED, preConfiguredService)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Create a new pre-configured service
     createPreConfiguredService: async (req, res, next) => {
          try {
               // Validate request data
               const validationError = validateServiceData(req, next)
               if (validationError) return validationError

               const { name, description, bulletPoints, totalAmount, totalAmountInInr, services } = req.body

               // Check if a service with the same name already exists
               const existingService = await PreConfiguredService.findOne({
                    name: name.trim(),
                    isActive: true
               })

               if (existingService) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Pre-configured service with this name')), req, 409)
               }

               // Create new pre-configured service
               const preConfiguredService = await PreConfiguredService.create({
                    name: name.trim(),
                    description: description || '',
                    bulletPoints: bulletPoints || [],
                    totalAmount,
                    totalAmountInInr,
                    services
               })

               // Get the created service with populated data
               const populatedService = await PreConfiguredService.getPreConfiguredServiceById(preConfiguredService._id)

               return httpResponse(req, res, 201, responseMessage.PRECONFIGURED_SERVICE_CREATED, populatedService)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Update an existing pre-configured service
     updatePreConfiguredService: async (req, res, next) => {
          try {
               const { id } = req.params

               if (!id) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Service ID is required')), req, 400)
               }

               // Validate request data
               const validationError = validateServiceData(req, next)
               if (validationError) return validationError

               const { name, description, bulletPoints, totalAmount, totalAmountInInr, services } = req.body

               // Find the existing service
               const existingService = await PreConfiguredService.findOne({ _id: id, isActive: true })

               if (!existingService) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Pre-configured service')), req, 404)
               }

               // Check if another service with the same name exists (excluding current service)
               const duplicateService = await PreConfiguredService.findOne({
                    name: name.trim(),
                    isActive: true,
                    _id: { $ne: id }
               })

               if (duplicateService) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Pre-configured service with this name')), req, 409)
               }

               // Update the service
               existingService.name = name.trim()
               existingService.description = description || ''
               existingService.bulletPoints = bulletPoints || []
               existingService.totalAmount = totalAmount
               existingService.totalAmountInInr = totalAmountInInr
               existingService.services = services

               await existingService.save()

               // Get the updated service with populated data
               const updatedService = await PreConfiguredService.getPreConfiguredServiceById(id)

               return httpResponse(req, res, 200, responseMessage.PRECONFIGURED_SERVICE_UPDATED, updatedService)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Soft delete a pre-configured service
     deletePreConfiguredService: async (req, res, next) => {
          try {
               const { id } = req.params

               if (!id) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Service ID is required')), req, 400)
               }

               const existingService = await PreConfiguredService.findOne({ _id: id, isActive: true })

               if (!existingService) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Pre-configured service')), req, 404)
               }

               // Soft delete by setting isActive to false
               existingService.isActive = false
               await existingService.save()

               return httpResponse(req, res, 200, responseMessage.PRECONFIGURED_SERVICE_DELETED, null)
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
