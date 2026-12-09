import { Router } from 'express'
import paymentController from '../controllers/paymentController.js'

const router = Router()

router.route('/').post(paymentController.webhook)

export default router
