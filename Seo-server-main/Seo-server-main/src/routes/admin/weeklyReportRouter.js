import { Router } from 'express'
import authMiddleware from '../../middleware/authMiddleware.js'
import projectAssosiationMiddleware from '../../middleware/projectAssosiationMiddleware.js'
import weeklyReportController from '../../controllers/admin/weeklyReportController .js'

const router = Router()

// Send weekly report to client (Team Lead only)
router
     .route('/:projectId/:monthlyId/send')
     .post(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssosiationMiddleware.isAssosiated,
          weeklyReportController.sendWeeklyReport
     )

// Preview weekly report before sending (Team Lead only)
router
     .route('/:projectId/:monthlyId/preview')
     .get(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssosiationMiddleware.isAssosiated,
          weeklyReportController.getWeeklyReportPreview
     )

export default router
