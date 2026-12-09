import { Schema, model } from 'mongoose'

const readReceiptSchema = new Schema(
     {
          userId: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          readAt: {
               type: Date,
               default: Date.now
          }
     },
     { _id: false }
)

const chatMessageSchema = new Schema(
     {
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true,
               index: true
          },
          senderId: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          senderRole: {
               type: String,
               enum: ['user', 'team-lead', 'admin', 'manager', 'executive'],
               required: true
          },
          content: {
               type: String,
               trim: true
          },
          messageType: {
               type: String,
               enum: ['text', 'file', 'image'],
               default: 'text'
          },
          fileUrl: {
               type: String,
               default: null
          },
          fileName: {
               type: String,
               default: null
          },
          readBy: [readReceiptSchema],
          isDeleted: {
               type: Boolean,
               default: false
          },
          pubnubTimetoken: {
               type: String,
               default: null
          }
     },
     {
          timestamps: true
     }
)

// Compound index for efficient history queries (projectId + createdAt)
chatMessageSchema.index({ projectId: 1, createdAt: -1 })

const ChatMessage = model('ChatMessage', chatMessageSchema)
export default ChatMessage
