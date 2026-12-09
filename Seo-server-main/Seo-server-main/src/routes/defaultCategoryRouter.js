import { Router } from 'express'
import rateLimit from '../middleware/rateLimit.js'
import authMiddleware from '../middleware/authMiddleware.js'
import defaultCategoryController from '../controllers/defaultCategoryController.js'
import projectAssosiationMiddleware from '../middleware/projectAssosiationMiddleware.js'

const router = Router()

router
     .route('/default-activities/:projectId')
     .get(rateLimit, authMiddleware.authenticate, projectAssosiationMiddleware.isAssosiated, defaultCategoryController.getDefaultActivities)
     .put(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive']),
          projectAssosiationMiddleware.isAssosiated,
          defaultCategoryController.updateActivityStatus
     )

router
     .route('/default-activities/:projectId/send-report')
     .post(
          rateLimit,
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssosiationMiddleware.isAssosiated,
          defaultCategoryController.sendDefaultActivitiesReport
     )

export default router
