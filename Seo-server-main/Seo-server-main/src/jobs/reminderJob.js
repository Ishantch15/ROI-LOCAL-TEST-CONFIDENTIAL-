import cron from 'node-cron'
import Reminder from '../model/reminderModel.js'
import whatsappService from '../services/whatsappService.js'
import oneSignalService from '../services/oneSignalService.js'
import reminderEmailTemplate from '../views/reminderEmailTemplate.js'
import requestStatus from '../constant/requestStatus.js'
import logger from '../util/logger.js'

const sendReminders = async () => {
     try {
          const now = new Date()

          const startOfHour = new Date(now)
          startOfHour.setMinutes(0, 0)

          const endOfHour = new Date(now)
          endOfHour.setMinutes(59, 999)

          const reminders = await Reminder.find({
               reminderDate: { $lte: now },
               isSent: false
          })
               .populate({
                    path: 'requestId',
                    populate: [
                         { path: 'requester', select: 'fullName email phoneNumber' },
                         { path: 'recipient', select: 'fullName email phoneNumber role' },
                         { path: 'projectId', select: 'websiteUrl' },
                         { path: 'raiseRequestTypeId', select: 'name' }
                    ]
               })
               .populate('userId', 'fullName email')

          if (!reminders || reminders.length === 0) {
               logger.info('No reminders to send today')
               return
          }

          logger.info(`Processing ${reminders.length} reminder(s) for today`)

          for (const reminder of reminders) {
               try {
                    const raiseRequest = reminder.requestId

                    // Skip if request not found or already closed
                    if (!raiseRequest) {
                         logger.warn(`Reminder ${reminder._id}: RaiseRequest not found, skipping`)
                         await Reminder.findByIdAndUpdate(reminder._id, { isSent: true })
                         continue
                    }

                    if (raiseRequest.status !== requestStatus.REQUEST_STATUS.OPEN) {
                         logger.info(`Reminder ${reminder._id}: Request already closed, skipping`)
                         await Reminder.findByIdAndUpdate(reminder._id, { isSent: true })
                         continue
                    }

                    const recipient = raiseRequest.recipient
                    if (!recipient) {
                         logger.warn(`Reminder ${reminder._id}: Recipient not found, skipping`)
                         continue
                    }

                    // ── 1. Email ──────────────────────────────────────────────
                    try {
                         await reminderEmailTemplate.sendReminderEmail(recipient, raiseRequest)
                         logger.info(`Reminder ${reminder._id}: Email sent to ${recipient.email}`)
                    } catch (emailError) {
                         logger.error(`Reminder ${reminder._id}: Email failed - ${emailError.message}`)
                    }

                    // ── 2. WhatsApp (simple text message) ────────────────────
                    try {
                         const normalizedPhone = recipient?.phoneNumber?.internationalNumber
                              ? recipient.phoneNumber.internationalNumber.replace(/\D/g, '')
                              : null

                         if (normalizedPhone) {
                              const whatsappMessage = `Hi ${recipient.fullName}, this is a reminder that you have a pending *${raiseRequest.raiseRequestTypeId?.name || 'Raise Request'}* from *${raiseRequest.requester?.fullName || 'Someone'}*.\n\nProject: ${raiseRequest.projectId?.websiteUrl || 'N/A'}\nDeadline: ${new Date(raiseRequest.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}\n\nPlease log in and take action.`

                              await whatsappService.sendSimpleMessage(normalizedPhone, whatsappMessage)
                              logger.info(`Reminder ${reminder._id}: WhatsApp sent to ${normalizedPhone}`)
                         }
                    } catch (whatsappError) {
                         logger.error(`Reminder ${reminder._id}: WhatsApp failed - ${whatsappError.message}`)
                    }

                    // ── 3. Push Notification (OneSignal) ──────────────────────
                    try {
                         if (oneSignalService.isReady()) {
                              await oneSignalService.sendToUser(recipient._id.toString(), {
                                   title: `Reminder: ${raiseRequest.raiseRequestTypeId?.name || 'Raise Request'}`,
                                   message: `You have a pending request from ${raiseRequest.requester?.fullName || 'Someone'}. Deadline: ${new Date(raiseRequest.deadline).toLocaleDateString('en-GB')}`,
                                   data: {
                                        type: 'RAISE_REQUEST_REMINDER',
                                        entityId: raiseRequest.projectId?._id?.toString() || ''
                                   }
                              })
                              logger.info(`Reminder ${reminder._id}: Push notification sent to ${recipient._id}`)
                         }
                    } catch (pushError) {
                         logger.error(`Reminder ${reminder._id}: Push notification failed - ${pushError.message}`)
                    }

                    // ── Mark reminder as sent ─────────────────────────────────
                    await Reminder.findByIdAndUpdate(reminder._id, { isSent: true })
                    logger.info(`Reminder ${reminder._id}: Marked as sent ✅`)
               } catch (reminderError) {
                    logger.error(`Reminder ${reminder._id}: Unexpected error - ${reminderError.message}`)
               }
          }
     } catch (error) {
          logger.error(`ReminderJob: Fatal error - ${error.message}`)
     }
}

const startReminderJob = () => {
     cron.schedule('* * * * *', async () => {
          logger.info('ReminderJob: Checking reminders...')
          await sendReminders()
     })

     logger.info('✅ ReminderJob: Scheduled to run every hour')
}

export default startReminderJob
