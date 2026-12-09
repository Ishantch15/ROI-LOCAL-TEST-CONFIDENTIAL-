// model/webhookEventModel.js
import { model, Schema } from 'mongoose'

const webhookEventSchema = new Schema(
     {
          eventId: {
               type: String,
               required: true
          },
          eventType: {
               type: String,
               required: true
          },
          objectId: {
               type: String,
               required: true
          },
          processedAt: {
               type: Date,
               default: Date.now
          },
          error: {
               type: String
          },
          errorStack: {
               type: String
          }
     },
     {
          timestamps: true
     }
)

webhookEventSchema.index({ eventId: 1, unique: true })
webhookEventSchema.index({ objectId: 1 })
webhookEventSchema.index({ processedAt: 1 })
webhookEventSchema.index({ eventType: 1 })

// Set up TTL index to automatically clean up old webhook events after 30 days
webhookEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 })

const WebhookEvent = model('WebhookEvent', webhookEventSchema)
export default WebhookEvent
