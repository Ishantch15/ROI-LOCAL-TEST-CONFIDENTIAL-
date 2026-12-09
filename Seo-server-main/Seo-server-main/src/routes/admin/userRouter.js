import { Router } from 'express'
import userController from '../../controllers/admin/userController.js'
import authMiddleware from '../../middleware/authMiddleware.js'

const router = Router()
const adminRoles = ['admin', 'manager', 'team-lead', 'executive']

router.route('/users').get(authMiddleware.authenticate, authMiddleware.authorize(adminRoles), userController.getAllUsers)

router
     .route('/users/:userId')
     .put(authMiddleware.authenticate, authMiddleware.authorize(['admin']), userController.updateUser)
     .delete(authMiddleware.authenticate, authMiddleware.authorize(['admin']), userController.deleteUser)

router
     .route('/deactivate/:userId')
     .patch(authMiddleware.authenticate, authMiddleware.authorize(['admin', 'manager', 'team-lead']), userController.deactivateUser)

router
     .route('/activate/:userId')
     .patch(authMiddleware.authenticate, authMiddleware.authorize(['admin', 'manager', 'team-lead']), userController.activateUser)

router.route('/invited-admins').get(authMiddleware.authenticate, authMiddleware.authorize(adminRoles), userController.getAllInvitedAdmins)

export default router
