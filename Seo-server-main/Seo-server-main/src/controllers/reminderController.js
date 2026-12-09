import mongoose from 'mongoose'
import Reminder from '../model/reminderModel.js'
import { RaiseRequest } from '../model/raiseRequestModel.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'

export default {
     createReminder: async (req, res, next) => {
          try {
               const { requestId, days } = req.body
               const userId = req.authenticatedUser._id

               // Validate required fields
               if (!requestId || !days) {
                    return httpError(next, new Error(responseMessage.MISSING_REQUIRED_FIELDS), req, 400)
               }

               // Validate ObjectId
               if (!mongoose.Types.ObjectId.isValid(requestId)) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_ID), req, 400)
               }

               // Validate days is a positive integer
               const parsedDays = parseInt(days)
               if (isNaN(parsedDays) || parsedDays <= 0) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('days')), req, 400)
               }

               // Check if raise request exists
               const raiseRequest = await RaiseRequest.findById(requestId)
               if (!raiseRequest) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }

               // Check if user is the requester of this raise request
               if (!raiseRequest.requester.equals(userId)) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
               }

               // Check if deadline exists on the raise request
               if (!raiseRequest.deadline) {
                    return httpError(next, new Error(responseMessage.INVALID_DEADLINE), req, 400)
               }

               const lastReminder = await Reminder.findOne({ requestId, userId }).sort({ reminderDate: -1 })
               const baseTime = lastReminder ? new Date(lastReminder.reminderDate) : new Date()
               let reminderDate = new Date(baseTime)
               reminderDate.setDate(reminderDate.getDate() + parsedDays)

               // Check for duplicate reminder (same request + same days)
               const existingReminder = await Reminder.findOne({ requestId, userId, days: parsedDays })
               if (existingReminder) {
                    return httpError(next, new Error(`Reminder for ${parsedDays} day(s) already exists for this request`), req, 409)
               }

               // Create reminder
               const newReminder = new Reminder({
                    requestId,
                    userId,
                    days: parsedDays,
                    reminderDate
               })

               await newReminder.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, { reminder: newReminder })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getRemindersByRequest: async (req, res, next) => {
          try {
               const { requestId } = req.query
               const userId = req.authenticatedUser._id

               if (!requestId) {
                    return httpError(next, new Error(responseMessage.MISSING_REQUIRED_FIELDS), req, 400)
               }

               if (!mongoose.Types.ObjectId.isValid(requestId)) {
                    return httpError(next, new Error(responseMessage.INVALID_REQUEST_ID), req, 400)
               }

               // Check if raise request exists
               const raiseRequest = await RaiseRequest.findById(requestId)
               if (!raiseRequest) {
                    return httpError(next, new Error(responseMessage.REQUEST_NOT_FOUND), req, 404)
               }

               // Only requester can view reminders
               if (!raiseRequest.requester.equals(userId)) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
               }

               const reminders = await Reminder.find({ requestId, userId }).sort({ days: 1 })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { reminders })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     deleteReminder: async (req, res, next) => {
          try {
               const { reminderId } = req.params
               const userId = req.authenticatedUser._id

               if (!mongoose.Types.ObjectId.isValid(reminderId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('reminderId')), req, 400)
               }

               const reminder = await Reminder.findById(reminderId)
               if (!reminder) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Reminder')), req, 404)
               }

               // Only the owner can delete
               if (!reminder.userId.equals(userId)) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED_ACTION), req, 403)
               }

               await Reminder.findByIdAndDelete(reminderId)

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { reminderId })
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
