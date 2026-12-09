// src/routes/documentRoutes.js
import { Router } from 'express'
import rateLimit from '../middleware/rateLimit.js'
import documentController from '../controllers/documentController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import projectAssociationMiddleware from '../middleware/projectAssosiationMiddleware.js'

const router = Router()

router
     .route('/projects/:projectId/documents')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssociationMiddleware.isAssosiated,
          documentController.createDocument
     )
     .get(rateLimit, authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, documentController.getProjectDocuments)

router
     .route('/projects/:projectId/documents/:documentId')
     .get(rateLimit, authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, documentController.getDocument)
     .put(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive', 'user']),
          projectAssociationMiddleware.isAssosiated,
          documentController.updateDocument
     )
     .delete(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssociationMiddleware.isAssosiated,
          documentController.deleteDocument
     )

// Share document (admin, manager, team-lead only)
router
     .route('/projects/:projectId/documents/:documentId/share')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssociationMiddleware.isAssosiated,
          documentController.shareDocument
     )

// Finalize document (admin, manager, team-lead only)
router
     .route('/projects/:projectId/documents/:documentId/finalize')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'user']),
          projectAssociationMiddleware.isAssosiated,
          documentController.finalizeDocument
     )

// Upload document (admin, manager, team-lead only)
router
     .route('/projects/:projectId/documents/:documentId/upload')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssociationMiddleware.isAssosiated,
          documentController.uploadDocument
     )

// ============================================
// COMMENT ROUTES
// ============================================

// Create comment (only project owner - role 'user')
router
     .route('/projects/:projectId/documents/:documentId/comments')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['user']),
          projectAssociationMiddleware.isAssosiated,
          documentController.createComment
     )
     .get(rateLimit, authMiddleware.authenticate, projectAssociationMiddleware.isAssosiated, documentController.getDocumentComments)

// Resolve comment (admin, manager, team-lead only)
router
     .route('/projects/:projectId/documents/:documentId/comments/:commentId/resolve')
     .patch(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssociationMiddleware.isAssosiated,
          documentController.resolveComment
     )

// Delete comment (admin only)
router
     .route('/projects/:projectId/documents/:documentId/comments/:commentId')
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), documentController.deleteComment)

// Document Type routes

router
     .route('/documents/types')
     .get(authMiddleware.authenticate, documentController.getAllDocumentTypes)
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin']), documentController.createDocumentType)

router.route('/documents/types/:id').patch(authMiddleware.authenticate, authMiddleware.authorize(['admin']), documentController.updateDocumentType)
// .delete(authMiddleware.authenticate, authMiddleware.authorize(['admin']), documentController.deleteDocumentType)

export default router
