import { Router } from 'express'
import rateLimit from '../middleware/rateLimit.js'
import authController from '../controllers/authController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = Router()

router.route('/refresh-token').post(rateLimit, authController.refreshToken)
router.route('/login').post(rateLimit, authController.login)
router.route('/resend-otp').post(rateLimit, authController.resendOtp)
router.route('/check-auth').get(authMiddleware.authenticate, authController.checkAuth)
router.route('/signup').post(rateLimit, authController.signup)
router.route('/verify-otp').post(rateLimit, authController.verifyOtp)
router.route('/logout').delete(rateLimit, authMiddleware.authenticate, authController.logout)
router.route('/forgot-password/send-otp').post(rateLimit, authController.forgotPasswordSendOtp)
router.route('/forgot-password/verify-otp').put(rateLimit, authController.forgotPasswordResetPassword)
router.route('/reset-password').put(rateLimit, authMiddleware.authenticate, authController.resetPassword)

export default router
