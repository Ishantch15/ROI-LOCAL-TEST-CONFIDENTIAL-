import { Router } from 'express'
import activityReport from '../controllers/activityController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import projectAssosiationMiddleware from '../middleware/projectAssosiationMiddleware.js'

const router = Router()

// Routes for monthly activities by project
router
     .route('/monthly-activities/:projectId')
     .post(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive']),
          projectAssosiationMiddleware.isAssosiated,
          activityReport.createMonthlyReport
     )
     .get(authMiddleware.authenticate, projectAssosiationMiddleware.isAssosiated, activityReport.getAllMonthlyActivities)

// Routes for monthly activity details and adding activities
router
     .route('/activities/:projectId/:monthlyId')
     .post(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive']),
          projectAssosiationMiddleware.isAssosiated,
          activityReport.addActivityReport
     )
     .get(authMiddleware.authenticate, projectAssosiationMiddleware.isAssosiated, activityReport.getMonthlyActivityById)

// Route for updating individual activity reports
router
     .route('/monthly-activities/activities/:projectId/:activityId')
     .put(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive']),
          projectAssosiationMiddleware.isAssosiated,
          activityReport.updateActivityReport
     )

// Route for updating activity status (with rejection log support)
router
     .route('/monthly-activities/activities/:projectId/:activityId/status')
     .put(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead']),
          projectAssosiationMiddleware.isAssosiated,
          activityReport.updateActivityStatus
     )

router
     .route('/rejection-logs/:projectId')
     .get(
          authMiddleware.authenticate,
          authMiddleware.authorize(['admin', 'manager', 'team-lead', 'executive']),
          projectAssosiationMiddleware.isAssosiated,
          activityReport.getRejectionLogs
     )

export default router
