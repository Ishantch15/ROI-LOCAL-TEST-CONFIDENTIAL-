import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import projectAssociationMiddleware from '../middleware/projectAssosiationMiddleware.js'
import { getPubNubToken, getMessageHistory, saveMessage, markAsRead, deleteMessage, getUnreadCount } from '../controllers/chatController.js'

const chatRouter = express.Router()

// ─── Token ───────────────────────────────────────────────────────────────────
// GET /api/v1/chat/token
// Returns a PubNub PAM token scoped to the user's project channels
chatRouter.get('/chat/token', authMiddleware.authenticate, getPubNubToken)

// ─── Per-project routes (require project association check) ──────────────────
// GET  /api/v1/chat/:projectId/messages        — paginated message history
// POST /api/v1/chat/:projectId/messages        — persist a message
// PATCH /api/v1/chat/:projectId/messages/read  — mark all as read
// GET  /api/v1/chat/:projectId/unread-count    — unread message count
chatRouter.get('/chat/:projectId/messages', authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, getMessageHistory)

chatRouter.post('/chat/:projectId/messages', authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, saveMessage)

chatRouter.patch('/chat/:projectId/messages/read', authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, markAsRead)

chatRouter.get('/chat/:projectId/unread-count', authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, getUnreadCount)

// ─── Message-level routes ─────────────────────────────────────────────────────
// DELETE /api/v1/chat/:projectId/messages/:messageId — soft-delete a message
chatRouter.delete('/chat/:projectId/messages/:messageId', authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, deleteMessage)

export default chatRouter
