import { Router } from 'express'

import seoReportController from '../controllers/seoReportController.js'

const router = Router()
router.route('/seo-report/:endpoint').post(seoReportController.getSeoReportByKeywordEveryWhere)
// router.route('/seo-report/*').get(seoReportController.getSeoReport)
router.route('/domain-metrics').post(seoReportController.getDomainMetrics)

export default router
