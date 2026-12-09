import { Router } from 'express'
import authMiddleware from '../../middleware/authMiddleware.js'
import projectController from '../../controllers/manager/projectController.js'

const router = Router()

router
     .route('/projects/:projectId/kickoff')
     .post(authMiddleware.authenticate, authMiddleware.authorize(['manager']), projectController.kickoffProject)

export default router
