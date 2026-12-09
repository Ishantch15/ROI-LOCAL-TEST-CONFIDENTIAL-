import { Router } from 'express'
import preConfiguredServiceController from '../controllers/preConfiguredServiceController.js'
import rateLimit from '../middleware/rateLimit.js'

const router = Router()
router.use(rateLimit)

// Get all pre-configured services
router.route('/').get(preConfiguredServiceController.getAllPreConfiguredServices)

// Get a specific pre-configured service by ID
router.route('/:id').get(preConfiguredServiceController.getPreConfiguredServiceById)
export default router
