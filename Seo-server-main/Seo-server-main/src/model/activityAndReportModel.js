import { model } from 'mongoose'
import { Schema } from 'mongoose'

const activitySchema = new Schema(
     {
          project: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          serviceItem: {
               type: Schema.Types.ObjectId,
               ref: 'ActivityServiceItem',
               required: true
          },
          monthlyReport: {
               type: Schema.Types.ObjectId,
               ref: 'MonthlyActivity',
               required: true
          },
          website: {
               type: String,
               required: true,
               trim: true
          },
          targetURL: {
               type: String,
               required: true,
               trim: true
          },
          targetKeyword: {
               type: String,
               required: true,
               trim: true
          },
          backlink: {
               type: String,
               required: true,
               trim: true
          },
          spamScore: {
               type: Number,
               min: 0,
               max: 100
          },
          traffic: {
               type: Number,
               min: 0,
               default: 0
          },
          executive: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          TLApproveStatus: {
               type: String,
               enum: ['Pending', 'Approved', 'Rejected'],
               default: 'Pending'
          }
     },
     { timestamps: true }
)

activitySchema.index({ project: 1 })
activitySchema.index({ executive: 1 })
activitySchema.index({ monthlyReport: 1 })
activitySchema.index({ serviceItem: 1 })

const monthlyActivitySchema = new Schema(
     {
          project: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          monthNumber: {
               type: Number,
               required: true,
               min: 1 // Ensure it's at least 1 (first month)
          },
          serviceItems: [
               {
                    item: {
                         type: Schema.Types.ObjectId,
                         ref: 'ActivityServiceItem',
                         required: true
                    },
                    relatedActivities: [
                         {
                              type: Schema.Types.ObjectId,
                              ref: 'Activity'
                         }
                    ],
                    selectedQuantity: {
                         type: Number,
                         required: true,
                         min: 1,
                         default: 1
                    },
                    completedQuantity: {
                         type: Number,
                         default: 0,
                         min: 0
                    }
               }
          ],
          totalSelectedItems: {
               type: Number,
               required: true
          },
          totalCompleteditems: {
               type: Number,
               default: 0,
               required: true
          },
          periodStart: {
               type: Date,
               required: true
          },
          periodEnd: {
               type: Date,
               required: true
          },
          status: {
               type: String,
               enum: ['IN_PROGRESS', 'COMPLETED'],
               default: 'IN_PROGRESS'
          }
     },
     {
          timestamps: true
     }
)

monthlyActivitySchema.index({ project: 1, periodStart: 1 })
monthlyActivitySchema.index({ project: 1, periodEnd: 1 })
monthlyActivitySchema.index({ 'serviceItems.item': 1 })
monthlyActivitySchema.index({ project: 1, periodStart: 1, periodEnd: 1 })

const activityRejectionLogSchema = new Schema(
     {
          activity: {
               type: Schema.Types.ObjectId,
               ref: 'Activity',
               required: true
          },
          project: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          monthlyReport: {
               type: Schema.Types.ObjectId,
               ref: 'MonthlyActivity',
               required: true
          },
          serviceItem: {
               type: Schema.Types.ObjectId,
               ref: 'ActivityServiceItem',
               required: true
          },
          // Activity snapshot at time of rejection
          website: {
               type: String,
               required: true
          },
          targetURL: {
               type: String,
               required: true
          },
          targetKeyword: {
               type: String,
               required: true
          },
          backlink: {
               type: String,
               required: true
          },
          spamScore: {
               type: Number,
               min: 0,
               max: 100
          },
          traffic: {
               type: Number,
               min: 0
          },
          // Rejection metadata
          executive: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          rejectedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          rejectionNote: {
               type: String,
               required: true,
               trim: true
          }
     },
     { timestamps: true }
)

// Index for faster queries
activityRejectionLogSchema.index({ project: 1 })
activityRejectionLogSchema.index({ activity: 1 })
activityRejectionLogSchema.index({ executive: 1 })

export const Activity = model('Activity', activitySchema)
export const MonthlyActivity = model('MonthlyActivity', monthlyActivitySchema)
export const ActivityRejectionLog = model('ActivityRejectionLog', activityRejectionLogSchema)
