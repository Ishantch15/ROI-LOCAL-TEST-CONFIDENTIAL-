import { Router } from 'express'
import projectLogController from '../controllers/projectLogController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import rateLimit from '../middleware/rateLimit.js'

const router = Router()

// Get project logs
router.route('/projects/:projectId/logs').get(rateLimit, authMiddleware.authenticate, projectLogController.getProjectLogs)

export default router
