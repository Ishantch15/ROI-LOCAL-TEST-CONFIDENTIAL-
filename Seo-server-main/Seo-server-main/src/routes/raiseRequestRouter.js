import express from 'express'
import raiseRequestController from '../controllers/raiseRequestController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// Create a new raise request
router.route('/projects/:projectId/requests').post(authMiddleware.authenticate, raiseRequestController.createRaiseRequest)

// Get requests by project ID
router.route('/projects/:projectId/requests').get(authMiddleware.authenticate, raiseRequestController.getRequestsByProject)

// Get a specific request by ID
router.route('/requests').get(authMiddleware.authenticate, raiseRequestController.getRequestsByUser)

// Add a reply to a request (recipient only)
router.route('/requests/:requestId/reply').post(authMiddleware.authenticate, raiseRequestController.addReply)

// Self-close a request (requester only)
router.route('/requests/:requestId/self-close').post(authMiddleware.authenticate, raiseRequestController.selfCloseRequest)

router
     .route('/raiseRequest/types')
     .get(authMiddleware.authenticate, raiseRequestController.getAllRaiseRequestTypes)
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin']), raiseRequestController.createRaiseRequestTypes)

router
     .route('/raiseRequest/types/:id')
     .patch(authMiddleware.authenticate, authMiddleware.authorize(['admin']), raiseRequestController.updateRaiseRequestTypes)

export default router
