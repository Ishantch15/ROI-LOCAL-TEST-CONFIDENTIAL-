import express from 'express'
import campaignController from '../controllers/campaignController.js'
import rateLimit from '../middleware/rateLimit.js'

const router = express.Router()
router.route('/campaign/:projectId').get(rateLimit, campaignController.getCampaign)

export default router
