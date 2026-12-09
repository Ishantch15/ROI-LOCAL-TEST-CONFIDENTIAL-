import express from 'express'
import reminderController from '../controllers/reminderController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// Create a new reminder for a raise request
router.route('/reminders').post(authMiddleware.authenticate, reminderController.createReminder)

// Get all reminders for a specific raise request
router.route('/reminders').get(authMiddleware.authenticate, reminderController.getRemindersByRequest)

// Delete a specific reminder
router.route('/reminders/:reminderId').delete(authMiddleware.authenticate, reminderController.deleteReminder)

export default router
