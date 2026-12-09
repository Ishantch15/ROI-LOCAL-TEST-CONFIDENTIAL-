import Project from '../../model/projectModel.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import responseMessage from '../../constant/responseMessage.js'
import projectLogService from '../../services/projectLogService.js'
import whatsappService from '../../services/whatsappService.js'
import quicker from '../../util/quicker.js'

export default {
     kickoffProject: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const userId = req.authenticatedUser._id

               // Find project
               const project = await Project.findById(projectId).populate('userId', 'fullName email phoneNumber')
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if project is already kicked off
               if (project.kickedOff) {
                    return httpError(next, new Error(responseMessage.PROJECT_ALREADY_KICKED_OFF), req, 400)
               }

               // Check if project status is valid for kickoff
               if (project.status !== 'TRIALING' && project.status !== 'ONGOING') {
                    return httpError(next, new Error(responseMessage.INVALID_KICKOFF_STATUS), req, 400)
               }

               // Check if project has required team members
               if (!project.manager?.user || project.manager.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_MANAGER), req, 400)
               }

               if (!project.teamLead?.user || project.teamLead.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_TEAM_LEAD), req, 400)
               }

               if (!project.executive?.user || project.executive.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_EXECUTIVE), req, 400)
               }

               // Start a session for transaction
               const session = await Project.startSession()
               session.startTransaction()

               try {
                    project.kickedOff = true
                    project.kickedOffAt = Date.now()
                    await project.save({ session })

                    // Log kickoff
                    await projectLogService.logKickoffHappened(projectId, userId, project.manager.user)

                    await session.commitTransaction()
               } catch (error) {
                    await session.abortTransaction()
                    throw error
               } finally {
                    session.endSession()
                    // whatsappService.sendMessage(
                    //      quicker.normalizePhoneNumber(project.userId.phoneNumber.internationalNumber),
                    //     {full_name: project.userId.fullName, websiteUrl: project.websiteUrl,projectId: project._id.toString()}
                    // )
                    whatsappService.sendMessage(quicker.normalizePhoneNumber(project.userId.phoneNumber.internationalNumber), 'PROJECT_KICKOFF', {
                         full_name: project.userId.fullName,
                         websiteUrl: project.websiteUrl,
                         projectId: project._id.toString()
                    })
               }

               return httpResponse(req, res, 200, responseMessage.PROJECT_KICKED_OFF, {
                    projectId: project._id,
                    kickedOff: project.kickedOff,
                    status: project.status
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
