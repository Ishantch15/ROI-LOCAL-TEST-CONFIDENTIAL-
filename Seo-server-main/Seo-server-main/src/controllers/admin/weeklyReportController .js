import mongoose from 'mongoose'
import { Activity, MonthlyActivity } from '../../model/activityAndReportModel.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import responseMessage from '../../constant/responseMessage.js'
import { sendWeeklyReport } from '../../views/weekly-report-template.js'
import pushNotificationService from '../../services/pushNotificationService.js'
import notificationTypes from '../../constant/notificationTypes.js'

// Helper function to get previous week boundaries
const getPreviousWeekBoundaries = (referenceDate = new Date()) => {
     const previousWeekDate = new Date(referenceDate)
     previousWeekDate.setDate(previousWeekDate.getDate() - 7)

     return getWeekBoundaries(previousWeekDate)
}

// Helper function to get week boundaries
const getWeekBoundaries = (date) => {
     const currentDate = new Date(date)
     const dayOfWeek = currentDate.getDay()

     // Calculate start of week (Monday)
     const startOfWeek = new Date(currentDate)
     const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
     startOfWeek.setDate(currentDate.getDate() - daysToMonday)
     startOfWeek.setHours(0, 0, 0, 0)

     // Calculate end of week (Sunday)
     const endOfWeek = new Date(startOfWeek)
     endOfWeek.setDate(startOfWeek.getDate() + 6)
     endOfWeek.setHours(23, 59, 59, 999)

     return { startOfWeek, endOfWeek }
}

// Helper function to get week number within a month
const getWeekNumberInMonth = (date, monthStart) => {
     const weekStart = getWeekBoundaries(date).startOfWeek
     const monthStartWeek = getWeekBoundaries(monthStart).startOfWeek

     const diffTime = weekStart.getTime() - monthStartWeek.getTime()
     const diffWeeks = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7))

     return Math.max(1, diffWeeks + 1)
}

// Helper function to format date range
const formatDateRange = (startDate, endDate) => {
     const options = { month: 'short', day: 'numeric', year: 'numeric' }
     return `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`
}

export default {
     // Send weekly report to client
     sendWeeklyReport: async (req, res, next) => {
          try {
               const { monthlyId } = req.params

               if (!mongoose.Types.ObjectId.isValid(monthlyId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Monthly Activity ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               const { startOfWeek, endOfWeek } = getPreviousWeekBoundaries()

               // Find the monthly activity report first
               const monthlyActivity = await MonthlyActivity.findById(monthlyId)
                    .populate({
                         path: 'project',
                         select: 'websiteUrl userId',
                         populate: {
                              path: 'userId',
                              select: 'fullName email'
                         }
                    })
                    .populate({
                         path: 'serviceItems.item',
                         select: 'name description'
                    })

               if (!monthlyActivity) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Monthly Activity')), req, 404)
               }

               // Check if the previous week overlaps with the monthly period
               if (endOfWeek < monthlyActivity.periodStart || startOfWeek > monthlyActivity.periodEnd) {
                    return httpError(next, new Error(responseMessage.WEEK_NOT_IN_PERIOD), req, 400)
               }

               // Constrain week boundaries to monthly activity period
               const constrainedStartOfWeek = new Date(Math.max(startOfWeek.getTime(), monthlyActivity.periodStart.getTime()))
               const constrainedEndOfWeek = new Date(Math.min(endOfWeek.getTime(), monthlyActivity.periodEnd.getTime()))

               // Get all activities for this week
               const weeklyActivities = await Activity.find({
                    monthlyReport: monthlyId,
                    TLApproveStatus: 'Approved',
                    createdAt: {
                         $gte: constrainedStartOfWeek,
                         $lte: constrainedEndOfWeek
                    }
               }).populate('executive', 'fullName email')

               // Get all activities for the entire month
               const allMonthlyActivities = await Activity.find({
                    monthlyReport: monthlyId,
                    TLApproveStatus: 'Approved',
                    createdAt: {
                         $gte: monthlyActivity.periodStart,
                         $lte: monthlyActivity.periodEnd
                    }
               })
                    .populate('serviceItem', 'name')
                    .populate('executive', 'fullName email')

               // Group activities by service item
               const serviceItemMap = new Map()

               // Initialize service items from monthly activity
               monthlyActivity.serviceItems.forEach((serviceItem) => {
                    serviceItemMap.set(serviceItem.item._id.toString(), {
                         name: serviceItem.item.name,
                         monthlyTotal: serviceItem.selectedQuantity,
                         monthlyCompleted: 0,
                         weeklyCompleted: 0,
                         weeklyTarget: 0,
                         weeklyActivities: []
                    })
               })

               // Count monthly completed activities
               allMonthlyActivities.forEach((activity) => {
                    const serviceId = activity.serviceItem._id.toString()
                    if (serviceItemMap.has(serviceId)) {
                         serviceItemMap.get(serviceId).monthlyCompleted++
                    }
               })

               // Count weekly activities and collect details
               weeklyActivities.forEach((activity) => {
                    const serviceId = activity.serviceItem._id.toString()
                    if (serviceItemMap.has(serviceId)) {
                         const serviceData = serviceItemMap.get(serviceId)
                         serviceData.weeklyCompleted++
                         serviceData.weeklyActivities.push({
                              website: activity.website,
                              targetURL: activity.targetURL,
                              backlink: activity.backlink,
                              spamScore: activity.spamScore,
                              traffic: activity.traffic,
                              executive: activity.executive?.fullName || 'Unknown'
                         })
                    }
               })

               // Calculate weekly targets
               serviceItemMap.forEach((service) => {
                    service.weeklyTarget = service.weeklyCompleted || 1
               })

               // Prepare service items array for email and sort by completion (descending)
               const serviceItems = Array.from(serviceItemMap.values())
                    .filter((service) => service.monthlyTotal > 0)
                    .sort((a, b) => b.monthlyCompleted - a.monthlyCompleted)

               // Calculate totals
               const totalWeeklyProgress = {
                    completed: weeklyActivities.length
               }

               const totalMonthlyProgress = {
                    completed: allMonthlyActivities.length,
                    total: monthlyActivity.totalSelectedItems
               }

               const weekNumber = getWeekNumberInMonth(startOfWeek, monthlyActivity.periodStart)

               const clientUser = monthlyActivity.project.userId
               const clientName = clientUser?.fullName || 'Valued Client'

               // Prepare email data
               const reportData = {
                    projectName: monthlyActivity.project.websiteUrl || 'Website URL not available',
                    clientName: clientName,
                    weekNumber: weekNumber,
                    weekPeriod: formatDateRange(constrainedStartOfWeek, constrainedEndOfWeek),
                    monthNumber: monthlyActivity.monthNumber,
                    monthPeriod: formatDateRange(monthlyActivity.periodStart, monthlyActivity.periodEnd),
                    serviceItems: serviceItems,
                    totalWeeklyProgress: totalWeeklyProgress,
                    totalMonthlyProgress: totalMonthlyProgress
               }

               if (!monthlyActivity.project.userId?.email) {
                    return httpError(next, new Error(responseMessage.CLIENT_EMAIL_NOT_FOUND), req, 400)
               }

               // Send email
               const emailSubject = `Weekly Progress Report - Week ${weekNumber}, Month ${monthlyActivity.monthNumber} | ${monthlyActivity.project.websiteUrl || 'Project'}`

               try {
                    const emailResult = await sendWeeklyReport(monthlyActivity.project.userId.email, emailSubject, reportData)

                    if (emailResult.error) {
                         return httpError(next, new Error(responseMessage.EMAIL_SEND_FAILED(emailResult.error.message)), req, 500)
                    }

                    // Send push notification to project owner (only if role is 'user')
                    if (monthlyActivity.project.userId.role === 'user') {
                         await pushNotificationService.sendPushNotification(monthlyActivity.project.userId, {
                              title: '📊 Weekly Report Ready',
                              message: `Week ${weekNumber} progress report for ${monthlyActivity.project.websiteUrl}`,
                              data: {
                                   type: notificationTypes.REPORTS,
                                   entityId: monthlyActivity.project._id.toString()
                              }
                         })
                    }

                    return httpResponse(req, res, 200, responseMessage.WEEKLY_REPORT_SENT, {
                         emailSent: true,
                         recipientEmail: monthlyActivity.project.userId.email,
                         reportSummary: {
                              weekPeriod: reportData.weekPeriod,
                              weeklyActivities: totalWeeklyProgress.completed,
                              monthlyProgress: `${totalMonthlyProgress.completed}/${totalMonthlyProgress.total}`,
                              servicesReported: serviceItems.length
                         }
                    })
               } catch (emailError) {
                    return httpError(next, new Error(responseMessage.EMAIL_SERVICE_ERROR(emailError.message)), req, 500)
               }
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // Get weekly report preview
     getWeeklyReportPreview: async (req, res, next) => {
          try {
               const { monthlyId } = req.params

               if (!mongoose.Types.ObjectId.isValid(monthlyId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Monthly Activity ID')), req, 400)
               }

               if (!req.authenticatedUser) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }

               const { startOfWeek, endOfWeek } = getPreviousWeekBoundaries()

               // Find the monthly activity report
               const monthlyActivity = await MonthlyActivity.findById(monthlyId)
                    .populate({
                         path: 'project',
                         select: 'websiteUrl userId',
                         populate: {
                              path: 'userId',
                              select: 'fullName email'
                         }
                    })
                    .populate('serviceItems.item', 'name')

               if (!monthlyActivity) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Monthly Activity')), req, 404)
               }

               // Check if the previous week overlaps with the monthly period
               if (endOfWeek < monthlyActivity.periodStart || startOfWeek > monthlyActivity.periodEnd) {
                    return httpError(next, new Error(responseMessage.WEEK_NOT_IN_PERIOD), req, 400)
               }

               // Constrain week boundaries to monthly activity period
               const constrainedStartOfWeek = new Date(Math.max(startOfWeek.getTime(), monthlyActivity.periodStart.getTime()))
               const constrainedEndOfWeek = new Date(Math.min(endOfWeek.getTime(), monthlyActivity.periodEnd.getTime()))

               // Get weekly activities
               const weeklyActivities = await Activity.find({
                    monthlyReport: monthlyId,
                    TLApproveStatus: 'Approved',
                    createdAt: {
                         $gte: constrainedStartOfWeek,
                         $lte: constrainedEndOfWeek
                    }
               })
                    .populate('serviceItem', 'name')
                    .populate('executive', 'fullName email')

               // Get monthly activities for progress calculation
               const allMonthlyActivities = await Activity.find({
                    monthlyReport: monthlyId,
                    TLApproveStatus: 'Approved'
               })
                    .populate('serviceItem', 'name')
                    .populate('executive', 'fullName email')

               // Group and calculate data similar to send function
               const serviceItemMap = new Map()

               monthlyActivity.serviceItems.forEach((serviceItem) => {
                    serviceItemMap.set(serviceItem.item._id.toString(), {
                         name: serviceItem.item.name,
                         monthlyTotal: serviceItem.selectedQuantity,
                         monthlyCompleted: 0,
                         weeklyCompleted: 0,
                         weeklyActivities: []
                    })
               })

               allMonthlyActivities.forEach((activity) => {
                    const serviceId = activity.serviceItem._id.toString()
                    if (serviceItemMap.has(serviceId)) {
                         serviceItemMap.get(serviceId).monthlyCompleted++
                    }
               })

               weeklyActivities.forEach((activity) => {
                    const serviceId = activity.serviceItem._id.toString()
                    if (serviceItemMap.has(serviceId)) {
                         const serviceData = serviceItemMap.get(serviceId)
                         serviceData.weeklyCompleted++
                         serviceData.weeklyActivities.push({
                              website: activity.website,
                              targetURL: activity.targetURL,
                              backlink: activity.backlink,
                              spamScore: activity.spamScore,
                              traffic: activity.traffic,
                              executive: activity.executive?.fullName || 'Unknown'
                         })
                    }
               })

               // Sort service items by completion count (descending)
               const serviceItems = Array.from(serviceItemMap.values()).sort((a, b) => b.monthlyCompleted - a.monthlyCompleted)

               const weekNumber = getWeekNumberInMonth(startOfWeek, monthlyActivity.periodStart)

               const clientUser = monthlyActivity.project.userId
               const clientName = clientUser?.fullName || 'Valued Client'

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    weekNumber: weekNumber,
                    weekPeriod: formatDateRange(constrainedStartOfWeek, constrainedEndOfWeek),
                    monthNumber: monthlyActivity.monthNumber,
                    monthPeriod: formatDateRange(monthlyActivity.periodStart, monthlyActivity.periodEnd),
                    serviceItems: serviceItems,
                    totalWeeklyActivities: weeklyActivities.length,
                    totalMonthlyProgress: {
                         completed: allMonthlyActivities.length,
                         total: monthlyActivity.totalSelectedItems
                    },
                    projectName: monthlyActivity.project.websiteUrl || 'Website URL not available',
                    clientName: clientName,
                    clientEmail: monthlyActivity.project.userId?.email
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
