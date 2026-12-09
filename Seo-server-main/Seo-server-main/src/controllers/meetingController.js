import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import mongoose from 'mongoose'
import Project from '../model/projectModel.js'
import User from '../model/userModel.js'
import { Meeting, MeetingType } from '../model/meetingModel.js'
import projectLogService from '../services/projectLogService.js'
import { sendMeetingEmail, sendMeetingReascheduleEmail, sendMeetingCancelEmail, sendMeetingDoneEmail } from '../views/meeting-invite-template.js'
import whatsappService from '../services/whatsappService.js'
import quicker from '../util/quicker.js'
import pushNotificationService from '../services/pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'

async function checkUserProjectAssociation(userId, projectId) {
     try {
          const project = await Project.findById(projectId)

          if (!project) {
               return false
          }

          const userIdStr = userId?.toString()

          if (
               (project.manager?.user && project.manager.user.toString() === userIdStr) ||
               (project.teamLead?.user && project.teamLead.user.toString() === userIdStr) ||
               (project.executive?.user && project.executive.user.toString() === userIdStr) ||
               (project.userId && project.userId.toString() === userIdStr)
          ) {
               return true
          }

          return false
     } catch {
          return false
     }
}

export default {
     createMeeting: async (req, res, next) => {
          try {
               const { projectId, toMeet, scheduledAt, meetingURL, meetingTypeId } = req.body

               // Validate required fields
               if (!projectId || (typeof projectId === 'string' && projectId.trim() === '')) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('projectId')), res, 400)
               }

               // Check if toMeet exists and is not empty
               if (!toMeet || (Array.isArray(toMeet) && toMeet.length === 0)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('toMeet')), res, 400)
               }

               if (!scheduledAt || (typeof scheduledAt === 'string' && scheduledAt.trim() === '')) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('scheduledAt')), res, 400)
               }

               if (!meetingURL || (typeof meetingURL === 'string' && meetingURL.trim() === '')) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('meetingURL')), res, 400)
               }

               if (!mongoose.Types.ObjectId.isValid(meetingTypeId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting Type')), res, 400)
               }

               const meetingType = await MeetingType.findById(meetingTypeId)
               if (!meetingType) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting Type')), res, 404)
               }

               const creator = req.authenticatedUser._id
               const iscreatorAssociated = await checkUserProjectAssociation(creator, projectId)
               if (!iscreatorAssociated) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), res, 400)
               }

               const toMeetArr = Array.isArray(toMeet) ? toMeet : [toMeet]

               for (const userId of toMeetArr) {
                    if (!mongoose.Types.ObjectId.isValid(userId)) {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('User ID')), res, 400)
                    }
               }

               const project = await Project.findById(projectId)

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               for (const userId of toMeetArr) {
                    const user = await User.findById(userId)
                    if (!user) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND('User')))
                    }

                    const isAssociated = await checkUserProjectAssociation(userId, projectId)

                    if (!isAssociated) {
                         return httpError(next, new Error(responseMessage.NOT_ASSOCIATED), req, 403)
                    }
               }

               const meetingDate = new Date(scheduledAt)
               if (meetingDate <= new Date()) {
                    return httpError(next, new Error(responseMessage.MEETING_TIME_INVALID), req, 400)
               }

               const meeting = await Meeting.create({
                    projectId,
                    creator,
                    toMeet: toMeetArr,
                    meetingURL,
                    status: 'SCHEDULED',
                    meetingScheduled: meetingDate,
                    meetingTypeId: meetingTypeId
               })

               if (!meeting) {
                    return httpError(next, new Error(responseMessage.SOMETHING_WENT_WRONG), req, 500)
               }

               const creatorName = req.authenticatedUser?.fullName
               const projectWebsiteUrl = project.websiteUrl
               const formattedMeetingDate = quicker.formatMeetingDate(meetingDate)

               const notificationResults = []

               for (const userId of toMeetArr) {
                    try {
                         const user = await User.findById(userId).select('fullName email phoneNumber role')
                         const emailTo = user?.email
                         const receiverName = user?.fullName

                         // Check if this user is the project owner
                         const isProjectOwner = userId.toString() === project.userId.toString()

                         if (isProjectOwner) {
                              // Send WhatsApp to project owner
                              try {
                                   const normalizedPhone = quicker.normalizePhoneNumber(user?.phoneNumber?.internationalNumber)
                                   if (normalizedPhone) {
                                        await whatsappService.sendMessage(normalizedPhone, 'MEETING_INVITATION', {
                                             fullName: receiverName,
                                             websiteUrl: projectWebsiteUrl,
                                             meetingDate: formattedMeetingDate,
                                             creatorName: creatorName
                                        })
                                   }
                                   // eslint-disable-next-line no-unused-vars
                              } catch (whatsappError) {
                                   // Silent fail for WhatsApp
                              }

                              // Send push notification to project owner (only if role is 'user')
                              if (user.role === 'user') {
                                   await pushNotificationService.sendPushNotification(user, {
                                        title: 'Meeting Scheduled',
                                        message: `${meetingType.name} on ${formattedMeetingDate} by ${creatorName}`,
                                        data: {
                                             type: notificationTypes.MEETING_DETAIL,
                                             entityId: meeting._id.toString(),
                                             projectId: project._id.toString()
                                        }
                                   })
                              }
                         }

                         // Send Email (always for project owner + others)
                         const { data, error } = await sendMeetingEmail(
                              emailTo,
                              projectWebsiteUrl,
                              meetingDate,
                              creatorName,
                              receiverName,
                              meetingURL
                         )

                         if (error) {
                              notificationResults.push({
                                   userId,
                                   status: 'failed',
                                   reason: error.message
                              })
                         } else {
                              notificationResults.push({
                                   userId,
                                   status: 'success',
                                   emailId: data?.id
                              })
                         }
                    } catch (emailError) {
                         notificationResults.push({
                              userId,
                              status: 'failed',
                              reason: emailError.message
                         })
                    }
               }

               await projectLogService.logMeetingCreated(meeting)

               return httpResponse(req, res, 201, responseMessage.MEETING_CREATED, {
                    meeting,
                    notification: notificationResults
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     rescheduleMeeting: async (req, res, next) => {
          try {
               const { rescheduletAt, meetingURL } = req.body
               const { meetingId } = req.params
               const creator = req.authenticatedUser._id
               let notificationResults = []

               if (!mongoose.Types.ObjectId.isValid(meetingId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting ID')), req, 400)
               }

               const newMeetingAt = new Date(rescheduletAt)
               if (isNaN(newMeetingAt.getTime())) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting date')), req, 400)
               }

               if (newMeetingAt <= new Date()) {
                    return httpError(next, new Error(responseMessage.MEETING_TIME_INVALID), req, 400)
               }

               const meeting = await Meeting.findById(meetingId)
               if (!meeting) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting')), req, 404)
               }

               if (meeting.creator.toString() !== creator.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               if (meeting.status === 'DONE' || meeting.status === 'CANCELLED') {
                    return httpError(next, new Error(responseMessage.INVALID_OPERATION), req, 400)
               }

               const updateData = {
                    meetingScheduled: newMeetingAt,
                    status: 'RESCHEDULED'
               }

               if (meetingURL !== undefined) {
                    if (meetingURL === null || meetingURL.trim() === '') {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting URL')), req, 400)
                    }
                    updateData.meetingURL = meetingURL
               }

               const updatedMeeting = await Meeting.findByIdAndUpdate(
                    meetingId,
                    {
                         $set: updateData
                    },
                    { new: true }
               )
                    .populate('creator', 'fullName')
                    .populate('projectId', 'websiteUrl')
                    .populate('toMeet', 'fullName')
                    .populate('meetingTypeId', 'name')

               if (!updatedMeeting) {
                    return httpError(next, new Error(responseMessage.SOMETHING_WENT_WRONG), req, 500)
               }

               const creatorName = req.authenticatedUser?.fullName

               const project = await Project.findById(meeting.projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               const projectWebsiteUrl = project.websiteUrl
               const formattedMeetingDate = quicker.formatMeetingDate(newMeetingAt)

               const members = meeting.toMeet
               for (const memberId of members) {
                    try {
                         const member = await User.findById(memberId).select('fullName email phoneNumber role')

                         if (!member) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: 'User not found'
                              })
                              continue
                         }

                         const emailTo = member?.email
                         const receiverName = member?.fullName

                         // Check if this user is the project owner
                         const isProjectOwner = memberId.toString() === project.userId.toString()

                         if (isProjectOwner) {
                              // Send WhatsApp to project owner
                              try {
                                   const normalizedPhone = quicker.normalizePhoneNumber(member?.phoneNumber?.internationalNumber)
                                   if (normalizedPhone) {
                                        await whatsappService.sendMessage(normalizedPhone, 'MEETING_RESCHEDULE', {
                                             fullName: receiverName,
                                             websiteUrl: projectWebsiteUrl,
                                             newMeetingDate: formattedMeetingDate,
                                             creatorName: creatorName
                                        })
                                   }
                                   // eslint-disable-next-line no-unused-vars
                              } catch (whatsappError) {
                                   // Silent fail for WhatsApp
                              }

                              // Send push notification to project owner (only if role is 'user')
                              if (member.role === 'user') {
                                   await pushNotificationService.sendPushNotification(member, {
                                        title: 'Meeting Rescheduled',
                                        message: `New time: ${formattedMeetingDate} by ${creatorName}`,
                                        data: {
                                             type: notificationTypes.MEETING_DETAIL,
                                             entityId: meeting._id.toString(),
                                             projectId: meeting.projectId.toString()
                                        }
                                   })
                              }
                         }

                         // Send Email (always)
                         const { data, error } = await sendMeetingReascheduleEmail(
                              emailTo,
                              creatorName,
                              projectWebsiteUrl,
                              meetingURL || updatedMeeting.meetingURL,
                              newMeetingAt,
                              receiverName
                         )

                         if (error) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: error.message
                              })
                         } else {
                              notificationResults.push({
                                   memberId,
                                   status: 'success',
                                   emailId: data?.id
                              })
                         }
                    } catch (emailError) {
                         notificationResults.push({
                              memberId,
                              status: 'failed',
                              reason: emailError.message
                         })
                    }
               }

               await projectLogService.logMeetingReschedule(meeting)

               // Include notification results in the response
               return httpResponse(req, res, 200, responseMessage.MEETING_RESCHEDULED, {
                    meeting: updatedMeeting,
                    notifications: notificationResults
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     cancelMeeting: async (req, res, next) => {
          try {
               const { meetingId } = req.params
               const creator = req.authenticatedUser._id
               let notificationResults = []

               if (!mongoose.Types.ObjectId.isValid(meetingId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting ID')), req, 400)
               }

               const meeting = await Meeting.findById(meetingId)

               if (!meeting) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting')), req, 404)
               }

               if (meeting.creator.toString() !== creator.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               if (meeting.status === 'DONE') {
                    return httpError(next, new Error(responseMessage.INVALID_OPERATION('Cannot cancel a completed meeting')), req, 400)
               }

               const canceledMeeting = await Meeting.findByIdAndUpdate(
                    meetingId,
                    {
                         $set: {
                              status: 'CANCELLED'
                         }
                    },
                    { new: true }
               )
                    .populate('creator', 'fullName')
                    .populate('projectId', 'websiteUrl')
                    .populate('toMeet', 'fullName')
                    .populate('meetingTypeId', 'name')

               if (!canceledMeeting) {
                    return httpError(next, new Error(responseMessage.SOMETHING_WENT_WRONG), req, 500)
               }

               const creatorName = req.authenticatedUser?.fullName

               const project = await Project.findById(meeting.projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               const projectWebsiteUrl = project.websiteUrl
               const meetingAt = meeting.meetingScheduled
               const formattedMeetingDate = quicker.formatMeetingDate(meetingAt)

               const members = meeting.toMeet
               for (const memberId of members) {
                    try {
                         const member = await User.findById(memberId).select('fullName email phoneNumber role')

                         if (!member) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: 'User not found'
                              })
                              continue
                         }

                         const emailTo = member?.email
                         const receiverName = member?.fullName

                         // Check if this user is the project owner
                         const isProjectOwner = memberId.toString() === project.userId.toString()

                         if (isProjectOwner) {
                              // Send WhatsApp to project owner
                              try {
                                   const normalizedPhone = quicker.normalizePhoneNumber(member?.phoneNumber?.internationalNumber)
                                   if (normalizedPhone) {
                                        await whatsappService.sendMessage(normalizedPhone, 'MEETING_CANCELLED', {
                                             fullName: receiverName,
                                             websiteUrl: projectWebsiteUrl,
                                             meetingDate: formattedMeetingDate,
                                             creatorName: creatorName
                                        })
                                   }
                                   // eslint-disable-next-line no-unused-vars
                              } catch (whatsappError) {
                                   // Silent fail for WhatsApp
                              }

                              // Send push notification to project owner (only if role is 'user')
                              if (member.role === 'user') {
                                   await pushNotificationService.sendPushNotification(member, {
                                        title: 'Meeting Cancelled',
                                        message: `${canceledMeeting.meetingTypeId.name} cancelled by ${creatorName}`,
                                        data: {
                                             type: notificationTypes.MEETINGS,
                                             entityId: meeting.projectId.toString()
                                        }
                                   })
                              }
                         }

                         // Send Email (always)
                         const { data, error } = await sendMeetingCancelEmail(emailTo, creatorName, projectWebsiteUrl, receiverName, meetingAt)

                         if (error) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: error.message
                              })
                         } else {
                              notificationResults.push({
                                   memberId,
                                   status: 'success',
                                   emailId: data?.id
                              })
                         }
                    } catch (emailError) {
                         notificationResults.push({
                              memberId,
                              status: 'failed',
                              reason: emailError.message
                         })
                    }
               }

               await projectLogService.logMeetingCancel(meeting)

               return httpResponse(req, res, 200, responseMessage.MEETING_CANCELLED || responseMessage.SUCCESS, {
                    meeting: canceledMeeting,
                    notifications: notificationResults
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     meetingDone: async (req, res, next) => {
          try {
               const { meetingId } = req.params
               const creator = req.authenticatedUser._id
               let notificationResults = []

               if (!mongoose.Types.ObjectId.isValid(meetingId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting ID')), req, 400)
               }

               const meeting = await Meeting.findById(meetingId)

               if (!meeting) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting')), req, 404)
               }

               if (meeting.creator.toString() !== creator.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               if (meeting.status === 'CANCELLED') {
                    return httpError(next, new Error(responseMessage.INVALID_OPERATION('Cannot mark a cancelled meeting as done')), req, 400)
               }

               const doneMeeting = await Meeting.findByIdAndUpdate(
                    meetingId,
                    {
                         $set: {
                              status: 'DONE'
                         }
                    },
                    { new: true }
               )
                    .populate('creator', 'fullName')
                    .populate('projectId', 'websiteUrl')
                    .populate('toMeet', 'fullName')
                    .populate('meetingTypeId', 'name')

               if (!doneMeeting) {
                    return httpError(next, new Error(responseMessage.SOMETHING_WENT_WRONG), req, 500)
               }

               const creatorName = req.authenticatedUser?.fullName

               const project = await Project.findById(meeting.projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               const projectWebsiteUrl = project.websiteUrl

               const members = meeting.toMeet
               for (const memberId of members) {
                    try {
                         const member = await User.findById(memberId).select('fullName email phoneNumber role')

                         if (!member) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: 'User not found'
                              })
                              continue
                         }

                         const emailTo = member?.email
                         const receiverName = member?.fullName

                         // Check if this user is the project owner
                         const isProjectOwner = memberId.toString() === project.userId.toString()

                         if (isProjectOwner) {
                              // Send WhatsApp to project owner
                              try {
                                   const normalizedPhone = quicker.normalizePhoneNumber(member?.phoneNumber?.internationalNumber)
                                   if (normalizedPhone) {
                                        await whatsappService.sendMessage(normalizedPhone, 'MEETING_COMPLETED', {
                                             fullName: receiverName,
                                             websiteUrl: projectWebsiteUrl,
                                             creatorName: creatorName
                                        })
                                   }
                                   // eslint-disable-next-line no-unused-vars
                              } catch (whatsappError) {
                                   // Silent fail for WhatsApp
                              }

                              // Send push notification to project owner (only if role is 'user')
                              if (member.role === 'user') {
                                   await pushNotificationService.sendPushNotification(member, {
                                        title: 'Meeting Completed',
                                        message: `${doneMeeting.meetingTypeId.name} marked as done by ${creatorName}`,
                                        data: {
                                             type: notificationTypes.MEETING_DETAIL,
                                             entityId: meeting._id.toString(),
                                             projectId: meeting.projectId.toString()
                                        }
                                   })
                              }
                         }

                         // Send Email (always)
                         const { data, error } = await sendMeetingDoneEmail(emailTo, projectWebsiteUrl, creatorName, receiverName)

                         if (error) {
                              notificationResults.push({
                                   memberId,
                                   status: 'failed',
                                   reason: error.message
                              })
                         } else {
                              notificationResults.push({
                                   memberId,
                                   status: 'success',
                                   emailId: data?.id
                              })
                         }
                    } catch (emailError) {
                         notificationResults.push({
                              memberId,
                              status: 'failed',
                              reason: emailError.message
                         })
                    }
               }

               await projectLogService.logMeetingDone(meeting)

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    meeting: doneMeeting,
                    notifications: notificationResults
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     getAllMeetingType: async (req, res, next) => {
          try {
               const meetingTypes = await MeetingType.find({})

               if (!meetingTypes) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting Type')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { meetingTypes })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     createMeetingType: async (req, res, next) => {
          try {
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting Type')), req, 400)
               }

               const existingMeetingTypes = await MeetingType.findOne({ name: name.trim() })

               if (existingMeetingTypes) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS(name)), req, 404)
               }

               const newMeetingType = new MeetingType({
                    name: name.trim()
               })

               await newMeetingType.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, { newMeetingType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },
     updateMeetingType: async (req, res, next) => {
          try {
               const { id } = req.params
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Meeting Type')), req, 400)
               }

               const existingMeetingType = await MeetingType.findById(id)

               if (!existingMeetingType) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meeting Type')), req, 404)
               }

               existingMeetingType.name = name.trim()
               await existingMeetingType.save()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { existingMeetingType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },
     getMeetingByProjectId: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { status } = req.query

               // Build query
               const query = { projectId }

               // Filter by status if provided
               const validStatuses = ['SCHEDULED', 'RESCHEDULED', 'DONE', 'CANCELLED']
               if (status && validStatuses.includes(status.toUpperCase())) {
                    query.status = status.toUpperCase()
               }

               const meetings = await Meeting.find(query)
                    .populate('creator', 'fullName')
                    .populate('projectId', 'websiteUrl')
                    .populate('toMeet', 'fullName')
                    .populate('meetingTypeId', 'name')

               if (!meetings || meetings.length === 0) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Meetings')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { meetings })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     getMeetingsByParticipants: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id

               if (!mongoose.Types.ObjectId.isValid(userId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('User ID')), req, 400)
               }

               // Extract pagination parameters from query
               const page = parseInt(req.query.page) || 1
               const limit = parseInt(req.query.limit) || 10
               const skip = (page - 1) * limit

               // Extract status filter from query
               const status = req.query.status

               // Build the base query
               let query = {
                    $or: [{ creator: userId }, { toMeet: { $in: userId } }]
               }

               // Add status filter if provided
               const validStatuses = ['SCHEDULED', 'RESCHEDULED', 'DONE', 'CANCELLED']
               if (status && validStatuses.includes(status.toUpperCase())) {
                    query.status = status.toUpperCase()
               }

               // Validate pagination parameters
               if (page < 1) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Page number must be greater than 0')), req, 400)
               }

               if (limit < 1 || limit > 100) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Limit must be between 1 and 100')), req, 400)
               }

               // Get total count for pagination metadata
               const totalMeetings = await Meeting.countDocuments(query)

               // Fetch meetings with pagination
               const meetings = await Meeting.find(query)
                    .populate('creator', 'fullName')
                    .populate('projectId', 'websiteUrl name')
                    .populate('toMeet', 'fullName')
                    .populate('meetingTypeId', 'name')
                    .sort({ meetingScheduled: -1 }) // Sort by meeting date, newest first
                    .skip(skip)
                    .limit(limit)

               // Calculate pagination metadata
               const totalPages = Math.ceil(totalMeetings / limit)

               const paginationInfo = {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalMeetings,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
               }

               // Return response with meetings and pagination data
               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    meetings,
                    paginationInfo,
                    filters: {
                         status: status || null
                    }
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
