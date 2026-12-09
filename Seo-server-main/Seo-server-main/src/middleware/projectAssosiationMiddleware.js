import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'
import httpError from '../util/httpError.js'

export default {
     isAssosiated: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const userId = req.authenticatedUser._id

               if (req.authenticatedUser.role !== 'admin') {
                    const isAssignedProject = await Project.exists({
                         _id: projectId,
                         $or: [
                              { userId },
                              { 'executive.user': userId, 'executive.status': 'active' },
                              { 'manager.user': userId, 'manager.status': 'active' },
                              { 'teamLead.user': userId, 'teamLead.status': 'active' }
                         ]
                    })

                    if (!isAssignedProject) {
                         return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACCESS), req, 403)
                    }
               }

               next()
          } catch (error) {
               httpError(next, error, req, 500)
          }
     }
}
