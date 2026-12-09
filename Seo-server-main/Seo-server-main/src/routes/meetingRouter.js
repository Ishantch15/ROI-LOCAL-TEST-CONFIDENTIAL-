import { Router } from 'express'
import meetingController from '../controllers/meetingController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import rateLimit from '../middleware/rateLimit.js'

const router = Router()
router.route('/meetings/participation').get(authMiddleware.authenticate, meetingController.getMeetingsByParticipants)

router.route('/meeting/create').post(rateLimit, authMiddleware.authenticate, meetingController.createMeeting)

router.route('/meeting/:meetingId/rescheduled').put(rateLimit, authMiddleware.authenticate, meetingController.rescheduleMeeting)

router.route('/meeting/:meetingId/cancel').put(authMiddleware.authenticate, meetingController.cancelMeeting)

router.route('/meeting/:meetingId/done').put(authMiddleware.authenticate, meetingController.meetingDone)

router
     .route('/meeting/types')
     .get(authMiddleware.authenticate, meetingController.getAllMeetingType)
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin']), meetingController.createMeetingType)

router.route('/meeting/types/:id').patch(authMiddleware.authenticate, authMiddleware.authorize(['admin']), meetingController.updateMeetingType)
router.route('/meeting/:projectId').get(authMiddleware.authenticate, meetingController.getMeetingByProjectId)

export default router
