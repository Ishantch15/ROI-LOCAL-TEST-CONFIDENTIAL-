import { Schema, model } from 'mongoose'

const meetingTypeSchema = new Schema(
     {
          name: {
               type: String,
               required: true,
               unique: true
          }
     },
     { timestamps: true }
)

const MeetingType = model('MeetingType', meetingTypeSchema)

// Meeting Schema
const meetingSchema = new Schema(
     {
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          creator: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          toMeet: [
               {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                    required: true
               }
          ],
          meetingURL: {
               type: String,
               required: true
          },
          status: {
               type: String,
               enum: ['SCHEDULED', 'RESCHEDULED', 'DONE', 'CANCELLED'],
               required: true
          },
          meetingScheduled: {
               type: Date,
               required: true
          },
          meetingTypeId: {
               type: Schema.Types.ObjectId,
               ref: 'MeetingType',
               required: true
          }
     },
     { timestamps: true }
)

meetingSchema.index({ creator: 1 })
meetingSchema.index({ projectId: 1 })
meetingSchema.index({ toMeet: 1 })
meetingSchema.index({ meetingTypeId: 1 })

const Meeting = model('Meeting', meetingSchema)

export { MeetingType, Meeting }
