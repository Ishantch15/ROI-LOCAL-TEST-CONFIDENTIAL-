import { Schema } from 'mongoose'
import mongoose from 'mongoose'
import requestStatus from '../constant/requestStatus.js'

// Define schema for the raise request
const raiseRequestSchema = new Schema(
     {
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },

          requester: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },

          recipient: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          // Detailed description of the request
          description: {
               type: String,
               required: true,
               trim: true
          },

          // Current status of the request
          status: {
               type: String,
               enum: Object.values(requestStatus.REQUEST_STATUS),
               default: requestStatus.REQUEST_STATUS.OPEN
          },

          deadline: {
               type: Date
          },

          // Single reply from recipient
          reply: {
               message: {
                    type: String,
                    trim: true
               },
               createdAt: {
                    type: Date
               }
          },
          raiseRequestTypeId: {
               type: Schema.Types.ObjectId,
               ref: 'RaiseRequestTypes',
               required: true
          }
     },
     {
          timestamps: true
     }
)

raiseRequestSchema.index({ projectId: 1, status: 1 })

// Create a method to add a reply (recipient only) and automatically close the request
raiseRequestSchema.methods.addReply = async function (message) {
     this.reply = {
          message: message,
          createdAt: new Date()
     }
     this.status = requestStatus.REQUEST_STATUS.CLOSED
     return await this.save()
}

// Static method to find requests by project
raiseRequestSchema.statics.findByProject = function (projectId, status = null) {
     const query = { projectId }
     if (status) {
          query.status = status
     }
     return this.find(query).populate('requester', 'fullName email').populate('recipient', 'fullName email').populate('projectId', 'websiteUrl')
}

const RaiseRequest = mongoose.model('RaiseRequest', raiseRequestSchema)

const raiseRequestTypeSchema = new Schema(
     {
          name: {
               type: String,
               required: true,
               unique: true
          }
     },
     { timestamps: true }
)

const RaiseRequestTypes = mongoose.model('RaiseRequestTypes', raiseRequestTypeSchema)

export { RaiseRequest, RaiseRequestTypes }
