import PubNub from 'pubnub'
import config from '../config/config.js'
import logger from '../util/logger.js'

// Singleton PubNub server instance
let pubNubInstance = null

const getPubNubInstance = () => {
     if (!pubNubInstance) {
          pubNubInstance = new PubNub({
               publishKey: config.PUBNUB.PUBLISH_KEY,
               subscribeKey: config.PUBNUB.SUBSCRIBE_KEY,
               secretKey: config.PUBNUB.SECRET_KEY,
               userId: 'server'
          })
          logger.info('PUBNUB_SERVICE_INITIATED', { meta: {} })
     }
     return pubNubInstance
}

/**
 * Generate a PubNub Access Manager (PAM) token for a given user.
 * The token is scoped to only the project channels the user belongs to.
 *
 * @param {string} userId - MongoDB user ID (used as PubNub UUID)
 * @param {string[]} projectIds - Array of project IDs the user is allowed to access
 * @param {number} ttl - Token TTL in minutes (default: 60)
 * @returns {Promise<string>} PubNub auth token
 */
const generateToken = async (userId, projectIds, ttl = 60) => {
     const pubnub = getPubNubInstance()

     // Build channel permissions — one channel per project
     const channelPermissions = {}
     for (const projectId of projectIds) {
          const channelName = `chat-project-${projectId}`
          channelPermissions[channelName] = {
               read: true,
               write: true,
               get: true,
               manage: false,
               delete: false,
               join: true
          }
     }

     const token = await pubnub.grantToken({
          ttl,
          authorized_uuid: String(userId),
          resources: {
               channels: channelPermissions
          }
     })

     return token
}

/**
 * Revoke a PubNub PAM token (call on logout or session invalidation).
 * @param {string} token - The token to revoke
 */
const revokeToken = async (token) => {
     const pubnub = getPubNubInstance()
     await pubnub.revokeToken(token)
}

/**
 * Publish a system message to a project channel from the server side.
 * Useful for automated notifications (e.g., TL assigned, project kicked off).
 *
 * @param {string} projectId - The project ID (determines the channel)
 * @param {object} message - The message payload
 */
const publishSystemMessage = async (projectId, message) => {
     const pubnub = getPubNubInstance()
     const channel = `chat-project-${projectId}`

     try {
          await pubnub.publish({
               channel,
               message: {
                    type: 'system',
                    ...message,
                    timestamp: new Date().toISOString()
               }
          })
          logger.info('PUBNUB_SYSTEM_MESSAGE_PUBLISHED', { meta: { projectId, channel } })
     } catch (error) {
          logger.error('PUBNUB_SYSTEM_MESSAGE_FAILED', { meta: { projectId, error: error.message } })
          // Non-fatal — don't rethrow, system notifications are best-effort
     }
}

/**
 * Get the PubNub channel name for a given project.
 * @param {string} projectId
 * @returns {string}
 */
const getProjectChannel = (projectId) => `chat-project-${projectId}`

export default {
     getPubNubInstance,
     generateToken,
     revokeToken,
     publishSystemMessage,
     getProjectChannel
}
