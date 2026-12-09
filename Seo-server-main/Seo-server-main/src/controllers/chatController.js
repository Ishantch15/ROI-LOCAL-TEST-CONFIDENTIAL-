import ChatMessage from '../model/chatMessageModel.js'
import Project from '../model/projectModel.js'
import pubNubService from '../services/pubNubService.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'

/**
 * GET /api/v1/chat/token
 * Returns a short-lived PubNub PAM token scoped to the user's project channels.
 * Works for both clients (their own projects) and team-leads (all assigned projects).
 */
export const getPubNubToken = async (req, res, next) => {
     try {
          const user = req.authenticatedUser
          const userId = user._id
          const role = user.role

          let projects = []

          if (role === 'admin') {
               // Admins get tokens for all active projects
               projects = await Project.find({}).select('_id websiteUrl').lean()
          } else if (role === 'team-lead' || role === 'manager' || role === 'executive') {
               // Staff: projects where they are the assigned team-lead / manager / executive
               projects = await Project.find({
                    $or: [
                         { 'teamLead.user': userId, 'teamLead.status': 'active' },
                         { 'manager.user': userId, 'manager.status': 'active' },
                         { 'executive.user': userId, 'executive.status': 'active' }
                    ]
               })
                    .select('_id websiteUrl')
                    .lean()
          } else {
               // Client: their own projects
               projects = await Project.find({ userId }).select('_id websiteUrl').lean()
          }

          const projectIds = projects.map((p) => String(p._id))

          if (projectIds.length === 0) {
               // PubNub grantToken rejects an empty channels map — return gracefully
               return httpResponse(req, res, 200, responseMessage.CHAT_TOKEN_GENERATED, {
                    token: null,
                    userId: String(userId),
                    channels: [],
                    channelDetails: []
               })
          }

          const token = await pubNubService.generateToken(String(userId), projectIds, 60)
          const channelDetails = projects.map((project) => {
               const projectId = String(project._id)

               return {
                    projectId,
                    channel: pubNubService.getProjectChannel(projectId),
                    websiteUrl: project.websiteUrl || null
               }
          })

          return httpResponse(req, res, 200, responseMessage.CHAT_TOKEN_GENERATED, {
               token,
               userId: String(userId),
               channels: channelDetails.map((item) => item.channel),
               channelDetails
          })
     } catch (error) {
          httpError(next, error, req, 500)
     }
}

/**
 * GET /api/v1/chat/:projectId/messages
 * Fetch paginated message history for a project from MongoDB.
 * Query params: page (default 1), limit (default 30), before (ISO date for cursor pagination)
 */
export const getMessageHistory = async (req, res, next) => {
     try {
          const { projectId } = req.params
          const page = Math.max(1, parseInt(req.query.page) || 1)
          const limit = Math.min(100, parseInt(req.query.limit) || 30)
          const before = req.query.before ? new Date(req.query.before) : null

          const filter = {
               projectId,
               isDeleted: false
          }

          if (before) {
               filter.createdAt = { $lt: before }
          }

          const [messages, total] = await Promise.all([
               ChatMessage.find(filter)
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .populate('senderId', 'fullName email role')
                    .lean(),
               ChatMessage.countDocuments(filter)
          ])

          return httpResponse(req, res, 200, responseMessage.CHAT_MESSAGES_RETRIEVED, {
               messages: messages.reverse(), // Return oldest-first for rendering
               pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                    hasMore: page * limit < total
               }
          })
     } catch (error) {
          httpError(next, error, req, 500)
     }
}

/**
 * POST /api/v1/chat/:projectId/messages
 * Persist a message to MongoDB after it has been published via PubNub.
 * The client publishes via PubNub SDK directly, then calls this to persist.
 * Body: { content, messageType, fileUrl, fileName, pubnubTimetoken }
 */
export const saveMessage = async (req, res, next) => {
     try {
          const { projectId } = req.params
          const { content, messageType = 'text', fileUrl, fileName, pubnubTimetoken } = req.body
          const user = req.authenticatedUser

          if (messageType === 'text' && !content?.trim()) {
               return httpError(next, new Error(responseMessage.CHAT_CONTENT_REQUIRED), req, 400)
          }

          if ((messageType === 'file' || messageType === 'image') && !fileUrl) {
               return httpError(next, new Error(responseMessage.CHAT_FILE_URL_REQUIRED), req, 400)
          }

          const message = await ChatMessage.create({
               projectId,
               senderId: user._id,
               senderRole: user.role,
               content: content?.trim() || null,
               messageType,
               fileUrl: fileUrl || null,
               fileName: fileName || null,
               pubnubTimetoken: pubnubTimetoken || null,
               readBy: [{ userId: user._id, readAt: new Date() }] // Sender has read their own message
          })

          const populated = await message.populate('senderId', 'fullName email role')

          return httpResponse(req, res, 201, responseMessage.CHAT_MESSAGE_SAVED, populated)
     } catch (error) {
          httpError(next, error, req, 500)
     }
}

/**
 * PATCH /api/v1/chat/:projectId/messages/read
 * Mark all unread messages in a project channel as read for the current user.
 */
export const markAsRead = async (req, res, next) => {
     try {
          const { projectId } = req.params
          const userId = req.authenticatedUser._id

          const result = await ChatMessage.updateMany(
               {
                    projectId,
                    isDeleted: false,
                    'readBy.userId': { $ne: userId }
               },
               {
                    $push: { readBy: { userId, readAt: new Date() } }
               }
          )

          return httpResponse(req, res, 200, responseMessage.CHAT_MESSAGES_READ, {
               updatedCount: result.modifiedCount
          })
     } catch (error) {
          httpError(next, error, req, 500)
     }
}

/**
 * DELETE /api/v1/chat/:projectId/messages/:messageId
 * Soft-delete a message. Only the sender or an admin can delete.
 */
export const deleteMessage = async (req, res, next) => {
     try {
          const { projectId, messageId } = req.params
          const user = req.authenticatedUser

          const message = await ChatMessage.findOne({
               _id: messageId,
               projectId
          })
          if (!message || message.isDeleted) {
               return httpError(next, new Error(responseMessage.NOT_FOUND('message')), req, 404)
          }

          const isSender = String(message.senderId) === String(user._id)
          const isAdmin = user.role === 'admin'

          if (!isSender && !isAdmin) {
               return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
          }

          message.isDeleted = true
          await message.save()

          // Notify channel participants in real-time about the deletion
          await pubNubService.publishSystemMessage(String(message.projectId), {
               event: 'MESSAGE_DELETED',
               messageId: String(message._id)
          })

          return httpResponse(req, res, 200, responseMessage.CHAT_MESSAGE_DELETED, { messageId })
     } catch (error) {
          httpError(next, error, req, 500)
     }
}

/**
 * GET /api/v1/chat/:projectId/unread-count
 * Get count of unread messages for the current user in a project channel.
 */
export const getUnreadCount = async (req, res, next) => {
     try {
          const { projectId } = req.params
          const userId = req.authenticatedUser._id

          const count = await ChatMessage.countDocuments({
               projectId,
               isDeleted: false,
               senderId: { $ne: userId }, // Don't count own messages
               'readBy.userId': { $ne: userId }
          })

          return httpResponse(req, res, 200, responseMessage.SUCCESS, { unreadCount: count })
     } catch (error) {
          httpError(next, error, req, 500)
     }
}
