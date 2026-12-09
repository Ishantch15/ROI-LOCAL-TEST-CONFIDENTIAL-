import mongoose from 'mongoose'
import { Schema } from 'mongoose'

const reminderSchema = new Schema(
     {
          requestId: {
               type: Schema.Types.ObjectId,
               ref: 'RaiseRequest',
               required: true
          },

          userId: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },

          days: {
               type: Number,
               required: true,
               min: 1
          },

          // Reminder fires X days before the deadline
          reminderDate: {
               type: Date,
               required: true
          },

          isSent: {
               type: Boolean,
               default: false
          }
     },
     {
          timestamps: true
     }
)

reminderSchema.index({ requestId: 1 })
reminderSchema.index({ reminderDate: 1, isSent: 1 })

const Reminder = mongoose.model('Reminder', reminderSchema)

export default Reminder
