// src/services/oneSignalService.js
import axios from 'axios'
import config from '../config/config.js'
import logger from '../util/logger.js'

/**
 * OneSignal Service for Push Notifications
 * Handles sending push notifications to mobile apps (Android & iOS)
 * using OneSignal REST API v1
 */
class OneSignalService {
     constructor() {
          this.config = config.ONESIGNAL
          this.baseURL = 'https://onesignal.com/api/v1'
          this.validateConfiguration()
          this.initializeClient()
     }

     /**
      * Validate OneSignal configuration on initialization
      * @throws {Error} if required configuration is missing
      */
     validateConfiguration() {
          const { APP_ID, REST_API_KEY, ANDROID_ENABLED, IOS_ENABLED } = this.config

          // Silently disable OneSignal when no platform is enabled
          if (!ANDROID_ENABLED && !IOS_ENABLED) {
               this.isConfigured = false
               return
          }

          if (!APP_ID || !REST_API_KEY) {
               logger.warn('⚠️  OneSignal: Missing APP_ID or REST_API_KEY. Push notifications will not work. Please configure environment variables.')
               this.isConfigured = false
               return
          }

          this.isConfigured = true

          // Log platform enablement status
          const enabledPlatforms = []
          if (this.config.ANDROID_ENABLED) enabledPlatforms.push('Android')
          if (this.config.IOS_ENABLED) enabledPlatforms.push('iOS')

          logger.info(`✅ OneSignal Service initialized successfully`)
     }

     /**
      * Initialize axios client for OneSignal API
      */
     initializeClient() {
          if (!this.isConfigured) {
               this.client = null
               return
          }

          this.client = axios.create({
               baseURL: this.baseURL,
               headers: {
                    Authorization: `Basic ${this.config.REST_API_KEY}`,
                    'Content-Type': 'application/json'
               },
               timeout: 10000 // 10 second timeout
          })
     }

     /**
      * Check if service is properly configured
      * @returns {boolean}
      */
     isReady() {
          return this.isConfigured && this.client !== null
     }

     /**
      * Get list of active platforms
      * @returns {Array<string>} Array of enabled platform names
      */
     getActivePlatforms() {
          const platforms = []
          if (this.config.ANDROID_ENABLED) platforms.push('Android')
          if (this.config.IOS_ENABLED) platforms.push('iOS')
          return platforms
     }

     /**
      * Build notification payload for OneSignal API
      * @param {Object} notification - Notification details
      * @param {string} notification.title - Notification title
      * @param {string} notification.message - Notification body/message
      * @param {Object} [notification.data] - Additional data payload
      * @param {string} [notification.url] - URL to open when notification is clicked
      * @param {Object} [notification.buttons] - Action buttons
      * @param {string} [notification.image] - Image URL for rich notification
      * @returns {Object} OneSignal notification payload
      */
     buildNotificationPayload(notification) {
          const { title, message, data, url, buttons, image } = notification

          const payload = {
               app_id: this.config.APP_ID,
               headings: { en: title },
               contents: { en: message }
          }

          // Add optional fields
          if (data) payload.data = data
          if (url) payload.url = url
          if (buttons) payload.buttons = buttons
          if (image) {
               payload.big_picture = image
               payload.ios_attachments = { id: image }
          }

          // Set platform-specific targeting
          const enabledPlatforms = []
          if (this.config.ANDROID_ENABLED) enabledPlatforms.push(0) // Android = 0
          if (this.config.IOS_ENABLED) enabledPlatforms.push(1) // iOS = 1

          if (enabledPlatforms.length > 0) {
               payload.isAndroid = this.config.ANDROID_ENABLED
               payload.isIos = this.config.IOS_ENABLED
          }

          return payload
     }

     /**
      * Send push notification to a specific user by external user ID
      * @param {string} userId - External user ID (your app's user ID)
      * @param {Object} notification - Notification object
      * @returns {Promise<Object>} OneSignal API response
      */
     async sendToUser(userId, notification) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          try {
               const payload = this.buildNotificationPayload(notification)
               payload.include_external_user_ids = [userId]

               const response = await this.client.post('/notifications', payload)

               // logger.info('ONESIGNAL_NOTIFICATION_SENT', {
               //      userId,
               //      notificationId: response.data.id,
               //      recipients: response.data.recipients
               // })
               return {
                    success: true,
                    notificationId: response.data.id,
                    recipients: response.data.recipients
               }
          } catch (error) {
               // logger.error('ONESIGNAL_SEND_FAILED', { userId, error: error.message })
               throw this.handleError(error)
          }
     }

     /**
      * Send push notification to multiple users
      * @param {Array<string>} userIds - Array of external user IDs
      * @param {Object} notification - Notification object
      * @returns {Promise<Object>} OneSignal API response
      */
     async sendToMultipleUsers(userIds, notification) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          if (!Array.isArray(userIds) || userIds.length === 0) {
               throw new Error('userIds must be a non-empty array')
          }

          try {
               const payload = this.buildNotificationPayload(notification)
               payload.include_external_user_ids = userIds

               const response = await this.client.post('/notifications', payload)

               // logger.info('ONESIGNAL_BULK_NOTIFICATION_SENT', {
               //      userCount: userIds.length,
               //      notificationId: response.data.id,
               //      recipients: response.data.recipients
               // })
               return {
                    success: true,
                    notificationId: response.data.id,
                    recipients: response.data.recipients
               }
          } catch (error) {
               // logger.error('ONESIGNAL_BULK_SEND_FAILED', {
               //      userCount: userIds.length,
               //      error: error.message
               // })
               throw this.handleError(error)
          }
     }

     /**
      * Send push notification to a user segment
      * @param {string|Array<string>} segments - Segment name(s) defined in OneSignal dashboard
      * @param {Object} notification - Notification object
      * @returns {Promise<Object>} OneSignal API response
      */
     async sendToSegment(segments, notification) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          const segmentArray = Array.isArray(segments) ? segments : [segments]

          try {
               const payload = this.buildNotificationPayload(notification)
               payload.included_segments = segmentArray

               const response = await this.client.post('/notifications', payload)

               // logger.info('ONESIGNAL_SEGMENT_NOTIFICATION_SENT', {
               //      segments: segmentArray,
               //      notificationId: response.data.id,
               //      recipients: response.data.recipients
               // })
               return {
                    success: true,
                    notificationId: response.data.id,
                    recipients: response.data.recipients
               }
          } catch (error) {
               // logger.error('ONESIGNAL_SEGMENT_SEND_FAILED', {
               //      segments: segmentArray,
               //      error: error.message
               // })
               throw this.handleError(error)
          }
     }

     /**
      * Send push notification to all subscribed users
      * @param {Object} notification - Notification object
      * @returns {Promise<Object>} OneSignal API response
      */
     async sendToAll(notification) {
          return this.sendToSegment('All', notification)
     }

     /**
      * Send notification to users based on filters
      * @param {Array<Object>} filters - OneSignal filter conditions
      * @param {Object} notification - Notification object
      * @returns {Promise<Object>} OneSignal API response
      *
      * Example filters:
      * [
      *   { field: 'tag', key: 'level', relation: '>', value: '10' },
      *   { operator: 'OR' },
      *   { field: 'amount_spent', relation: '>', value: '0' }
      * ]
      */
     async sendWithFilters(filters, notification) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          if (!Array.isArray(filters) || filters.length === 0) {
               throw new Error('filters must be a non-empty array')
          }

          try {
               const payload = this.buildNotificationPayload(notification)
               payload.filters = filters

               const response = await this.client.post('/notifications', payload)

               // logger.info('ONESIGNAL_FILTERED_NOTIFICATION_SENT', {
               //      notificationId: response.data.id,
               //      recipients: response.data.recipients
               // })
               return {
                    success: true,
                    notificationId: response.data.id,
                    recipients: response.data.recipients
               }
          } catch (error) {
               // logger.error('ONESIGNAL_FILTERED_SEND_FAILED', { error: error.message })
               throw this.handleError(error)
          }
     }

     /**
      * Schedule a notification to be sent at a specific time
      * @param {string|Array<string>|Object} target - User ID(s), segment(s), or filters
      * @param {Object} notification - Notification object
      * @param {Date|string} sendAt - When to send (Date object or ISO string)
      * @returns {Promise<Object>} OneSignal API response
      */
     async scheduleNotification(target, notification, sendAt) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          const sendTime = sendAt instanceof Date ? sendAt.toISOString() : sendAt

          try {
               const payload = this.buildNotificationPayload(notification)
               payload.send_after = sendTime

               // Determine target type
               if (typeof target === 'string') {
                    payload.include_external_user_ids = [target]
               } else if (Array.isArray(target)) {
                    if (target.length > 0 && typeof target[0] === 'string') {
                         payload.include_external_user_ids = target
                    } else {
                         payload.filters = target
                    }
               }

               const response = await this.client.post('/notifications', payload)

               // logger.info('ONESIGNAL_NOTIFICATION_SCHEDULED', {
               //      notificationId: response.data.id,
               //      scheduledFor: sendTime
               // })
               return {
                    success: true,
                    notificationId: response.data.id,
                    scheduledFor: sendTime
               }
          } catch (error) {
               // logger.error('ONESIGNAL_SCHEDULE_FAILED', {
               //      scheduledFor: sendTime,
               //      error: error.message
               // })
               throw this.handleError(error)
          }
     }

     /**
      * Cancel a scheduled notification
      * @param {string} notificationId - OneSignal notification ID
      * @returns {Promise<Object>} Cancellation result
      */
     async cancelNotification(notificationId) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          try {
               await this.client.delete(`/notifications/${notificationId}?app_id=${this.config.APP_ID}`)

               // logger.info('ONESIGNAL_NOTIFICATION_CANCELLED', { notificationId })
               return {
                    success: true,
                    message: 'Notification cancelled'
               }
          } catch (error) {
               // logger.error('ONESIGNAL_CANCEL_FAILED', {
               //      notificationId,
               //      error: error.message
               // })
               throw this.handleError(error)
          }
     }

     /**
      * Get notification details
      * @param {string} notificationId - OneSignal notification ID
      * @returns {Promise<Object>} Notification details
      */
     async getNotification(notificationId) {
          if (!this.isReady()) {
               throw new Error('OneSignal service is not properly configured')
          }

          try {
               const response = await this.client.get(`/notifications/${notificationId}?app_id=${this.config.APP_ID}`)

               return response.data
          } catch (error) {
               // logger.error('ONESIGNAL_GET_NOTIFICATION_FAILED', {
               //      notificationId,
               //      error: error.message
               // })
               throw this.handleError(error)
          }
     }

     /**
      * Handle and format errors from OneSignal API
      * @param {Error} error - Error object
      * @returns {Error} Formatted error
      */
     handleError(error) {
          if (error.response) {
               // OneSignal API responded with error
               const { status, data } = error.response
               const message = data.errors ? data.errors.join(', ') : data.message || 'Unknown error'

               return new Error(`OneSignal API Error (${status}): ${message}`)
          } else if (error.request) {
               // Request made but no response
               return new Error('OneSignal API Error: No response received')
          } else {
               // Error in request setup
               return error
          }
     }
}

// Export singleton instance
export default new OneSignalService()
