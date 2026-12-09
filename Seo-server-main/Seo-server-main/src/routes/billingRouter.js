import { Router } from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import billingController from '../controllers/billingController.js'

const router = Router()

router.route('/').get(authMiddleware.authenticate, authMiddleware.authorize(['user']), billingController.getUserBillingDetails)

router
     .route('/payment-method/:projectId')
     .patch(authMiddleware.authenticate, authMiddleware.authorize(['user']), billingController.updateUserPaymentMethod)

// Manual trigger for daily billing job (admin only)
router
     .route('/trigger-daily-billing')
     .post(authMiddleware.authenticate, authMiddleware.authorize(['admin']), billingController.manuallyRunDailyBillingJob)

export default router
