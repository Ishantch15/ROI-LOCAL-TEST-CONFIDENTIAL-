import stripe from '../config/stripe.js'
import Project from '../model/projectModel.js'
import Subscription from '../model/subscriptionModel.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import config from '../config/config.js'
import enums from '../constant/enums.js'
import projectLogService from '../services/projectLogService.js'
import mongoose from 'mongoose'
import quicker from '../util/quicker.js'
import User from '../model/userModel.js'
import WebhookEvent from '../model/webhookEventModel.js'
import subscriptionHelpers from '../util/subscriptionHelpers.js'

// Function to map Stripe subscription status to Project status

export default {
     create_checkout_session: async (req, res, next) => {
          const { projectId } = req.params
          const userId = req.authenticatedUser._id

          try {
               const project = await Project.findById(projectId)

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (project.userId.toString() !== userId.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }
               // Check payment method - only allow CARD for Stripe checkout
               if (project.paymentMethod === 'BANK_TRANSFER') {
                    return httpError(
                         next,
                         new Error(
                              'Bank transfer payments must be processed manually. Please contact our admin team or help center to complete your payment through bank transfer.'
                         ),
                         req,
                         400
                    )
               }
               const existingSubscription = await Subscription.findOne({
                    projectId,
                    status: { $in: ['TRIALING', 'ACTIVE', 'PAST_DUE'] }
               })

               if (existingSubscription) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Active subscription')), req, 400)
               }

               await project.calculateTotalPrice()

               const price = await stripe.prices.create({
                    unit_amount: Math.round(project.totalPrice * 100),
                    currency: project.currency?.toLowerCase() || 'usd',
                    product_data: {
                         name: `Subscription for ${project.name}`
                    },
                    recurring: {
                         interval: enums.BILLING_CYCLE_MAPPINGS[project.billingCycle],
                         interval_count: enums.BILLING_CYCLE_INTERVALS[project.billingCycle]
                    }
               })

               // Ensure we have a valid Stripe customer ID before creating the checkout session
               let stripeCustomerId = req.authenticatedUser.stripeCustomerId

               if (!stripeCustomerId || stripeCustomerId === '') {
                    const stripeData = await quicker.createStripeCustomer(req, next, req.authenticatedUser)
                    if (stripeData.raw) {
                         return httpError(next, stripeData, req, stripeData.statusCode)
                    }

                    // Update the user with the new Stripe customer ID
                    await User.findByIdAndUpdate(userId, {
                         stripeCustomerId: stripeData.id
                    })

                    // Use the new Stripe customer ID
                    stripeCustomerId = stripeData.id
               }

               // Create session config object first to make conditionals cleaner
               const sessionConfig = {
                    customer: stripeCustomerId,
                    payment_method_types: ['card'],
                    line_items: [
                         {
                              price: price.id,
                              quantity: 1
                         }
                    ],
                    mode: 'subscription',
                    success_url: `${process.env.CLIENT_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
                    cancel_url: `${process.env.CLIENT_URL}/subscription/failed?session_id={CHECKOUT_SESSION_ID}`,
                    metadata: {
                         userId: userId.toString(),
                         projectId,
                         billingCycle: project.billingCycle,
                         amount: project.totalPrice,
                         wantTrial: project.wantTrial
                    },
                    subscription_data: {
                         metadata: {
                              userId: userId.toString(),
                              projectId: projectId.toString(),
                              billingCycle: project.billingCycle,
                              amount: project.totalPrice,
                              wantTrial: project.wantTrial
                         },
                         trial_period_days: project.wantTrial ? config.TRIAL_DAYS : undefined,
                         trial_settings: project.wantTrial
                              ? {
                                     end_behavior: {
                                          missing_payment_method: 'cancel'
                                     }
                                }
                              : undefined
                    },
                    payment_method_collection: 'always',
                    billing_address_collection: 'required',
                    customer_update: {
                         address: 'auto'
                    }
               }

               const session = await stripe.checkout.sessions.create(sessionConfig)

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { id: session.id, url: session.url })
          } catch (err) {
               return httpError(next, err, req)
          }
     },
     get_checkout_session_details: async (req, res, next) => {
          const { session_id } = req.query

          try {
               if (!session_id) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Session ID')), req, 400)
               }

               const session = await stripe.checkout.sessions.retrieve(session_id, {
                    expand: ['payment_intent']
               })

               const paymentDetails = {
                    amount: session.amount_total / 100,
                    currency: session.currency,
                    transactionId: session.subscription,
                    status: session.payment_status,
                    customerEmail: session.customer_details?.email,
                    projectId: session.metadata?.projectId,
                    billingCycle: session.metadata?.billingCycle,
                    trialEnd: session.metadata?.trialEndDate ? new Date(session.metadata.trialEndDate) : null,
                    isTrialActive: Boolean(session.metadata?.wantTrial)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, paymentDetails)
          } catch (err) {
               return httpError(next, err, req)
          }
     },

     create_portal_session: async (req, res, next) => {
          try {
               const portalSession = await stripe.billingPortal.sessions.create({
                    customer: req.authenticatedUser.stripeCustomerId,
                    return_url: `${process.env.CLIENT_URL}/dashboard`,
                    configuration: config.STRIPE_PORTAL_CONFIGURATION_ID
               })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { url: portalSession.url })
          } catch (err) {
               return httpError(next, err, req)
          }
     },

     get_user_subscriptions: async (req, res, next) => {
          try {
               const subscriptions = await Subscription.find({
                    userId: req.authenticatedUser._id
               }).populate('projectId')

               const detailedSubscriptions = await Promise.all(
                    subscriptions.map(async (sub) => {
                         if (sub.stripeSubscriptionId) {
                              const stripeSub = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId, {
                                   expand: ['default_payment_method']
                              })

                              return {
                                   ...sub.toObject(),
                                   paymentMethod: stripeSub.default_payment_method,
                                   currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
                                   nextBillingDate: new Date(stripeSub.current_period_end * 1000),
                                   trialEnd: sub.trialEndDate,
                                   isTrialActive: sub.status === 'TRIALING'
                              }
                         }
                         return sub
                    })
               )

               return httpResponse(req, res, 200, responseMessage.SUCCESS, detailedSubscriptions)
          } catch (err) {
               return httpError(next, err, req)
          }
     },

     cancel_subscription: async (req, res, next) => {
          const { subscriptionId } = req.params

          try {
               const subscription = await Subscription.findById(subscriptionId)

               if (!subscription) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Subscription')), req, 404)
               }

               if (subscription.userId.toString() !== req.authenticatedUser._id.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               await stripe.subscriptions.cancel(subscription.stripeSubscriptionId)

               const updateData = {
                    status: 'CANCELED',
                    canceledAt: new Date(),
                    cancellationReason: 'USER_REQUEST'
               }

               await Subscription.findByIdAndUpdate(subscriptionId, updateData)

               await Project.findByIdAndUpdate(subscription.projectId, {
                    status: 'CANCELED',
                    subscription: null
               })

               return httpResponse(req, res, 200, responseMessage.SUCCESS)
          } catch (err) {
               return httpError(next, err, req)
          }
     },

     // Verify recurring bank transfer payment
     verifyRecurringPayment: async (req, res, next) => {
          const { projectId } = req.params
          const { manualPaymentNote } = req.body

          try {
               // Validate project ID
               if (!projectId) {
                    return httpError(next, new Error('Project ID is required'), req, 400)
               }
               // Find the project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Verify project uses bank transfer
               if (project.paymentMethod !== 'BANK_TRANSFER') {
                    return httpError(next, new Error('This project is not configured for bank transfer payments'), req, 400)
               }

               // Find the active subscription for this project
               const subscription = await Subscription.findOne({
                    projectId: projectId,
                    status: { $in: ['ACTIVE', 'PAST_DUE', 'TRIALING'] }
               }).populate('projectId')

               if (!subscription) {
                    return httpError(next, new Error('No active subscription found for this project'), req, 404)
               }

               // Verify subscription uses bank transfer
               if (subscription.paymentMethod !== 'BANK_TRANSFER') {
                    return httpError(next, new Error('This subscription is not configured for bank transfer payments'), req, 400)
               }

               const dbSession = await mongoose.startSession()
               dbSession.startTransaction()

               try {
                    const now = new Date()

                    // Calculate next period dates using the current nextBillingDate as the starting point
                    const nextPeriodDates = subscriptionHelpers.calculateNextPeriodFromBillingDate(
                         subscription.billingCycle,
                         subscription.nextBillingDate
                    )

                    // Update subscription with new period and payment info
                    const subscriptionUpdates = {
                         currentPeriodStart: nextPeriodDates.currentPeriodStart,
                         currentPeriodEnd: nextPeriodDates.currentPeriodEnd,
                         nextBillingDate: nextPeriodDates.nextBillingDate,
                         lastPaymentStatus: 'PAID',
                         manualPaymentVerifiedAt: now,
                         manualPaymentNote:
                              manualPaymentNote || `Recurring bank transfer payment verified by admin on ${now.toISOString().split('T')[0]}`,
                         paymentFailuresCount: 0
                    }

                    // Handle trial to active transition
                    if (subscription.status === 'TRIALING' && subscription.trialEndDate && now >= new Date(subscription.trialEndDate)) {
                         subscriptionUpdates.status = 'ACTIVE'

                         await Project.findByIdAndUpdate(
                              projectId,
                              {
                                   status: 'ONGOING'
                              },
                              { session: dbSession }
                         )
                    } else if (subscription.status === 'PAST_DUE') {
                         subscriptionUpdates.status = 'ACTIVE'

                         await Project.findByIdAndUpdate(
                              projectId,
                              {
                                   status: 'ONGOING'
                              },
                              { session: dbSession }
                         )
                    }

                    await Subscription.findByIdAndUpdate(subscription._id, subscriptionUpdates, { session: dbSession })

                    // Log the payment
                    await projectLogService.logPaymentDone(projectId, subscription.userId, subscription.amount, { session: dbSession })

                    await dbSession.commitTransaction()
                    dbSession.endSession()

                    const updatedSubscription = await Subscription.findById(subscription._id).populate('projectId')

                    return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                         message: 'Recurring bank transfer payment verified successfully',
                         project: {
                              id: projectId,
                              name: project.name,
                              status: updatedSubscription.status === 'TRIALING' ? 'TRIALING' : 'ONGOING'
                         },
                         subscription: updatedSubscription,
                         nextBillingDate: nextPeriodDates.nextBillingDate,
                         paymentAmount: subscription.amount,
                         periodInfo: {
                              currentPeriodStart: nextPeriodDates.currentPeriodStart,
                              currentPeriodEnd: nextPeriodDates.currentPeriodEnd,
                              billingCycleAnchor: subscription.billingCycleAnchor,
                              previousPeriodStart: subscription.currentPeriodStart,
                              previousPeriodEnd: subscription.currentPeriodEnd,
                              previousNextBillingDate: subscription.nextBillingDate
                         }
                    })
               } catch (error) {
                    await dbSession.abortTransaction()
                    dbSession.endSession()
                    return httpError(next, error, req, 500)
               }
          } catch (err) {
               return httpError(next, err, req)
          }
     },

     webhook: async (req, res, next) => {
          const sig = req.headers['stripe-signature']
          const endpointSecret = config.STRIPE_WEBHOOK_SECRET

          let event
          try {
               event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret)
          } catch (err) {
               return httpError(next, err, req)
          }

          try {
               const { type, data } = event

               const existingEvent = await WebhookEvent.findOne({
                    eventId: event.id
               })

               if (existingEvent) {
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                         message: 'Event already processed',
                         eventType: type
                    })
               }

               await WebhookEvent.create({
                    eventId: event.id,
                    eventType: type,
                    objectId: data.object.id,
                    processedAt: new Date()
               })

               switch (type) {
                    case 'checkout.session.completed': {
                         const checkoutSession = data.object

                         if (checkoutSession.mode !== 'subscription') {
                              return httpResponse(req, res, 200, responseMessage.NON_SUBSCRIPTION_CHECKOUT)
                         }

                         const metadata = checkoutSession.metadata

                         if (!metadata?.projectId) {
                              return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
                         }

                         const existingSubscription = await Subscription.findOne({
                              stripeSubscriptionId: checkoutSession.subscription
                         })

                         if (existingSubscription) {
                              return httpResponse(req, res, 200, responseMessage.ALREADY_EXISTS('Subscription'))
                         }

                         const stripeSubscription = await stripe.subscriptions.retrieve(checkoutSession.subscription, {
                              expand: ['default_payment_method', 'latest_invoice']
                         })

                         const recheckSubscription = await Subscription.findOne({
                              stripeSubscriptionId: checkoutSession.subscription
                         })

                         if (recheckSubscription) {
                              return httpResponse(req, res, 200, responseMessage.ALREADY_EXISTS('Subscription'))
                         }

                         if (stripeSubscription.status === 'incomplete_expired') {
                              return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_PAYMENT_EXPIRED)
                         }

                         if (stripeSubscription.status !== 'active' && stripeSubscription.status !== 'trialing') {
                              return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_NOT_ACTIVE)
                         }

                         const dbSession = await mongoose.startSession()
                         dbSession.startTransaction()

                         try {
                              // Check if this is a payment method switch from BANK_TRANSFER to CARD
                              const isSwitchingFromBankTransfer = metadata.switchingFromBankTransfer === 'true'
                              let oldSubscription = null

                              if (isSwitchingFromBankTransfer && metadata.oldSubscriptionId) {
                                   // Find and validate the old subscription
                                   oldSubscription = await Subscription.findById(metadata.oldSubscriptionId).session(dbSession)

                                   if (oldSubscription && oldSubscription.paymentMethod === 'BANK_TRANSFER') {
                                        // Update old subscription status to CANCELED
                                        await Subscription.findByIdAndUpdate(
                                             metadata.oldSubscriptionId,
                                             {
                                                  status: 'SWITCHED_TO_CARD',
                                                  canceledAt: new Date(),
                                                  cancellationReason: 'PAYMENT_METHOD_SWITCH'
                                             },
                                             { session: dbSession }
                                        )
                                   }
                              }

                              const trialData = {}
                              if (stripeSubscription.status === 'trialing' && stripeSubscription.trial_start && stripeSubscription.trial_end) {
                                   trialData.trialStartDate = new Date(stripeSubscription.trial_start * 1000)
                                   trialData.trialEndDate = new Date(stripeSubscription.trial_end * 1000)
                                   trialData.trialDays = Math.round((stripeSubscription.trial_end - stripeSubscription.trial_start) / 86400)
                              }

                              const subscriptionStatus = stripeSubscription.status.toUpperCase()
                              const projectStatus = quicker.mapStripeStatusToProjectStatus(stripeSubscription.status)
                              const billingCycleAnchor = new Date(stripeSubscription.current_period_start * 1000)

                              const finalCheck = await Subscription.findOne({ stripeSubscriptionId: stripeSubscription.id }, null, {
                                   session: dbSession
                              })

                              if (finalCheck) {
                                   await dbSession.abortTransaction()
                                   dbSession.endSession()
                                   return httpResponse(req, res, 200, responseMessage.ALREADY_EXISTS('Subscription'))
                              }

                              const newSubscription = await Subscription.create(
                                   [
                                        {
                                             stripeSubscriptionId: stripeSubscription.id,
                                             userId: metadata.userId,
                                             projectId: metadata.projectId,
                                             billingCycle: metadata.billingCycle,
                                             amount: parseFloat(metadata.amount || 0),
                                             status: subscriptionStatus,
                                             paymentMethod: 'CARD', // Always CARD for Stripe subscriptions
                                             paymentMethodId: stripeSubscription.default_payment_method?.id,
                                             currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                                             currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
                                             billingCycleAnchor,
                                             nextBillingDate: new Date(stripeSubscription.current_period_end * 1000),
                                             initialBillingDate: new Date(stripeSubscription.start_date * 1000),
                                             lastInvoiceId: stripeSubscription.latest_invoice?.id,
                                             lastPaymentStatus: subscriptionStatus === 'ACTIVE' ? 'PAID' : null,
                                             ...trialData
                                        }
                                   ],
                                   { session: dbSession }
                              )

                              // Update project with new subscription and payment method
                              const projectUpdateData = {
                                   subscription: newSubscription[0]._id,
                                   status: projectStatus,
                                   paymentMethod: 'CARD', // Update payment method to CARD
                                   ...trialData
                              }

                              await Project.findByIdAndUpdate(metadata.projectId, projectUpdateData, { session: dbSession })

                              if (subscriptionStatus === 'ACTIVE' && stripeSubscription.latest_invoice) {
                                   await projectLogService.logPaymentDone(
                                        metadata.projectId,
                                        metadata.userId,
                                        stripeSubscription.latest_invoice.amount_paid / 100,
                                        { session: dbSession }
                                   )
                              }

                              // Log payment method switch if applicable
                              if (isSwitchingFromBankTransfer) {
                                   await projectLogService.logPaymentMethodUpdated(metadata.projectId, metadata.userId, 'BANK_TRANSFER', 'CARD', {
                                        session: dbSession
                                   })
                              }

                              await dbSession.commitTransaction()
                              dbSession.endSession()
                         } catch (error) {
                              await dbSession.abortTransaction()
                              dbSession.endSession()
                              return httpError(next, error, req, 500)
                         }

                         return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_CREATED)
                    }

                    case 'invoice.payment_succeeded': {
                         const invoice = data.object

                         if (!invoice.subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const subscription = await Subscription.findOne({
                              stripeSubscriptionId: invoice.subscription
                         })

                         if (!subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const nextPeriodEnd = new Date(invoice.lines.data[0].period.end * 1000)

                         const updates = {
                              lastInvoiceId: invoice.id,
                              lastPaymentStatus: 'PAID',
                              lastPaymentAttemptedAt: new Date(invoice.created * 1000),
                              paymentFailuresCount: 0,
                              currentPeriodEnd: nextPeriodEnd,
                              nextBillingDate: nextPeriodEnd
                         }

                         if (subscription.status === 'TRIALING' && subscription.trialEndDate && new Date() >= new Date(subscription.trialEndDate)) {
                              updates.status = 'ACTIVE'

                              await Project.findByIdAndUpdate(subscription.projectId, {
                                   status: 'ONGOING'
                              })
                         } else if (subscription.status !== 'TRIALING') {
                              updates.status = 'ACTIVE'
                         }

                         await Subscription.findOneAndUpdate({ stripeSubscriptionId: invoice.subscription }, updates)

                         await projectLogService.logPaymentDone(subscription.projectId, subscription.userId, invoice.amount_paid / 100)

                         return httpResponse(req, res, 200, responseMessage.PAYMENT_RECEIVED)
                    }

                    case 'invoice.payment_failed': {
                         const invoice = data.object

                         if (!invoice.subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const subscription = await Subscription.findOne({
                              stripeSubscriptionId: invoice.subscription
                         })

                         if (!subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const updatedFailuresCount = subscription.paymentFailuresCount + 1
                         let newStatus = subscription.status

                         if (subscription.status !== 'TRIALING') {
                              if (updatedFailuresCount >= 7) {
                                   await stripe.subscriptions.update(invoice.subscription, {
                                        cancel_at_period_end: true
                                   })
                                   newStatus = 'CANCELED'
                              } else if (updatedFailuresCount > 0) {
                                   newStatus = 'PAST_DUE'
                              }
                         }

                         await Subscription.findOneAndUpdate(
                              { stripeSubscriptionId: invoice.subscription },
                              {
                                   lastInvoiceId: invoice.id,
                                   lastPaymentStatus: 'FAILED',
                                   lastPaymentAttemptedAt: new Date(invoice.created * 1000),
                                   paymentFailuresCount: updatedFailuresCount,
                                   status: newStatus
                              }
                         )

                         const projectStatus = quicker.mapStripeStatusToProjectStatus(newStatus.toLowerCase())
                         await Project.findByIdAndUpdate(subscription.projectId, {
                              status: projectStatus
                         })

                         await projectLogService.logPaymentFailed(
                              subscription.projectId,
                              subscription.userId,
                              invoice.amount_due / 100,
                              updatedFailuresCount
                         )

                         return httpResponse(req, res, 200, responseMessage.PAYMENT_FAILED)
                    }

                    case 'customer.subscription.updated': {
                         const subscriptionObject = data.object
                         const dbSubscription = await Subscription.findOne({
                              stripeSubscriptionId: subscriptionObject.id
                         })

                         if (subscriptionObject.status === 'incomplete_expired' && dbSubscription) {
                              await Project.findByIdAndUpdate(dbSubscription.projectId, {
                                   subscription: null,
                                   status: 'PENDING'
                              })

                              await Subscription.findByIdAndDelete(dbSubscription._id)

                              return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_PAYMENT_EXPIRED)
                         }

                         if (!dbSubscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const newStatus = subscriptionObject.status.toUpperCase()

                         const updates = {
                              status: newStatus
                         }

                         if (dbSubscription.status === 'TRIALING' && newStatus !== 'TRIALING') {
                              updates.trialEndDate = new Date()
                         }

                         if (subscriptionObject.current_period_start && subscriptionObject.current_period_end) {
                              const periodStartChanged =
                                   new Date(subscriptionObject.current_period_start * 1000).getTime() !==
                                   new Date(dbSubscription.currentPeriodStart).getTime()

                              if (periodStartChanged) {
                                   updates.currentPeriodStart = new Date(subscriptionObject.current_period_start * 1000)
                                   updates.currentPeriodEnd = new Date(subscriptionObject.current_period_end * 1000)
                                   updates.nextBillingDate = new Date(subscriptionObject.current_period_end * 1000)
                              }
                         }

                         if (subscriptionObject.cancel_at_period_end && dbSubscription.status !== 'PENDING_CANCELLATION') {
                              updates.status = 'PENDING_CANCELLATION'
                              updates.cancelScheduledAt = new Date()
                              updates.scheduledCancellationDate = new Date(subscriptionObject.cancel_at * 1000)
                         }

                         if (!subscriptionObject.cancel_at_period_end && dbSubscription.status === 'PENDING_CANCELLATION') {
                              updates.cancelScheduledAt = null
                              updates.scheduledCancellationDate = null
                         }

                         await Subscription.findOneAndUpdate({ stripeSubscriptionId: subscriptionObject.id }, updates)

                         if (newStatus === 'PENDING_CANCELLATION') {
                              await Project.findByIdAndUpdate(dbSubscription.projectId, {
                                   status: 'ONGOING'
                              })
                         } else {
                              const projectStatus = quicker.mapStripeStatusToProjectStatus(subscriptionObject.status)
                              await Project.findByIdAndUpdate(dbSubscription.projectId, {
                                   status: projectStatus
                              })
                         }

                         return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_STATUS_UPDATED)
                    }

                    case 'customer.subscription.deleted': {
                         const subscriptionObject = data.object
                         const subscription = await Subscription.findOne({
                              stripeSubscriptionId: subscriptionObject.id
                         })

                         if (!subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         await Subscription.findOneAndUpdate(
                              { stripeSubscriptionId: subscriptionObject.id },
                              {
                                   status: 'CANCELED',
                                   canceledAt: new Date(subscriptionObject.canceled_at * 1000),
                                   cancellationReason:
                                        subscriptionObject.cancellation_details?.reason === 'payment_failure' ? 'PAYMENT_ISSUE' : 'USER_REQUEST'
                              }
                         )

                         await Project.findByIdAndUpdate(subscription.projectId, {
                              status: 'CANCELED',
                              subscription: null
                         })

                         await projectLogService.logSubscriptionCancelled(
                              subscription.projectId,
                              subscription.userId,
                              subscriptionObject.cancellation_details?.reason || 'USER_REQUEST'
                         )

                         return httpResponse(req, res, 200, responseMessage.SUCCESS)
                    }

                    case 'customer.subscription.resumed': {
                         const subscriptionObject = data.object

                         const subscription = await Subscription.findOne({
                              stripeSubscriptionId: subscriptionObject.id
                         })

                         if (!subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const newStatus = subscriptionObject.status.toUpperCase()

                         await Subscription.findOneAndUpdate(
                              { stripeSubscriptionId: subscriptionObject.id },
                              {
                                   status: newStatus,
                                   cancelScheduledAt: null,
                                   scheduledCancellationDate: null
                              }
                         )

                         const projectStatus = quicker.mapStripeStatusToProjectStatus(subscriptionObject.status)

                         await Project.findByIdAndUpdate(subscription.projectId, {
                              status: projectStatus
                         })

                         return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_RESUMED)
                    }

                    case 'customer.subscription.paused': {
                         const subscriptionObject = data.object

                         const subscription = await Subscription.findOne({
                              stripeSubscriptionId: subscriptionObject.id
                         })

                         if (!subscription) {
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         await Subscription.findOneAndUpdate(
                              { stripeSubscriptionId: subscriptionObject.id },
                              {
                                   status: 'PAUSED'
                              }
                         )

                         await Project.findByIdAndUpdate(subscription.projectId, {
                              status: 'PAUSED'
                         })

                         return httpResponse(req, res, 200, responseMessage.SUBSCRIPTION_PAUSED)
                    }

                    // Handle setup intent completion (when user adds card for payment method switch)
                    case 'setup_intent.succeeded': {
                         const setupIntent = data.object

                         // Get the checkout session metadata from the setup intent
                         if (!setupIntent.metadata || !setupIntent.metadata.subscriptionId) {
                              // Not a payment method switch, just a regular card setup
                              return httpResponse(req, res, 200, responseMessage.SUCCESS)
                         }

                         const metadata = setupIntent.metadata

                         try {
                              // Find the subscription
                              const subscription = await Subscription.findById(metadata.subscriptionId)

                              if (!subscription) {
                                   return httpError(next, new Error('Subscription not found'), req, 404)
                              }

                              // Verify it's a BANK_TRANSFER subscription
                              if (subscription.paymentMethod !== 'BANK_TRANSFER') {
                                   return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                                        message: 'Subscription is not using bank transfer'
                                   })
                              }

                              // Update subscription with pending payment method info
                              await Subscription.findByIdAndUpdate(metadata.subscriptionId, {
                                   pendingCardActivation: true,
                                   pendingPaymentMethodId: setupIntent.payment_method,
                                   pendingSetupIntentId: setupIntent.id,
                                   pendingPaymentMethodSwitchInitiatedAt: new Date()
                              })

                              // Log card addition for future activation
                              const project = await Project.findById(subscription.projectId)
                              if (project) {
                                   await projectLogService.logPaymentMethodUpdated(
                                        subscription.projectId,
                                        subscription.userId,
                                        'BANK_TRANSFER',
                                        'CARD (Pending)'
                                   )
                              }

                              return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                                   message: 'Payment method stored successfully. Will be activated on next billing date.'
                              })
                         } catch (error) {
                              return httpError(next, error, req)
                         }
                    }

                    default:
                         return httpResponse(req, res, 200, responseMessage.UNHANDLED_EVENT(type))
               }
          } catch (err) {
               try {
                    await WebhookEvent.create({
                         eventId: event.id,
                         eventType: event.type,
                         objectId: event.data.object.id,
                         processedAt: new Date(),
                         error: err.message,
                         errorStack: err.stack
                    })
               } catch {
                    // Silent fail on logging error
               }

               return httpError(next, err, req)
          }
     }
}
