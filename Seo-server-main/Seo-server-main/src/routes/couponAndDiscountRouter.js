import { Router } from 'express'
import rateLimit from '../middleware/rateLimit.js'
import couponcontroller from '../controllers/couponAndDiscountController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = Router()
// Coupon routes
router.route('/admin/coupons').post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.createCoupon)

router.route('/admin/coupons').get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.getAllCoupons)

router.route('/admin/coupons/:id').put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.updateCoupon)

router.route('/admin/coupons/:id').delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.deleteCoupon)

// Dsicount routes

router.route('/admin/discounts').post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.createDiscount)

router.route('/admin/discounts').get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.getAllDiscounts)

router.route('/admin/discounts/:id').put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.updateDiscount)

router
     .route('/admin/discounts/:id')
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['admin']), couponcontroller.deleteDiscount)

// User routes
router.route('/coupons/validate/:code').get(rateLimit, couponcontroller.validateCoupon)

router.route('/discounts').get(rateLimit, couponcontroller.getAllActiveDiscounts)

export default router
