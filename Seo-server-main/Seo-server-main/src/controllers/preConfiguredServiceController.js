import PreConfiguredService from '../model/preConfiguredServiceModel.js'
import responseMessage from '../constant/responseMessage.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'

export default {
     // Get all active pre-configured services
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
     }
}
