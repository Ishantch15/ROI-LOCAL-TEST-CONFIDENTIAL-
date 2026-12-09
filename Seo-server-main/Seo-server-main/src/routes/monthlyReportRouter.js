// routes/monthlyReportRouter.js'
import express from 'express'
import monthlyReportController from '../controllers/monthlyReportController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

router
     .route('/trigger-daily')
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin', 'manager', 'team-lead']), monthlyReportController.triggerDailyReports)
router
     .route('/trigger-by-date')
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin', 'manager', 'team-lead']), monthlyReportController.triggerReportsByDate)
export default router
