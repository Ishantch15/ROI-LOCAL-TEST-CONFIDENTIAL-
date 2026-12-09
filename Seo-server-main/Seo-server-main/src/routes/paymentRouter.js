import { Router } from 'express'
import paymentController from '../controllers/paymentController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import rateLimit from '../middleware/rateLimit.js'

const router = Router()

// Create checkout session for new subscription
router.route('/create-checkout-session/:projectId').post(rateLimit, authMiddleware.authenticate, paymentController.create_checkout_session)

// Get customer portal session for managing subscription
router.route('/create-portal-session').post(rateLimit, authMiddleware.authenticate, paymentController.create_portal_session)

// Get all subscriptions for authenticated user
router.route('/subscriptions').get(rateLimit, authMiddleware.authenticate, paymentController.get_user_subscriptions)

// Cancel specific subscription
router.route('/subscription/:subscriptionId/cancel').post(rateLimit, authMiddleware.authenticate, paymentController.cancel_subscription)

// Retrive session after payment
router
     .route('/checkout-session')
     .get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['user']), paymentController.get_checkout_session_details)

router
     .route('/admin/recurring-payments/verify-recurring-payment/:projectId')
     .post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), paymentController.verifyRecurringPayment)
export default router
