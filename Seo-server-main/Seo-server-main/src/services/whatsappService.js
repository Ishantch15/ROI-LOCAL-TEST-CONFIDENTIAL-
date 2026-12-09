// services/whatsappService.js
import config from '../config/config.js'
import twilio from 'twilio'
import enums from '../constant/enums.js'

class WhatsAppService {
     constructor() {
          this.client = null
          this.initializeClient()
     }

     initializeClient() {
          const accountSid = config.TWILIO_ACCOUNT_SID
          const authToken = config.TWILIO_AUTH_TOKEN

          if (!accountSid || !authToken) {
               return
          }

          this.client = twilio(accountSid, authToken)
     }

     async sendMessage(to, templateKey, contentVariables = {}, options = {}) {
          try {
               // Validate template key
               if (!enums.TWILIO_CONTENT_TEMPLATES[templateKey]) {
                    return null
               }

               const contentSid = enums.TWILIO_CONTENT_TEMPLATES[templateKey]

               const messageParams = {
                    contentSid,
                    from: `whatsapp:${config.TWILIO_WHATSAPP_NUMBER}`,
                    to: `whatsapp:${to}`,
                    contentVariables: JSON.stringify(contentVariables)
               }

               // Add messaging service SID if provided
               if (config.TWILIO_MESSAGING_SERVICE_SID) {
                    messageParams.messagingServiceSid = config.TWILIO_MESSAGING_SERVICE_SID
               }

               // Add any additional options
               Object.assign(messageParams, options)

               if (!this.client) {
                    return null
               }

               const messageResponse = await this.client.messages.create(messageParams)
               return messageResponse

               // eslint-disable-next-line no-unused-vars
          } catch (error) {
               return null
          }
     }
     async sendSimpleMessage(to, message) {
          try {
               if (!this.client) {
                    return null
               }

               const messageResponse = await this.client.messages.create({
                    from: `whatsapp:${config.TWILIO_WHATSAPP_NUMBER}`,
                    to: `whatsapp:${to}`,
                    body: message
               })

               return messageResponse

               // eslint-disable-next-line no-unused-vars
          } catch (error) {
               return null
          }
     }
}

export default new WhatsAppService()
