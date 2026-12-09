import { Router } from 'express'
import apiController from '../controllers/apiController.js'
import rateLimit from '../middleware/rateLimit.js'

const router = Router()

router.route('/').get(rateLimit, apiController.home)
router.route('/self').get(rateLimit, apiController.self)
router.route('/health').get(rateLimit, apiController.health)

export default router
