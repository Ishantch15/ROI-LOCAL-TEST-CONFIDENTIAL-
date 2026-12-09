import googleOAuthUtils from '../util/googleOAuthUtils.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'

export default {
     /**
      * Initiate OAuth flow for Analytics, Console, or Business
      * @route GET /auth/google/:type (type = 'analytics', 'console', or 'business')
      */
     authorize: async (req, res, next) => {
          try {
               const { type } = req.params
               const { projectId } = req.query
               if (!projectId) {
                    return httpError(next, new Error(responseMessage.OAUTH_PROJECT_ID_MISSING), req, 400)
               }

               // Verify project exists and belongs to user
               const project = await Project.findOne({
                    _id: projectId
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               const authUrl = googleOAuthUtils.generateAuthUrl(type, projectId)

               // Get appropriate success message based on type
               let successMessage
               switch (type) {
                    case 'analytics':
                         successMessage = responseMessage.GOOGLE_AUTHORIZATION_SUCCESS
                         break
                    case 'console':
                         successMessage = responseMessage.GOOGLE_CONSOLE_AUTHORIZATION_SUCCESS
                         break
                    case 'business':
                         successMessage = responseMessage.GOOGLE_BUSINESS_AUTHORIZATION_SUCCESS || responseMessage.GOOGLE_AUTHORIZATION_SUCCESS
                         break
                    default:
                         successMessage = responseMessage.GOOGLE_AUTHORIZATION_SUCCESS
               }

               httpResponse(req, res, 200, successMessage, { authUrl })
          } catch (error) {
               httpError(next, error, req)
          }
     },

     /**
      * Handle OAuth callback for Analytics, Console, and Business
      * @route GET /auth/google/callback
      */
     oauthCallback: async (req, res, next) => {
          try {
               const { code, state } = req.query

               if (!code) {
                    return httpError(next, new Error(responseMessage.OAUTH_CODE_MISSING), req, 400)
               }

               // Parse state to get type and projectId
               let stateData
               try {
                    stateData = JSON.parse(state)
               } catch {
                    return httpError(next, new Error('Invalid state parameter'), req, 400)
               }

               const { type, projectId } = stateData

               if (!type || !projectId) {
                    return httpError(next, new Error('Missing type or projectId in state'), req, 400)
               }

               // Verify project exists and belongs to user
               const project = await Project.findOne({
                    _id: projectId
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Get tokens and user info
               const { tokens, userInfo } = await googleOAuthUtils.getTokensFromCode(code)

               // Store auth tokens in project based on type
               let authField
               switch (type) {
                    case 'analytics':
                         authField = 'googleAnalyticsAuth'
                         break
                    case 'console':
                         authField = 'googleConsoleAuth'
                         break
                    case 'business':
                         authField = 'googleBusinessAuth'
                         break
                    default:
                         return httpError(next, new Error(responseMessage.OAUTH_INVALID_TYPE), req, 400)
               }

               project[authField] = {
                    accessToken: tokens.access_token,
                    refreshToken: tokens.refresh_token,
                    expiryDate: tokens.expiry_date,
                    email: userInfo.email
               }

               await project.save()

               // Return success response with redirect URL
               httpResponse(req, res, 200, responseMessage.GOOGLE_ACCOUNT_CONNECTED, {
                    email: userInfo.email,
                    type
               })
          } catch (error) {
               httpError(next, error, req)
          }
     },

     /**
      * Remove OAuth connection (Analytics, Console, or Business)
      * @route DELETE /auth/google/:type/:projectId
      */
     removeConnection: async (req, res, next) => {
          try {
               const { type, projectId } = req.params

               const project = await Project.findOne({
                    _id: projectId
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Clear the appropriate fields based on type
               let message
               switch (type) {
                    case 'analytics':
                         project.googleAnalyticsProperty = undefined
                         project.googleAnalyticsAuth = undefined
                         message = responseMessage.GOOGLE_ANALYTICS_PROPERTY_REMOVED
                         break
                    case 'console':
                         project.googleSearchConsoleProperty = undefined
                         project.googleConsoleAuth = undefined
                         message = responseMessage.GOOGLE_CONSOLE_PROPERTY_REMOVED
                         break
                    case 'business':
                         project.googleBusinessProperty = undefined
                         project.googleBusinessAuth = undefined
                         message = responseMessage.GOOGLE_BUSINESS_PROPERTY_REMOVED || responseMessage.GOOGLE_ANALYTICS_PROPERTY_REMOVED
                         break
                    default:
                         return httpError(next, new Error(responseMessage.OAUTH_INVALID_TYPE), req, 400)
               }

               await project.save()

               httpResponse(req, res, 200, message)
          } catch (error) {
               httpError(next, error, req)
          }
     }
}
