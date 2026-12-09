import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'

export default {
     getCampaign: async (req, res, next) => {
          try {
               const { projectId } = req.params

               const project = await Project.findWithFullDetails(projectId)

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               const resPayload = {
                    _id: project._id,
                    selectedServices: project.selectedServices,
                    billingCycle: project.billingCycle,
                    isPreConfigured: project.isPreConfigured || false,
                    preConfiguredService: project.preConfiguredService || null,
                    totalAmount: project.totalPrice || 0,
                    couponDiscountAmount: project.couponDiscountAmount || 0,
                    planDiscountAmount: project.planDiscountAmount || 0,
                    domainMetrics: project.domainMetrics || {}
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, resPayload)
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
