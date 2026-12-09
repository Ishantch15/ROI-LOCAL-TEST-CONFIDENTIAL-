import { Router } from 'express'
import { serviceController, adminServiceController } from '../controllers/serviceController.js'
import rateLimit from '../middleware/rateLimit.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = Router()

// Public route - only for fetching services
router.route('/services/:serviceId').get(rateLimit, serviceController.getService)
router.route('/services').get(rateLimit, serviceController.getServices)

// Admin routes - for all create, update, delete operations
router
     .route('/admin/services')
     .post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.createService)
     .get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.getAllServices)

router
     .route('/admin/services/:serviceId')
     .put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.updateService)
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.deleteService)

// Fetch all categories for a specific service (parent: serviceId)
router
     .route('/admin/services/:serviceId/categories')
     .get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.getAllCategoriesByServiceId)
     .post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.createCategory)

// Fetch all subcategories for a specific category (parent: categoryId)
router
     .route('/admin/categories/:categoryId/subcategories')
     .get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.getAllSubCategoriesByCategoryId)
     .post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.createSubCategory)

// Fetch all service items for a specific subcategory (parent: subCategoryId)
router
     .route('/admin/subcategories/:subCategoryId/service-items')
     .get(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.getAllServiceItemsBySubCategoryId)
     .post(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.createServiceItem)

// Update and delete a category
router
     .route('/admin/categories/:categoryId')
     .put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.updateCategory)
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.deleteCategory)

// Update and delete a subcategory
router
     .route('/admin/subcategories/:subCategoryId')
     .put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.updateSubCategory)
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.deleteSubCategory)

// Update and delete a service item
router
     .route('/admin/service-items/:serviceItemId')
     .put(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.updateServiceItem)
     .delete(rateLimit, authMiddleware.authenticate, authMiddleware.authorize('admin'), adminServiceController.deleteServiceItem)

export default router
