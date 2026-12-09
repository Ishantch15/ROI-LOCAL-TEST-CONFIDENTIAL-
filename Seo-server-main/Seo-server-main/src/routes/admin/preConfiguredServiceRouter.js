import { Router } from 'express'
import preConfiguredServiceController from '../../controllers/admin/preConfiguredServiceController.js'
import authMiddleware from '../../middleware/authMiddleware.js'

const router = Router()

// Get all pre-configured services
router.route('/').get(authMiddleware.authenticate, authMiddleware.authorize(['admin']), preConfiguredServiceController.getAllPreConfiguredServices)

// Create a new pre-configured service
router.route('/').post(authMiddleware.authenticate, authMiddleware.authorize(['admin']), preConfiguredServiceController.createPreConfiguredService)

// Get a specific pre-configured service by ID
router.route('/:id').get(authMiddleware.authenticate, authMiddleware.authorize(['admin']), preConfiguredServiceController.getPreConfiguredServiceById)

// Update a specific pre-configured service by ID
router.route('/:id').put(authMiddleware.authenticate, authMiddleware.authorize(['admin']), preConfiguredServiceController.updatePreConfiguredService)

// Delete a specific pre-configured service by ID (soft delete)
router
     .route('/:id')
     .delete(authMiddleware.authenticate, authMiddleware.authorize(['admin']), preConfiguredServiceController.deletePreConfiguredService)

export default router
