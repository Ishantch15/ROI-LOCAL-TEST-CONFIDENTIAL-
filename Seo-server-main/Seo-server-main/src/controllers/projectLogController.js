import projectLogService from '../services/projectLogService.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'

export default {
     getProjectLogs: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { page = 1, limit = 10 } = req.query

               const result = await projectLogService.getProjectLogs(projectId, parseInt(page), parseInt(limit))
               return httpResponse(req, res, 200, responseMessage.SUCCESS, result)
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
