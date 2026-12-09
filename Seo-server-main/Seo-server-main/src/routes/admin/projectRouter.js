import { Router } from 'express'
import projectController from '../../controllers/admin/projectController.js'
import authMiddleware from '../../middleware/authMiddleware.js'
import projectAssosiationMiddleware from '../../middleware/projectAssosiationMiddleware.js'

const router = Router()

// Define roles with a proper hierarchy for better maintainability
const ROLES = {
     ADMIN: 'admin',
     MANAGER: 'manager',
     TEAM_LEAD: 'team-lead',
     EXECUTIVE: 'executive',
     USER: 'user'
}

// Role-based access levels
const ACCESS_LEVELS = {
     ADMIN_ONLY: [ROLES.ADMIN],
     MANAGEMENT: [ROLES.ADMIN, ROLES.MANAGER],
     LEADERSHIP: [ROLES.ADMIN, ROLES.MANAGER, ROLES.TEAM_LEAD],
     ALL_TEAM: [ROLES.ADMIN, ROLES.MANAGER, ROLES.TEAM_LEAD, ROLES.EXECUTIVE],
     ALL_TEAM_WITH_USER: [ROLES.ADMIN, ROLES.MANAGER, ROLES.TEAM_LEAD, ROLES.EXECUTIVE, ROLES.USER]
}

// Specific static routes first (with fixed paths)
router.get('/projects/count', authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.LEADERSHIP), projectController.getProjectCount)

router.get(
     '/projects/ongoing',
     authMiddleware.authenticate,
     authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
     projectController.getAllOngoingProjects
)
router.get(
     '/projects/pending',
     authMiddleware.authenticate,
     authMiddleware.authorize(ACCESS_LEVELS.ADMIN_ONLY),
     projectController.getAllPendingProjects
)
router.put(
     '/projects/:projectId/payment-method',
     authMiddleware.authenticate,
     authMiddleware.authorize(ACCESS_LEVELS.ADMIN_ONLY),
     projectController.updatePaymentMethod
)
router.get('/projects/to-kickoff', authMiddleware.authenticate, authMiddleware.authorize([ROLES.MANAGER]), projectController.getAllProjectsToKickoff)

router.get(
     '/projects/assigned',
     authMiddleware.authenticate,
     authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
     projectController.getAllAssignProjects
)

// Then routes with userId parameter
router
     .route('/projects/:userId')
     .get(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.ADMIN_ONLY), projectController.getAllProjectsOfUser)

// General projects route
router.route('/projects').get(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.ADMIN_ONLY), projectController.getAllProjects)

router
     .route('/projects/:projectId')
     .delete(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.ADMIN_ONLY), projectController.deleteProject)
// Project team routes
router
     .route('/projects/:projectId/team')
     .get(
          authMiddleware.authenticate,
          authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
          projectAssosiationMiddleware.isAssosiated,
          projectController.getProjectTeam
     )

// Role assignment routes
router
     .route('/projects/:projectId/manager')
     .post(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.MANAGEMENT), projectController.assignManager)
     .delete(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.MANAGEMENT), projectController.unassignManager)

router
     .route('/projects/:projectId/team-lead')
     .post(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.MANAGEMENT), projectController.assignTeamLead)
     .delete(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.MANAGEMENT), projectController.unassignTeamLead)

router
     .route('/projects/:projectId/executive')
     .post(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.LEADERSHIP), projectController.assignExecutive)
     .delete(authMiddleware.authenticate, authMiddleware.authorize(ACCESS_LEVELS.LEADERSHIP), projectController.unassignExecutive)

router
     .route('/projects/:projectId/target-keywords')
     .get(
          authMiddleware.authenticate,
          authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM_WITH_USER),
          projectAssosiationMiddleware.isAssosiated,
          projectController.getTargetKeywords
     )
     .post(
          authMiddleware.authenticate,
          authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
          projectAssosiationMiddleware.isAssosiated,
          projectController.addTargetKeywords
     )
     .put(
          authMiddleware.authenticate,
          authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
          projectAssosiationMiddleware.isAssosiated,
          projectController.updateTargetKeyword
     )
     .delete(
          authMiddleware.authenticate,
          authMiddleware.authorize(ACCESS_LEVELS.ALL_TEAM),
          projectAssosiationMiddleware.isAssosiated,
          projectController.removeTargetKeyword
     )
export default router
