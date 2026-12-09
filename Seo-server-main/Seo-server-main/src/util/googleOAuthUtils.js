import { google } from 'googleapis'
import config from '../config/config.js'
import responseMessage from '../constant/responseMessage.js'

// Add this error class
export class RefreshTokenExpiredError extends Error {
     constructor(message = 'Refresh token has expired. Please reconnect your Google account.') {
          super(message)
          this.name = 'RefreshTokenExpiredError'
          this.code = 'REFRESH_TOKEN_EXPIRED'
     }
}

const oauth2Client = new google.auth.OAuth2(config.GOOGLE_CLIENT_ID, config.GOOGLE_CLIENT_SECRET, config.GOOGLE_REDIRECT_URI)

export const googleOAuthUtils = {
     generateAuthUrl: (type, projectId) => {
          const scopes = {
               analytics: ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/userinfo.email'],
               console: ['https://www.googleapis.com/auth/webmasters.readonly', 'https://www.googleapis.com/auth/userinfo.email'],
               business: ['https://www.googleapis.com/auth/business.manage', 'https://www.googleapis.com/auth/userinfo.email']
          }

          if (!scopes[type]) {
               throw new Error(responseMessage.OAUTH_INVALID_TYPE)
          }

          const state = JSON.stringify({ type, projectId })

          return oauth2Client.generateAuthUrl({
               access_type: 'offline',
               scope: scopes[type],
               prompt: 'consent',
               state: state
          })
     },

     /**
      * Exchange authorization code for tokens
      * @param {string} code - Authorization code
      * @returns {Promise<Object>} Tokens and user info
      */
     getTokensFromCode: async (code) => {
          const { tokens } = await oauth2Client.getToken(code)
          oauth2Client.setCredentials(tokens)

          // Get user info
          const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client })
          const { data: userInfo } = await oauth2.userinfo.get()

          return {
               tokens,
               userInfo
          }
     },

     /**
      * Refresh access token using refresh token
      * @param {string} refreshToken - Refresh token
      * @param {number} expiryDate - Token expiry timestamp
      * @returns {Promise<Object>} New tokens
      */
     refreshAccessToken: async (refreshToken, expiryDate) => {
          try {
               if (!refreshToken) {
                    throw new Error(responseMessage.NO_REFRESH_TOKEN)
               }

               // Check if token is expired or will expire in next 5 minutes
               const now = Date.now()
               const fiveMinutes = 5 * 60 * 1000

               if (now + fiveMinutes < expiryDate) {
                    // Token is still valid
                    return null
               }

               oauth2Client.setCredentials({ refresh_token: refreshToken })
               const { credentials } = await oauth2Client.refreshAccessToken()

               if (!credentials || !credentials.access_token) {
                    throw new Error(responseMessage.TOKEN_REFRESH_FAILED)
               }

               return {
                    accessToken: credentials.access_token,
                    expiryDate: credentials.expiry_date
               }
          } catch (error) {
               // Handle specific refresh token expiration errors
               if (error.message.includes('invalid_grant') || error.message.includes('Token has been expired') || error.code === 400) {
                    throw new RefreshTokenExpiredError()
               }
               throw error
          }
     },

     /**
      * Set credentials for OAuth client
      * @param {Object} credentials - Access token and refresh token
      */
     setCredentials: (credentials) => {
          oauth2Client.setCredentials(credentials)
     },

     /**
      * Get OAuth client instance
      * @returns {Object} OAuth2 client
      */
     getOAuth2Client: () => oauth2Client,

     /**
      * Check and refresh token if needed for a project
      * @param {Object} project - Project document
      * @param {string} type - 'analytics', 'console', or 'business'
      * @returns {Promise<string>} Valid access token
      */
     ensureValidToken: async (project, type) => {
          const authFieldMap = {
               analytics: 'googleAnalyticsAuth',
               console: 'googleConsoleAuth',
               business: 'googleBusinessAuth'
          }

          const authField = authFieldMap[type]

          if (!authField) {
               throw new Error(`Invalid auth type: ${type}`)
          }

          const auth = project[authField]

          if (!auth || !auth.refreshToken) {
               throw new RefreshTokenExpiredError('No refresh token available. Please reconnect your Google account.')
          }

          try {
               const newTokens = await googleOAuthUtils.refreshAccessToken(auth.refreshToken, auth.expiryDate)

               if (newTokens) {
                    // Update project with new tokens
                    auth.accessToken = newTokens.accessToken
                    auth.expiryDate = newTokens.expiryDate
                    await project.save()

                    return newTokens.accessToken
               }

               return auth.accessToken
          } catch (error) {
               // If it's a refresh token expiration, re-throw as RefreshTokenExpiredError
               if (error instanceof RefreshTokenExpiredError) {
                    throw error
               }
               // For other errors, also treat as token expiration
               throw new RefreshTokenExpiredError()
          }
     }
}

export default googleOAuthUtils
