import mongoose from 'mongoose'
import { Activity, MonthlyActivity, ActivityRejectionLog } from '../model/activityAndReportModel.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'

const activityReport = {
     createMonthlyReport: async (req, res, next) => {
          const session = await mongoose.startSession()
          session.startTransaction()
          try {
               const { projectId } = req.params
               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }
               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               const project = await Project.findById(projectId)
                    .populate({
                         path: 'subscription',
                         select: 'billingCycleAnchor currentPeriodStart currentPeriodEnd'
                    })
                    .populate({
                         path: 'selectedServices.activityCategories.subCategories.selectedItems.item',
                         select: 'name'
                    })
                    .session(session)

               if (!project) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (project.status === 'pending') {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.CANNOT_CREATE_MONTHLY_REPORT), req, 400)
               }
               if (!project.kickedOff) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.PROJECT_MUST_BE_KICKEDOFF), req, 400)
               }
               if (!project.subscription) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Subscription For This Project')), req, 404)
               }

               const billingCycleAnchor = new Date(project.subscription.billingCycleAnchor)
               const today = new Date()
               const anchorDay = billingCycleAnchor.getDate()

               // Get the last monthly report
               const lastMonthlyReport = await MonthlyActivity.findOne({ project: projectId }).sort({ monthNumber: -1 }).session(session)

               let monthNumber = 1
               let periodStart, periodEnd

               if (lastMonthlyReport) {
                    monthNumber = lastMonthlyReport.monthNumber + 1

                    // Calculate next period based on last report's end date
                    const lastEnd = new Date(lastMonthlyReport.periodEnd)

                    // Next period starts from the day after last period ends
                    periodStart = new Date(lastEnd)
                    periodStart.setDate(periodStart.getDate() + 1) // This becomes the anchor day of next month
                    periodStart.setHours(0, 0, 0, 0)

                    // Calculate period end: one month from periodStart, then go back to end of anchor day minus 1
                    periodEnd = new Date(periodStart)
                    periodEnd.setMonth(periodEnd.getMonth() + 1)
                    periodEnd.setDate(periodEnd.getDate() - 1) // Go back one day to get end of period
                    periodEnd.setHours(23, 59, 59, 999)
               } else {
                    // First report - use billing cycle anchor
                    periodStart = new Date(billingCycleAnchor)
                    periodStart.setHours(0, 0, 0, 0)

                    // Calculate period end: one month from start, minus one day
                    periodEnd = new Date(periodStart)
                    periodEnd.setMonth(periodEnd.getMonth() + 1)
                    periodEnd.setDate(periodEnd.getDate() - 1)
                    periodEnd.setHours(23, 59, 59, 999)
               }

               // Handle edge case where anchor day doesn't exist in target month
               const daysInStartMonth = new Date(periodStart.getFullYear(), periodStart.getMonth() + 1, 0).getDate()
               if (anchorDay > daysInStartMonth) {
                    periodStart.setDate(daysInStartMonth)
               }

               const daysInEndMonth = new Date(periodEnd.getFullYear(), periodEnd.getMonth() + 1, 0).getDate()
               const targetEndDay = periodStart.getDate() // Use the same day as periodStart
               if (targetEndDay > daysInEndMonth) {
                    periodEnd = new Date(periodEnd.getFullYear(), periodEnd.getMonth() + 1, 0, 23, 59, 59, 999)
               }

               // VALIDATION: Check if today falls within any existing report period
               const currentPeriodReport = await MonthlyActivity.findOne({
                    project: projectId,
                    periodStart: { $lte: today },
                    periodEnd: { $gte: today }
               }).session(session)

               if (currentPeriodReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Report For Current Period')), req, 400)
               }

               // VALIDATION: Check if report for calculated period already exists
               const existingReport = await MonthlyActivity.findOne({
                    project: projectId,
                    periodStart,
                    periodEnd
               }).session(session)

               if (existingReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Report For This Period')), req, 400)
               }

               // Create service items
               const serviceItems = []
               let totalItem = 0
               project.selectedServices.forEach((service) => {
                    if (service.activityCategories?.length) {
                         service.activityCategories.forEach((category) => {
                              if (category.subCategories?.length) {
                                   category.subCategories.forEach((subCategory) => {
                                        if (subCategory.selectedItems?.length) {
                                             subCategory.selectedItems.forEach((selectedItem) => {
                                                  totalItem += selectedItem.quantity
                                                  serviceItems.push({
                                                       item: selectedItem.item._id,
                                                       selectedQuantity: selectedItem.quantity,
                                                       completedQuantity: 0,
                                                       relatedActivities: []
                                                  })
                                             })
                                        }
                                   })
                              }
                         })
                    }
               })

               const newMonthlyReport = new MonthlyActivity({
                    project: projectId,
                    monthNumber,
                    serviceItems,
                    totalSelectedItems: totalItem,
                    totalCompleteditems: 0,
                    periodStart,
                    periodEnd,
                    status: 'IN_PROGRESS'
               })

               await newMonthlyReport.save({ session })
               await session.commitTransaction()
               session.endSession()
               return httpResponse(req, res, 201, responseMessage.SUCCESS, newMonthlyReport)
          } catch (error) {
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req, 500)
          }
     },
     addActivityReport: async (req, res, next) => {
          // Start a session for the transaction
          const session = await mongoose.startSession()
          session.startTransaction()

          try {
               const { serviceItemId, website, targetURL, targetKeyword, backlink, spamScore, traffic } = req.body
               const { monthlyId } = req.params
               const userId = req.authenticatedUser._id

               if (!mongoose.Types.ObjectId.isValid(monthlyId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Monthly Report ID')), req, 400)
               }

               if (!mongoose.Types.ObjectId.isValid(serviceItemId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Service ID')), req, 400)
               }

               if (
                    !website ||
                    !targetURL ||
                    !targetKeyword ||
                    !backlink ||
                    !spamScore ||
                    !traffic ||
                    [website, targetURL, targetKeyword, backlink, spamScore, traffic].some(
                         (field) => typeof field === 'string' && field.trim() === ''
                    )
               ) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               const monthlyReport = await MonthlyActivity.findById(monthlyId).session(session)

               if (!monthlyReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Monthly Report')), req, 404)
               }

               const projectId = monthlyReport.project

               const serviceItemIndex = monthlyReport.serviceItems.findIndex((service) => service.item.toString() === serviceItemId)

               if (serviceItemIndex === -1) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Service Item in Monthly Report')), req, 404)
               }

               const serviceItem = monthlyReport.serviceItems[serviceItemIndex]
               if (serviceItem.completedQuantity >= serviceItem.selectedQuantity) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.MAX_LIMIT_REACHED('Service Item Completion')), req, 400)
               }

               const activityReport = new Activity({
                    project: projectId,
                    serviceItem: serviceItemId,
                    monthlyReport: monthlyId,
                    website,
                    targetURL,
                    targetKeyword,
                    backlink,
                    spamScore: Number(spamScore) || 0,
                    traffic: Number(traffic) || 0,
                    executive: userId,
                    TLApproveStatus: 'Pending'
               })

               const savedActivity = await activityReport.save({ session })

               monthlyReport.serviceItems[serviceItemIndex].relatedActivities.push(savedActivity._id)

               // Increment the completion counters
               monthlyReport.serviceItems[serviceItemIndex].completedQuantity += 1
               monthlyReport.totalCompleteditems += 1

               // Check if all items are completed and update status accordingly
               if (monthlyReport.totalCompleteditems >= monthlyReport.totalSelectedItems) {
                    monthlyReport.status = 'COMPLETED'
               }

               await monthlyReport.save({ session })

               // Commit the transaction
               await session.commitTransaction()
               session.endSession()

               const populatedMonthlyReport = await MonthlyActivity.findById(monthlyId)
                    .populate('project')
                    .populate({ path: 'serviceItems.item', select: 'name description' })
                    .populate({
                         path: 'serviceItems.relatedActivities',
                         populate: [
                              {
                                   path: 'executive',
                                   select: 'name email' // Adjust fields as needed
                              }
                         ]
                    })

               return httpResponse(req, res, 201, responseMessage.SUCCESS, populatedMonthlyReport)
          } catch (error) {
               // Abort the transaction on error
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req, 500)
          }
     },

     updateActivityReport: async (req, res, next) => {
          // Start a session for the transaction
          const session = await mongoose.startSession()
          session.startTransaction()

          try {
               const { activityId } = req.params
               const { website, targetURL, targetKeyword, backlink, spamScore, traffic } = req.body

               if (!mongoose.Types.ObjectId.isValid(activityId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Activity ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               if (
                    !website ||
                    !targetURL ||
                    !targetKeyword ||
                    !backlink ||
                    !spamScore ||
                    !traffic ||
                    [website, targetURL, targetKeyword, backlink, spamScore, traffic].some(
                         (field) => typeof field === 'string' && field.trim() === ''
                    )
               ) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               const activityReport = await Activity.findById(activityId).session(session)

               if (!activityReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Activity Report')), req, 404)
               }

               // Check if activity is already approved - prevent updates if approved
               if (activityReport.TLApproveStatus === 'Approved') {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error('Cannot update activity report that has been approved'), req, 400)
               }

               const monthlyReport = await MonthlyActivity.findById(activityReport.monthlyReport).session(session)

               if (!monthlyReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Monthly Report')), req, 404)
               }

               // Update the activity report
               activityReport.website = website
               activityReport.targetURL = targetURL
               activityReport.targetKeyword = targetKeyword
               activityReport.backlink = backlink
               activityReport.spamScore = Number(spamScore) || 0
               activityReport.traffic = Number(traffic) || 0
               activityReport.TLApproveStatus = 'Pending'
               await activityReport.save({ session })

               // Commit the transaction
               await session.commitTransaction()
               session.endSession()

               // Populate the updated activity report
               const populatedActivityReport = await Activity.findById(activityId)
                    .populate('project')
                    .populate({ path: 'serviceItem', select: 'name description' })
                    .populate({
                         path: 'executive',
                         select: 'name email'
                    })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, populatedActivityReport)
          } catch (error) {
               // Abort the transaction on error
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req, 500)
          }
     },

     // UPDATED: Update activity status (TLApproveStatus) with rejection log
     updateActivityStatus: async (req, res, next) => {
          // Start a session for the transaction
          const session = await mongoose.startSession()
          session.startTransaction()

          try {
               const { activityId } = req.params
               const { status, rejectionNote } = req.body

               if (!mongoose.Types.ObjectId.isValid(activityId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Activity ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               // Validate status
               const validStatuses = ['Pending', 'Approved', 'Rejected']
               if (!status || !validStatuses.includes(status)) {
                    return httpError(next, new Error('Status must be one of: Pending, Approved, Rejected'), req, 400)
               }

               // Validate rejectionNote is required when status is Rejected
               if (status === 'Rejected' && (!rejectionNote || rejectionNote.trim() === '')) {
                    return httpError(next, new Error('Rejection note is required when rejecting an activity'), req, 400)
               }

               const activityReport = await Activity.findById(activityId).session(session)

               if (!activityReport) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Activity Report')), req, 404)
               }

               // If status is Rejected, create rejection log before updating status
               if (status === 'Rejected') {
                    const rejectionLog = new ActivityRejectionLog({
                         activity: activityReport._id,
                         project: activityReport.project,
                         monthlyReport: activityReport.monthlyReport,
                         serviceItem: activityReport.serviceItem,
                         // Activity snapshot
                         website: activityReport.website,
                         targetURL: activityReport.targetURL,
                         targetKeyword: activityReport.targetKeyword,
                         backlink: activityReport.backlink,
                         spamScore: activityReport.spamScore,
                         traffic: activityReport.traffic,
                         // Rejection metadata
                         executive: activityReport.executive,
                         rejectedBy: req.authenticatedUser._id,
                         rejectionNote: rejectionNote.trim()
                    })

                    await rejectionLog.save({ session })
               }

               // Update the activity status
               activityReport.TLApproveStatus = status

               await activityReport.save({ session })

               // Commit the transaction
               await session.commitTransaction()
               session.endSession()

               // Populate the updated activity report
               const populatedActivityReport = await Activity.findById(activityId)
                    .populate('project')
                    .populate({ path: 'serviceItem', select: 'name description' })
                    .populate({
                         path: 'executive',
                         select: 'name email'
                    })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, populatedActivityReport)
          } catch (error) {
               // Abort the transaction on error
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req, 500)
          }
     },

     // Get single monthly activity
     getAllMonthlyActivities: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { page = 1 } = req.query
               const limit = 1 // Fixed to 1 per page

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               // Calculate pagination
               const currentPage = parseInt(page)
               const skip = (currentPage - 1) * limit

               // Find monthly activities for the project with pagination
               const monthlyActivities = await MonthlyActivity.find({ project: projectId })
                    .select('_id project monthNumber totalSelectedItems totalCompleteditems periodStart periodEnd createdAt status')
                    .sort({ periodStart: -1 }) // Latest first
                    .skip(skip)
                    .limit(limit)

               // Get total count for pagination info
               const totalCount = await MonthlyActivity.countDocuments({ project: projectId })
               const totalPages = Math.ceil(totalCount / limit)

               // Calculate pagination flags (Next = newer/latest, Previous = older)
               const hasNext = currentPage > 1 // Can go to newer data (lower page numbers)
               const hasPrevious = currentPage < totalPages // Can go to older data (higher page numbers)

               // Calculate the completion percentage for the monthly activity
               const monthlyActivitiesWithPercentage = monthlyActivities.map((activity) => {
                    const completionPercentage =
                         activity.totalSelectedItems > 0 ? (activity.totalCompleteditems / activity.totalSelectedItems) * 100 : 0

                    return {
                         _id: activity._id,
                         project: activity.project,
                         monthNumber: activity.monthNumber,
                         periodStart: activity.periodStart,
                         periodEnd: activity.periodEnd,
                         totalSelectedItems: activity.totalSelectedItems,
                         totalCompleteditems: activity.totalCompleteditems,
                         completionPercentage: parseFloat(completionPercentage.toFixed(2)),
                         status: activity.status,
                         createdAt: activity.createdAt
                    }
               })

               // Return single activity with pagination info
               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    monthlyActivity: monthlyActivitiesWithPercentage[0] || null, // Single activity or null if none found
                    pagination: {
                         totalCount,
                         totalPages,
                         currentPage,
                         limit,
                         hasNext,
                         hasPrevious,
                         nextPage: hasNext ? currentPage - 1 : null, // Next = newer data (lower page number)
                         previousPage: hasPrevious ? currentPage + 1 : null // Previous = older data (higher page number)
                    }
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // Get monthly activity by ID with complete details
     getMonthlyActivityById: async (req, res, next) => {
          try {
               const { monthlyId } = req.params

               if (!mongoose.Types.ObjectId.isValid(monthlyId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Monthly Activity ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               // Find the monthly activity
               const monthlyActivity = await MonthlyActivity.findById(monthlyId)

               if (!monthlyActivity) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Monthly Activity')), req, 404)
               }

               // Populate only the service item names
               await MonthlyActivity.populate(monthlyActivity, {
                    path: 'serviceItems.item',
                    select: 'name'
               })

               // Get all activities related to this monthly report with full population
               const populatedMonthlyReport = await MonthlyActivity.findById(monthlyId)
                    .populate('project')
                    .populate({ path: 'serviceItems.item', select: 'name description' })
                    .populate({
                         path: 'serviceItems.relatedActivities',
                         populate: [
                              {
                                   path: 'executive',
                                   select: 'name email' // Adjust fields as needed
                              }
                         ]
                    })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, populatedMonthlyReport)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // NEW: Get rejection logs for a project with pagination
     getRejectionLogs: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { page = 1, limit = 10 } = req.query

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               // Calculate pagination
               const currentPage = parseInt(page)
               const pageLimit = parseInt(limit)
               const skip = (currentPage - 1) * pageLimit

               // Find rejection logs for the project with pagination
               const rejectionLogs = await ActivityRejectionLog.find({ project: projectId })
                    .populate({
                         path: 'executive',
                         select: 'fullName email'
                    })
                    .populate({
                         path: 'rejectedBy',
                         select: 'fullName email'
                    })
                    .populate({
                         path: 'serviceItem',
                         select: 'name description'
                    })
                    .populate({
                         path: 'activity',
                         select: 'TLApproveStatus'
                    })
                    .sort({ createdAt: -1 }) // Latest first
                    .skip(skip)
                    .limit(pageLimit)

               // Get total count for pagination info
               const totalCount = await ActivityRejectionLog.countDocuments({ project: projectId })
               const totalPages = Math.ceil(totalCount / pageLimit)

               // Calculate pagination flags
               const hasNext = currentPage < totalPages
               const hasPrevious = currentPage > 1

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    rejectionLogs,
                    pagination: {
                         totalCount,
                         totalPages,
                         currentPage,
                         limit: pageLimit,
                         hasNext,
                         hasPrevious,
                         nextPage: hasNext ? currentPage + 1 : null,
                         previousPage: hasPrevious ? currentPage - 1 : null
                    }
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}

export default activityReport
