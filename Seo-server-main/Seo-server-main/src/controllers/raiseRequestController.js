import mongoose from 'mongoose'
import { RaiseRequest, RaiseRequestTypes } from '../model/raiseRequestModel.js'
import Project from '../model/projectModel.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import requestStatus from '../constant/requestStatus.js'
import emailTemplates from '../views/raise-request-template.js'
import projectLogService from '../services/projectLogService.js'
import whatsappService from '../services/whatsappService.js'
import quicker from '../util/quicker.js'
import pushNotificationService from '../services/pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'

export default {
     createRaiseRequest: async (req, res, next) => {
          try {
               const { recipient, raiseRequestTypeId, description, deadline } = req.body
               const { projectId } = req.params

               // Check required fields
               if (!projectId || !recipient || !raiseRequestTypeId || !description) {
                    return httpError(next, new Error(responseMessage.MISSING_REQUIRED_FIELDS), req, 400)
               }

               // Validate ObjectIds
               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_PROJECT_ID), req, 400)
               }

               if (!mongoose.Types.ObjectId.isValid(recipient)) {
                    return httpError(next, new Error(responseMessage.INVALID_RECIPIENT_ID), req, 400)
               }

               // Validate request type
               if (!mongoose.Types.ObjectId.isValid(raiseRequestTypeId)) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_TYPE), req, 400)
               }

               // Validate request type exists in database
               const validRequestType = await RaiseRequestTypes.findById(raiseRequestTypeId)
               if (!validRequestType) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_TYPE), req, 400)
               }

               // Validate deadline if provided
               if (deadline) {
                    const deadlineDate = new Date(deadline)
                    if (isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
                         return httpError(next, new Error(responseMessage.INVALID_DEADLINE), req, 400)
                    }
               }

               // Set requester as the logged-in user
               const requester = req.authenticatedUser._id
               if (requester.equals(recipient)) {
                    return httpError(next, new Error(responseMessage.REQUESTER_RECIPIENT_SAME), req, 400)
               }

               const newRequest = new RaiseRequest({
                    projectId,
                    requester,
                    recipient,
                    raiseRequestTypeId,
                    description,
                    deadline: deadline ? new Date(deadline) : undefined
               })

               await newRequest.save()

               // Populate for response
               const result = await RaiseRequest.findById(newRequest._id)
                    .populate('requester', 'fullName email')
                    .populate('recipient', 'fullName email phoneNumber role')
                    .populate('projectId', 'websiteUrl userId')
                    .populate('raiseRequestTypeId', 'name')

               if (!result.raiseRequestTypeId) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_TYPE), req, 400)
               }

               // Get project to check if recipient is project owner
               const project = await Project.findById(projectId)
               const isRecipientProjectOwner = result.recipient._id.toString() === project.userId.toString()

               if (isRecipientProjectOwner) {
                    // Send WhatsApp to project owner (recipient)
                    try {
                         const normalizedPhone = quicker.normalizePhoneNumber(result.recipient?.phoneNumber?.internationalNumber)
                         if (normalizedPhone) {
                              await whatsappService.sendMessage(normalizedPhone, 'NEW_RAISE_REQUEST', {
                                   fullName: result.recipient.fullName,
                                   requesterName: result.requester.fullName,
                                   requestType: result.raiseRequestTypeId.name
                              })
                         }
                         // eslint-disable-next-line no-unused-vars
                    } catch (whatsappError) {
                         // Silent fail for WhatsApp
                    }

                    // Send push notification to recipient (only if role is 'user')
                    if (result.recipient.role === 'user') {
                         await pushNotificationService.sendPushNotification(result.recipient, {
                              title: `New Request from ${result.requester.fullName}`,
                              message: `${result.raiseRequestTypeId.name} - ${description}`,
                              data: {
                                   type: notificationTypes.RAISE_REQUEST,
                                   entityId: projectId.toString()
                              }
                         })
                    }
               }

               // Send email notification (always)
               const { error } = await emailTemplates.newRequest(result.recipient, result.requester, {
                    ...result.toObject(),
                    raiseRequestTypeId: {
                         _id: validRequestType._id,
                         name: validRequestType.name
                    }
               })

               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }
               await projectLogService.logRaiseRequestCreated(result.projectId, requester, validRequestType.name, description)

               return httpResponse(req, res, 201, responseMessage.REQUEST_CREATED, result)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     addReply: async (req, res, next) => {
          try {
               const { requestId } = req.params
               const { message } = req.body
               const userId = req.authenticatedUser._id

               // Check required fields
               if (!requestId || !message) {
                    return httpError(next, new Error(responseMessage.MISSING_REQUIRED_FIELDS), req, 400)
               }

               // Validate ObjectId
               if (!mongoose.Types.ObjectId.isValid(requestId)) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_ID), req, 400)
               }

               // Find the request
               const request = await RaiseRequest.findById(requestId)
                    .populate('requester', 'fullName email phoneNumber role')
                    .populate('recipient', 'fullName email')
                    .populate('projectId', 'websiteUrl userId')
                    .populate('raiseRequestTypeId', 'name')

               if (!request) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }

               // Check if the user is the recipient
               if (!request.recipient._id.equals(userId)) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
               }

               // Check if request is still open
               if (request.status !== requestStatus.REQUEST_STATUS.OPEN) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_OPEN), req, 400)
               }

               // Check if reply already exists
               if (request.reply && request.reply.message) {
                    return httpError(next, new Error(responseMessage.REPLY_ALREADY_EXISTS), req, 400)
               }

               // Add the reply and automatically close the request
               await request.addReply(message)

               // Get updated request with the new reply
               const updatedRequest = await RaiseRequest.findById(requestId)
                    .populate('requester', 'fullName email phoneNumber role')
                    .populate('recipient', 'fullName email')
                    .populate('projectId', 'websiteUrl userId')
                    .populate('raiseRequestTypeId', 'name')

               // requestTypeId Null check
               if (!updatedRequest.raiseRequestTypeId) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_TYPE), req, 400)
               }

               // Get project to check if requester is project owner
               const project = await Project.findById(request.projectId._id)
               const isRequesterProjectOwner = updatedRequest.requester._id.toString() === project.userId.toString()

               if (isRequesterProjectOwner) {
                    // Send WhatsApp to project owner (requester)
                    try {
                         const normalizedPhone = quicker.normalizePhoneNumber(updatedRequest.requester?.phoneNumber?.internationalNumber)
                         if (normalizedPhone) {
                              await whatsappService.sendMessage(normalizedPhone, 'RAISE_REQUEST_REPLY', {
                                   fullName: updatedRequest.requester.fullName,
                                   recipientName: updatedRequest.recipient.fullName,
                                   requestType: updatedRequest.raiseRequestTypeId.name
                              })
                         }
                         // eslint-disable-next-line no-unused-vars
                    } catch (whatsappError) {
                         // Silent fail for WhatsApp
                    }

                    // Send push notification to requester (only if role is 'user')
                    if (updatedRequest.requester.role === 'user') {
                         await pushNotificationService.sendPushNotification(updatedRequest.requester, {
                              title: `Reply: ${updatedRequest.raiseRequestTypeId.name}`,
                              message: `${updatedRequest.recipient.fullName} replied to your request`,
                              data: {
                                   type: notificationTypes.RAISE_REQUEST,
                                   entityId: request.projectId._id.toString()
                              }
                         })
                    }
               }

               // Send email notification to requester about the reply and closure (always)
               const { error } = await emailTemplates.requestRepliedAndClosed(
                    request.requester,
                    request.recipient,
                    {
                         ...updatedRequest.toObject(),
                         raiseRequestTypeId: {
                              _id: updatedRequest.raiseRequestTypeId._id,
                              name: updatedRequest.raiseRequestTypeId.name
                         }
                    },
                    message
               )

               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }
               await projectLogService.logRaiseRequestReply(updatedRequest.projectId, userId, requestId, message)

               return httpResponse(req, res, 200, responseMessage.REPLY_ADDED_REQUEST_CLOSED, updatedRequest)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // // Get a specific request by ID
     // getRequestById: async (req, res, next) => {
     //      try {
     //           const { requestId } = req.params
     //           const userId = req.authenticatedUser._id

     //           // Validate ObjectId
     //           if (!mongoose.Types.ObjectId.isValid(requestId)) {
     //                return httpResponse(req, res, 400, responseMessage.INVALID_REQUEST_ID)
     //           }

     //           // Find the request with populated fields
     //           const request = await RaiseRequest.findById(requestId)
     //                .populate('requester', 'fullName email')
     //                .populate('recipient', 'fullName email')
     //                .populate('projectId', 'websiteUrl')

     //           if (!request) {
     //                return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
     //           }

     //           // Check if the user is either the requester or the recipient
     //           if (!request.requester._id.equals(userId) && !request.recipient._id.equals(userId)) {
     //                return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
     //           }

     //           return httpResponse(req, res, 200, responseMessage.REQUEST_RETRIEVED, request)
     //      } catch (error) {
     //           return httpError(next, error, req)
     //      }
     // },
     getRequestsByProject: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { status } = req.query

               // Validate ObjectId
               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_PROJECT_ID), req, 400)
               }

               // Build query
               const query = { projectId }

               // Filter by status if provided
               if (status === 'closed') {
                    query.status = { $in: [requestStatus.REQUEST_STATUS.CLOSED, requestStatus.REQUEST_STATUS.SELF_CLOSED] }
               } else if (status === 'open') {
                    query.status = requestStatus.REQUEST_STATUS.OPEN
               }

               // Find requests by project ID
               const requests = await RaiseRequest.find(query)
                    .populate('requester', 'fullName email')
                    .populate('recipient', 'fullName email')
                    .populate('projectId', 'websiteUrl')
                    .populate('raiseRequestTypeId', 'name')

               if (!requests || requests.length === 0) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.REQUESTS_RETRIEVED, requests)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     getRequestsByUser: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const { status } = req.query

               // Build query
               const query = { $or: [{ requester: userId }, { recipient: userId }] }

               // Filter by status if provided
               if (status === 'closed') {
                    query.status = { $in: [requestStatus.REQUEST_STATUS.CLOSED, requestStatus.REQUEST_STATUS.SELF_CLOSED] }
               } else if (status === 'open') {
                    query.status = requestStatus.REQUEST_STATUS.OPEN
               }

               // Find requests by user ID
               const requests = await RaiseRequest.find(query)
                    .populate('requester', 'fullName email')
                    .populate('recipient', 'fullName email')
                    .populate('projectId', 'websiteUrl')
                    .populate('raiseRequestTypeId', 'name')

               if (!requests || requests.length === 0) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.REQUESTS_RETRIEVED, requests)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     selfCloseRequest: async (req, res, next) => {
          try {
               const { requestId } = req.params
               const userId = req.authenticatedUser._id
               const { reason } = req.body
               // Check required fields
               if (!requestId || !reason) {
                    return httpError(next, new Error(responseMessage.MISSING_REQUIRED_FIELDS), req, 400)
               }
               // Validate ObjectId
               if (!mongoose.Types.ObjectId.isValid(requestId)) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_ID), req, 400)
               }
               // Find the request
               const request = await RaiseRequest.findById(requestId)
                    .populate('requester', 'fullName email phoneNumber')
                    .populate('recipient', 'fullName email phoneNumber role')
                    .populate('projectId', 'websiteUrl userId')
                    .populate('raiseRequestTypeId', 'name')

               if (!request) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }
               // Check if the user is the requester
               if (!request.requester._id.equals(userId)) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
               }
               // Check if request is still open
               if (request.status !== requestStatus.REQUEST_STATUS.OPEN) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_OPEN), req, 400)
               }
               // Self close the request
               request.status = requestStatus.REQUEST_STATUS.SELF_CLOSED
               await request.save()
               // Get updated request
               const updatedRequest = await RaiseRequest.findById(requestId)
                    .populate('requester', 'fullName email phoneNumber')
                    .populate('recipient', 'fullName email phoneNumber role')
                    .populate('projectId', 'websiteUrl userId')
                    .populate('raiseRequestTypeId', 'name')

               // Get project to check if recipient is project owner
               const project = await Project.findById(request.projectId._id)
               const isRecipientProjectOwner = updatedRequest.recipient._id.toString() === project.userId.toString()

               if (isRecipientProjectOwner) {
                    // Send push notification to recipient about self-closure (only if role is 'user')
                    if (updatedRequest.recipient.role === 'user') {
                         await pushNotificationService.sendPushNotification(updatedRequest.recipient, {
                              title: `Request Closed by ${updatedRequest.requester.fullName}`,
                              message: `${updatedRequest.raiseRequestTypeId.name} has been self-closed`,
                              data: {
                                   type: notificationTypes.RAISE_REQUEST,
                                   entityId: request.projectId._id.toString()
                              }
                         })
                    }
               }

               await projectLogService.logRaiseRequestSelfClosed(updatedRequest.projectId, userId, requestId, reason)
               return httpResponse(req, res, 200, responseMessage.REQUEST_SELF_CLOSED, updatedRequest)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     // Get All Request
     getAllRaiseRequestTypes: async (req, res, next) => {
          try {
               const raiseRequestTypes = await RaiseRequestTypes.find({})

               if (!raiseRequestTypes || raiseRequestTypes.length === 0) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Request Type')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { raiseRequestTypes })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     createRaiseRequestTypes: async (req, res, next) => {
          try {
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Request Type')), req, 400)
               }

               const existingRaiseRequestTypes = await RaiseRequestTypes.findOne({ name: name.trim() })

               if (existingRaiseRequestTypes) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS(name)), req, 409)
               }

               const newRaiseRequestType = new RaiseRequestTypes({
                    name: name.trim()
               })

               await newRaiseRequestType.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, { newRaiseRequestType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },
     updateRaiseRequestTypes: async (req, res, next) => {
          try {
               const { id } = req.params
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Request Type')), req, 400)
               }

               // Check if request type exists
               const raiseRequestType = await RaiseRequestTypes.findById(id)

               if (!raiseRequestType) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Request Type')), req, 404)
               }

               // Check if the new req name already exists
               const existingRaiseRequestType = await RaiseRequestTypes.findOne({
                    name: name.trim(),
                    _id: { $ne: id }
               })

               if (existingRaiseRequestType) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS(name)), req, 409)
               }

               // Update the raise req type
               raiseRequestType.name = name.trim()
               await raiseRequestType.save()

               return httpResponse(req, res, 200, responseMessage.UPDATE_SUCCESS, { raiseRequestType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
