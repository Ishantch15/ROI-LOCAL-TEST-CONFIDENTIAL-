/* eslint-disable no-console */
import cron from 'node-cron'
import { Resend } from 'resend'
import Subscription from '../model/subscriptionModel.js'
import subscriptionMailTemplates from '../views/subscriptionMailTemplate.js'
import config from '../config/config.js'
import pushNotificationService from './pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'

const resend = new Resend(config.RESEND_API_KEY)

class SubscriptionMailService {
     constructor() {
          // Don't auto-start cron job, wait for explicit initialization
          this.isInitialized = false
     }

     // Calculate days difference between two dates
     calculateDaysDifference(currentDate, targetDate) {
          const timeDifference = targetDate.getTime() - currentDate.getTime()
          return Math.ceil(timeDifference / (1000 * 3600 * 24))
     }

     // Send bulk emails using Resend batch API
     async sendBulkEmails(emailData) {
          try {
               if (emailData.length === 0) return

               // Format emails for Resend batch API
               const batchEmails = emailData.map((email) => ({
                    from: config.RESEND_MAIL_FROM || 'noreply@roispectrum.com',
                    to: [email.to], // Resend batch API expects an array
                    subject: email.subject,
                    html: email.html
               }))

               console.log(`Sending batch of ${batchEmails.length} emails using Resend batch API...`)

               // Send all emails in a single batch request
               const result = await resend.batch.send(batchEmails)

               // Log batch results
               if (result.data && Array.isArray(result.data)) {
                    console.log(`✅ Batch email sent successfully. ${result.data.length} emails processed`)

                    // Log individual email results with recipients
                    result.data.forEach((emailResult, index) => {
                         const recipient = emailData[index]?.to || 'unknown'
                         console.log(`  📧 Email ${index + 1}: ID ${emailResult.id} sent to ${recipient}`)
                    })
               } else {
                    console.log('✅ Batch email sent successfully:', result)
               }

               return result
          } catch (error) {
               console.error('❌ Error sending batch emails:', error)

               // If batch fails, log which emails were being sent
               if (emailData && emailData.length > 0) {
                    console.error('Failed batch contained emails to:')
                    emailData.forEach((email, index) => {
                         console.error(`  ${index + 1}. ${email.to} - ${email.subject}`)
                    })
               }

               throw error
          }
     }

     // Process all subscription notifications (2-day, 1-day warnings and expired notifications)
     async processSubscriptionNotifications() {
          try {
               console.log('Starting subscription notification check...')

               const emailsToSend = []
               const currentDate = new Date()

               // 1. Process ACTIVE subscriptions for expiry warnings (2-day and 1-day)
               const activeSubscriptions = await Subscription.find({
                    paymentMethod: 'BANK_TRANSFER',
                    status: 'ACTIVE'
               })
                    .populate({
                         path: 'userId',
                         select: 'fullName email role'
                    })
                    .populate({
                         path: 'projectId',
                         select: 'websiteUrl'
                    })
                    .lean()

               if (activeSubscriptions && activeSubscriptions.length > 0) {
                    console.log(`Found ${activeSubscriptions.length} active BANK_TRANSFER subscriptions`)

                    for (const subscription of activeSubscriptions) {
                         if (!subscription.currentPeriodEnd || !subscription.userId || !subscription.projectId) {
                              console.log(`Skipping active subscription ${subscription._id} - missing required data`)
                              continue
                         }

                         const expiryDate = new Date(subscription.currentPeriodEnd)
                         const daysUntilExpiry = this.calculateDaysDifference(currentDate, expiryDate)
                         const formattedExpiryDate = expiryDate.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                         })

                         const userName = subscription.userId.fullName
                         const userEmail = subscription.userId.email
                         const websiteUrl = subscription.projectId.websiteUrl

                         if (!userEmail || !websiteUrl) {
                              console.log(`Skipping subscription ${subscription._id} - missing email or website URL`)
                              continue
                         }

                         let emailTemplate = null

                         // Determine which email to send based on days until expiry
                         if (daysUntilExpiry === 2) {
                              emailTemplate = subscriptionMailTemplates.twoDaysToExpire(userName, websiteUrl, formattedExpiryDate)
                              console.log(`Subscription ${subscription._id} expires in 2 days - preparing warning email for ${userEmail}`)

                              // Send push notification (only if role is 'user')
                              if (subscription.userId.role === 'user') {
                                   await pushNotificationService.sendPushNotification(subscription.userId, {
                                        title: 'Subscription Expiring Soon',
                                        message: `Your ${websiteUrl} subscription expires in 2 days`,
                                        data: {
                                             type: notificationTypes.SUBSCRIPTION,
                                             entityId: subscription.projectId._id.toString()
                                        }
                                   })
                              }
                         } else if (daysUntilExpiry === 1) {
                              emailTemplate = subscriptionMailTemplates.oneDayToExpire(userName, websiteUrl, formattedExpiryDate)
                              console.log(`Subscription ${subscription._id} expires in 1 day - preparing urgent email for ${userEmail}`)

                              // Send push notification (only if role is 'user')
                              if (subscription.userId.role === 'user') {
                                   await pushNotificationService.sendPushNotification(subscription.userId, {
                                        title: '⚠️ Subscription Expires Tomorrow',
                                        message: `Your ${websiteUrl} subscription expires tomorrow!`,
                                        data: {
                                             type: notificationTypes.SUBSCRIPTION,
                                             entityId: subscription.projectId._id.toString()
                                        }
                                   })
                              }
                         }

                         // Add email to batch if template exists
                         if (emailTemplate) {
                              emailsToSend.push({
                                   to: userEmail,
                                   subject: emailTemplate.subject,
                                   html: emailTemplate.html
                              })
                         }
                    }
               } else {
                    console.log('No active BANK_TRANSFER subscriptions found')
               }

               // 2. Process PAST_DUE subscriptions for expired notifications (specific days only)
               const expiredSubscriptions = await Subscription.find({
                    paymentMethod: 'BANK_TRANSFER',
                    status: 'PAST_DUE'
               })
                    .populate({
                         path: 'userId',
                         select: 'fullName email role'
                    })
                    .populate({
                         path: 'projectId',
                         select: 'websiteUrl'
                    })
                    .lean()

               if (expiredSubscriptions && expiredSubscriptions.length > 0) {
                    console.log(`Found ${expiredSubscriptions.length} expired BANK_TRANSFER subscriptions`)

                    for (const subscription of expiredSubscriptions) {
                         if (!subscription.userId || !subscription.projectId || !subscription.currentPeriodEnd) {
                              console.log(`Skipping expired subscription ${subscription._id} - missing user, project data, or expiry date`)
                              continue
                         }

                         // Calculate how many days past the expiry date
                         const expiryDate = new Date(subscription.currentPeriodEnd)
                         const daysPastExpiry = this.calculateDaysDifference(expiryDate, currentDate)

                         // Only send expired emails on specific days: 0, 1, 7, 9, 12, and 15 days after expiry
                         const ALLOWED_EXPIRED_EMAIL_DAYS = [0, 1, 7, 9, 12, 15]

                         if (!ALLOWED_EXPIRED_EMAIL_DAYS.includes(daysPastExpiry)) {
                              console.log(
                                   `Skipping subscription ${subscription._id} - expired ${daysPastExpiry} days ago (not in allowed days: ${ALLOWED_EXPIRED_EMAIL_DAYS.join(', ')})`
                              )
                              continue
                         }

                         const userName = subscription.userId.fullName
                         const userEmail = subscription.userId.email
                         const websiteUrl = subscription.projectId.websiteUrl

                         if (!userEmail || !websiteUrl) {
                              console.log(`Skipping subscription ${subscription._id} - missing email or website URL`)
                              continue
                         }

                         // Format the expiry date for expired subscriptions
                         const expiredDate = expiryDate.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                         })

                         // Generate expired subscription email
                         const emailTemplate = subscriptionMailTemplates.expired(userName, websiteUrl, expiredDate)

                         emailsToSend.push({
                              to: userEmail,
                              subject: emailTemplate.subject,
                              html: emailTemplate.html
                         })

                         // Send push notification (only if role is 'user')
                         if (subscription.userId.role === 'user') {
                              await pushNotificationService.sendPushNotification(subscription.userId, {
                                   title: 'Subscription Expired',
                                   message: `Your ${websiteUrl} subscription has expired`,
                                   data: {
                                        type: notificationTypes.SUBSCRIPTION,
                                        entityId: subscription.projectId._id.toString()
                                   }
                              })
                         }

                         console.log(
                              `Prepared expiry notification email for ${userEmail} - ${websiteUrl} (expired ${daysPastExpiry} days ago - allowed notification day)`
                         )
                    }
               } else {
                    console.log('No expired BANK_TRANSFER subscriptions found')
               }

               // Send all emails if any
               if (emailsToSend.length > 0) {
                    console.log(`Sending ${emailsToSend.length} subscription notification emails...`)
                    await this.sendBulkEmails(emailsToSend)
               } else {
                    console.log('No subscription notification emails to send today')
               }

               console.log('Subscription notification check completed successfully')
          } catch (error) {
               console.error('Error processing subscription notifications:', error)
               throw error
          }
     }

     // Initialize the cron job service
     initializeService() {
          if (this.isInitialized) {
               console.log('Subscription notification service is already initialized')
               return
          }

          this.startCronJob()
          this.isInitialized = true
     }

     // Start the cron job
     startCronJob() {
          // Schedule to run daily at 12:30 AM UTC
          cron.schedule(
               '30 0 * * *',
               async () => {
                    console.log('Running subscription notification cron job at 12:30 AM UTC')
                    try {
                         await this.processSubscriptionNotifications()
                    } catch (error) {
                         console.error('Cron job failed:', error)
                    }
               },
               {
                    scheduled: true,
                    timezone: 'UTC'
               }
          )

          console.log('✅ Subscription notification cron job scheduled to run daily at 12:30 AM UTC')
     }

     // Manual trigger for testing
     async triggerManually() {
          console.log('🔄 Manually triggering subscription notification check...')
          try {
               await this.processSubscriptionNotifications()
               console.log('✅ Manual subscription notification check completed successfully')
          } catch (error) {
               console.error('❌ Manual trigger failed:', error)
               throw error
          }
     }
}

// Create singleton instance
const subscriptionMailService = new SubscriptionMailService()

// Export initialization method
export const initializeSubscriptionNotifications = () => {
     subscriptionMailService.initializeService()
}

// Export manual trigger method
export const triggerSubscriptionNotifications = async () => {
     await subscriptionMailService.triggerManually()
}

// Also export the service instance if needed
export default subscriptionMailService
