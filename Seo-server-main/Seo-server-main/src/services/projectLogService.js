import ProjectLog from '../model/projectLogModel.js'
import { projectLogTypes } from '../constant/projectLogType.js'
// import MeetingLog from '../model/meetingLogModel.js'

export default {
     async logProjectCreated(projectId, userId) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.project_created,
               details: {},
               message: 'Project created',
               createdBy: userId
          })
     },

     async logPaymentDone(projectId, userId, amount) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.payment_done,
               details: { amount },
               message: `Payment done`,
               createdBy: userId
          })
     },

     async logKickoffInviteSent(projectId, userId, clientId, scheduledDate) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.kickoff_invite_sent,
               details: { clientId, scheduledDate },
               message: `Kickoff invite sent to client for ${new Date(scheduledDate).toLocaleDateString()}`,
               createdBy: userId
          })
     },

     async logKickoffHappened(projectId, userId, managerId) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.kickoff_happened,
               details: { managerId },
               message: 'Project kickoff completed',
               createdBy: userId
          })
     },

     async logManagerAssigned(projectId, adminId, managerId, managerName) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.manager_assigned,
               details: { managerId },
               message: `Manager (${managerName}) is assigned to project`,
               createdBy: adminId
          })
     },
     async logTeamLeadAssigned(projectId, managerId, teamLeadId, teamLeadName) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.team_lead_assigned,
               details: { teamLeadId },
               message: `Team Lead (${teamLeadName}) is assigned to project`,
               createdBy: managerId
          })
     },

     async logExecutiveAssigned(projectId, teamLeadId, executiveId, executiveName) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.executive_assigned,
               details: { executiveId },
               message: `Executive (${executiveName}) is assigned to project`,
               createdBy: teamLeadId
          })
     },

     async logDailyReportApproved(projectId, userId, reportId) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.daily_report_approved,
               details: { reportId },
               message: 'Daily report approved',
               createdBy: userId
          })
     },

     async logRequestRaised(projectId, userId, requestType, requestDetails) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.request_raised,
               details: { requestType, ...requestDetails },
               message: `New ${requestType} request raised`,
               createdBy: userId
          })
     },

     async logMentioned(projectId, userId, mentionedUserId, message) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.mentioned,
               details: { mentionedUserId, message },
               message: message,
               createdBy: userId
          })
     },

     async logMonthlyReportSent(projectId, userId, reportId) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.monthly_report_sent,
               details: { reportId },
               message: 'Monthly report sent',
               createdBy: userId
          })
     },

     async logRatingGiven(projectId, userId, ratedUserId, rating, role) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.rating_given,
               details: { ratedUserId, rating, role },
               message: `Rating of ${rating} given to ${role}`,
               createdBy: userId
          })
     },

     async logProjectHold(projectId, userId, reason) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.project_hold,
               details: { reason },
               message: `Project put on hold: ${reason}`,
               createdBy: userId
          })
     },

     async logPaymentFailed(projectId, userId, amount, failureCount) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.payment_failed,
               details: { amount, failureCount },
               message: `Payment failed (Attempt ${failureCount})`,
               createdBy: userId
          })
     },

     async logSubscriptionCancelled(projectId, userId, reason) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.subscription_cancelled,
               details: { reason },
               message: `Subscription cancelled: ${reason === 'PAYMENT_ISSUE' ? 'Due to payment issues' : 'By user request'}`,
               createdBy: userId
          })
     },
     async logRaiseRequestCreated(projectId, userId, requestType, description) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.raise_request_created,
               details: { requestType, description },
               message: `Raise request created: ${requestType}`,
               createdBy: userId
          })
     },
     async logRaiseRequestReply(projectId, userId, requestId, message) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.raise_request_closed,
               details: { requestId, message },
               message: `Reply to raise request: ${message}`,
               createdBy: userId
          })
     },
     async logRaiseRequestSelfClosed(projectId, userId, requestId, reason) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.raise_request_self_closed,
               details: { requestId, reason },
               message: `Raise request self-closed: ${reason}`,
               createdBy: userId
          })
     },

     async getProjectLogs(projectId, page = 1, limit = 10) {
          const skip = (page - 1) * limit
          const logs = await ProjectLog.find({ projectId })
               .sort({ createdAt: -1 })
               .skip(skip)
               .limit(limit)
               .populate('createdBy', 'fullName email role')
               .lean()

          // Format logs for frontend display
          const formattedLogs = logs.map((log) => ({
               ...log,
               formattedDate: new Date(log.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
               }),
               formattedMessage: `[${new Date(log.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
               })}] ${log.message} by ${log.createdBy.fullName}`
          }))

          const total = await ProjectLog.countDocuments({ projectId })

          return {
               logs: formattedLogs,
               pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                    itemsPerPage: limit
               }
          }
     },

     async logMeetingCreated(meeting) {
          const detailsObject = {
               participants: meeting.toMeet,
               meetingId: meeting._id
          }

          return await ProjectLog.create({
               projectId: meeting.projectId,
               type: projectLogTypes.meeting_created,
               details: detailsObject,
               message: meeting.meetingTypeId,
               createdBy: meeting.creator
          })
     },

     async logMeetingReschedule(meeting) {
          const detailsObject = {
               participants: meeting.toMeet,
               meetingId: meeting._id
          }

          return await ProjectLog.create({
               projectId: meeting.projectId,
               type: projectLogTypes.meeting_rescheduled,
               details: detailsObject,
               message: meeting.meetingTypeId,
               createdBy: meeting.creator
          })
     },

     async logMeetingCancel(meeting) {
          const detailsObject = {
               participants: meeting.toMeet,
               meetingId: meeting._id
          }

          return await ProjectLog.create({
               projectId: meeting.projectId,
               type: projectLogTypes.meeting_cancelled,
               details: detailsObject,
               message: meeting.meetingTypeId,
               createdBy: meeting.creator
          })
     },

     async logMeetingDone(meeting) {
          const detailsObject = {
               participants: meeting.toMeet,
               meetingId: meeting._id
          }

          return await ProjectLog.create({
               projectId: meeting.projectId,
               type: projectLogTypes.meeting_done,
               details: detailsObject,
               message: meeting.meetingTypeId,
               createdBy: meeting.creator
          })
     },

     async logPaymentMethodUpdated(projectId, userId, oldMethod, newMethod) {
          return await ProjectLog.create({
               projectId,
               type: projectLogTypes.payment_method_updated,
               details: { oldMethod, newMethod },
               message: `Payment method updated from ${oldMethod} to ${newMethod}`,
               createdBy: userId
          })
     }
}
