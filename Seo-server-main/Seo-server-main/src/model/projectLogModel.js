import { model, Schema } from 'mongoose'
import { projectLogTypeEnums } from '../constant/projectLogType.js'

const projectLogSchema = new Schema(
     {
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          type: {
               type: String,
               enum: projectLogTypeEnums,
               required: true
          },
          details: {
               type: Schema.Types.Mixed,
               required: true
          },
          message: {
               type: String,
               required: true
          },
          createdBy: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          createdAt: {
               type: Date,
               default: Date.now
          }
     },
     {
          timestamps: true
     }
)

// Indexes
projectLogSchema.index({ projectId: 1 })
projectLogSchema.index({ type: 1 })
projectLogSchema.index({ createdAt: 1 })

const ProjectLog = model('ProjectLog', projectLogSchema)

export default ProjectLog
