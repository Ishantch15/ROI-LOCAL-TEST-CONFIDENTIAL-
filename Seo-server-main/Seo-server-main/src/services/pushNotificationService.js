import oneSignalService from './oneSignalService.js'

/**
 * Push Notification Service
 * Simple wrapper around OneSignal service
 * NOTE: Callers should verify user eligibility BEFORE calling these functions
 */

/**
 * Send push notification to a user
 * @param {Object} user - User object with _id
 * @param {Object} notification - Notification object with title, message, data
 * @param {string} notification.title - Notification title
 * @param {string} notification.message - Notification message
 * @param {Object} notification.data - Navigation data
 * @param {string} notification.data.type - Notification type (from notificationTypes constant)
 * @param {string} notification.data.entityId - Entity ID for navigation
 * @returns {Promise<Object>} Result object
 */
async function sendPushNotification(user, notification) {
     try {
          if (!user || !user._id) {
               return { success: false, reason: 'invalid_user' }
          }

          // Send using userId as external user ID
          return await oneSignalService.sendToUser(user._id.toString(), notification)
     } catch (error) {
          // Silent fail - don't affect main flow
          return { success: false, error: error.message }
     }
}

/**
 * Send push notification to multiple users
 * @param {Array<Object>} users - Array of user objects with _id
 * @param {Object} notification - Notification object
 * @returns {Promise<Object>} Result object
 */
async function sendPushNotificationToMany(users, notification) {
     try {
          if (!users || users.length === 0) {
               return { success: false, reason: 'no_users' }
          }

          const userIds = users.map((u) => u._id.toString())
          return await oneSignalService.sendToMultipleUsers(userIds, notification)
     } catch (error) {
          return { success: false, error: error.message }
     }
}

export default {
     sendPushNotification,
     sendPushNotificationToMany
}
