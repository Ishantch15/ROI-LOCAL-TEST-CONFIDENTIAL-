import { Router } from 'express'
import authMiddleware from '../../middleware/authMiddleware.js'
import billingController from '../../controllers/admin/billingController.js'

const router = Router()

router.route('/billings').get(authMiddleware.authenticate, authMiddleware.authorize(['admin']), billingController.getAllBillingDetails)

export default router
