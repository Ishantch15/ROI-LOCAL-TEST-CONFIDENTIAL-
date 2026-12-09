import { Router } from 'express'
import rateLimit from '../middleware/rateLimit.js'
import authMiddleware from '../middleware/authMiddleware.js'
import projectController from '../controllers/projectController.js'

const router = Router()
router.route('/projects/assosiated').get(rateLimit, authMiddleware.authenticate, projectController.getAssosiatedProjectListOfUser)

router.route('/projects/:projectId').get(rateLimit, authMiddleware.authenticate, projectController.getProject)
router.route('/projects/:projectId/short-details').get(rateLimit, authMiddleware.authenticate, projectController.getProjectByIdWithLessDetails)

router.route('/projects').get(rateLimit, authMiddleware.authenticate, projectController.getAllProjects)

router.route('/projects').post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['user']), projectController.createProject)

router.route('/projects/:projectId').put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize(['user']), projectController.updateProject)

router.route('/projects/:projectId/apply-coupon').post(rateLimit, authMiddleware.authenticate, projectController.applyCoupon)

router.route('/projects/:projectId/remove-coupon').post(rateLimit, authMiddleware.authenticate, projectController.removeCoupon)

router.route('/projects/:projectId/apply-coupon').post(rateLimit, authMiddleware.authenticate, projectController.applyCoupon)

router.route('/projects/:projectId/remove-coupon').post(rateLimit, authMiddleware.authenticate, projectController.removeCoupon)
router.route('/projects/:projectId/associate-user').get(authMiddleware.authenticate, projectController.getAssociateUser)

export default router
