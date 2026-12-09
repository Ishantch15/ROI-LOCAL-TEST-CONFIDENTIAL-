import { Router } from 'express'
import rateLimit from '../../middleware/rateLimit.js'
import authController from '../../controllers/admin/authController.js'
import authMiddleware from '../../middleware/authMiddleware.js'

const router = Router()
const adminRoles = ['admin', 'manager', 'team-lead', 'executive']

// Public routes
router.route('/invitation/verify').get(rateLimit, authController.verifyInvitationToken)
router.route('/register-from-invitation').post(rateLimit, authController.registerFromInvitation)

// Invitation route - only accessible by authenticated admins
router.route('/invite').post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(adminRoles), authController.invite)

export default router
