import Subscription from '../model/subscriptionModel.js'
import Project from '../model/projectModel.js'
import stripe from '../config/stripe.js'
import mongoose from 'mongoose'
import enums from '../constant/enums.js'
import quicker from '../util/quicker.js'
import logger from '../util/logger.js'
import projectLogService from '../services/projectLogService.js'

/**
 * Daily Billing Job
 * 1. Card Activation: Charges cards on billing date
 * 2. PAST_DUE: Marks expired subscriptions
 */

export const runDailyBillingJob = async () => {
     logger.info('DAILY_BILLING_JOB_STARTED')

     try {
          // endOfToday: catches subscriptions ending anytime today (for card activation)
          // startOfToday: catches subscriptions expired before today (for PAST_DUE)
          const endOfToday = new Date()
          endOfToday.setHours(23, 59, 59, 999)

          const startOfToday = new Date()
          startOfToday.setHours(0, 0, 0, 0)

          // Find subscriptions with pending cards ending today
          const subscriptionsForCardActivation = await Subscription.find({
               paymentMethod: 'BANK_TRANSFER',
               status: { $in: ['ACTIVE', 'TRIALING'] },
               pendingCardActivation: true,
               currentPeriodEnd: { $lte: endOfToday }
          }).populate('projectId')

          // Find expired subscriptions without pending cards
          const subscriptionsForPastDue = await Subscription.find({
               paymentMethod: 'BANK_TRANSFER',
               status: { $in: ['ACTIVE', 'TRIALING'] },
               pendingCardActivation: { $ne: true },
               currentPeriodEnd: { $lt: startOfToday }
          }).populate('projectId')

          const totalSubscriptions = subscriptionsForCardActivation.length + subscriptionsForPastDue.length

          if (totalSubscriptions === 0) {
               logger.info('DAILY_BILLING_NO_SUBSCRIPTIONS_TO_PROCESS')
               return {
                    success: true,
                    cardActivated: 0,
                    cardFailed: 0,
                    markedPastDue: 0,
                    errors: 0
               }
          }

          logger.info('DAILY_BILLING_SUBSCRIPTIONS_FOUND', {
               meta: {
                    cardActivation: subscriptionsForCardActivation.length,
                    pastDue: subscriptionsForPastDue.length,
                    total: totalSubscriptions
               }
          })

          let cardActivatedCount = 0
          let cardFailedCount = 0
          let markedPastDueCount = 0
          let errorCount = 0

          // Process card activations
          for (const subscription of subscriptionsForCardActivation) {
               const session = await mongoose.startSession()
               session.startTransaction()

               try {
                    const activationResult = await activateCardAndCharge(subscription, session)

                    if (activationResult.success) {
                         cardActivatedCount++
                         await session.commitTransaction()
                    } else {
                         // Card charge failed, mark as PAST_DUE
                         await markSubscriptionAsPastDue(subscription, session)
                         cardFailedCount++
                         await session.commitTransaction()
                    }

                    session.endSession()
               } catch (error) {
                    await session.abortTransaction()
                    session.endSession()

                    logger.error('DAILY_BILLING_CARD_ACTIVATION_ERROR', {
                         meta: {
                              subscriptionId: subscription._id.toString(),
                              error: error.message,
                              stack: error.stack
                         }
                    })
                    errorCount++
               }
          }

          // Mark expired subscriptions as PAST_DUE
          for (const subscription of subscriptionsForPastDue) {
               const session = await mongoose.startSession()
               session.startTransaction()

               try {
                    await markSubscriptionAsPastDue(subscription, session)
                    markedPastDueCount++
                    await session.commitTransaction()
                    session.endSession()
               } catch (error) {
                    await session.abortTransaction()
                    session.endSession()

                    logger.error('DAILY_BILLING_PAST_DUE_ERROR', {
                         meta: {
                              subscriptionId: subscription._id.toString(),
                              error: error.message,
                              stack: error.stack
                         }
                    })
                    errorCount++
               }
          }

          logger.info('DAILY_BILLING_JOB_COMPLETED', {
               meta: {
                    totalProcessed: totalSubscriptions,
                    cardActivated: cardActivatedCount,
                    cardFailed: cardFailedCount,
                    markedPastDue: markedPastDueCount,
                    errors: errorCount
               }
          })

          return {
               success: true,
               cardActivated: cardActivatedCount,
               cardFailed: cardFailedCount,
               markedPastDue: markedPastDueCount,
               errors: errorCount
          }
     } catch (error) {
          logger.error('DAILY_BILLING_JOB_FAILED', {
               meta: {
                    error: error.message,
                    stack: error.stack
               }
          })
          return { success: false, error: error.message }
     }
}

/**
 * Activate card and attempt to charge it
 */
const activateCardAndCharge = async (oldSubscription, session) => {
     try {
          const project = await Project.findById(oldSubscription.projectId)

          if (!project) {
               logger.error('DAILY_BILLING_ACTIVATION_PROJECT_NOT_FOUND', {
                    meta: { subscriptionId: oldSubscription._id.toString() }
               })
               return { success: false, reason: 'PROJECT_NOT_FOUND' }
          }

          // Preserve agreed subscription amount (don't recalculate)
          const subscriptionAmount = oldSubscription.amount

          const price = await stripe.prices.create({
               unit_amount: Math.round(subscriptionAmount * 100),
               currency: project.currency?.toLowerCase() || 'usd',
               product_data: {
                    name: `Subscription for ${project.name}`
               },
               recurring: {
                    interval: enums.BILLING_CYCLE_MAPPINGS[project.billingCycle],
                    interval_count: enums.BILLING_CYCLE_INTERVALS[project.billingCycle]
               }
          })

          const user = await mongoose.model('User').findById(oldSubscription.userId)
          if (!user || !user.stripeCustomerId) {
               logger.error('DAILY_BILLING_ACTIVATION_NO_STRIPE_CUSTOMER', {
                    meta: {
                         subscriptionId: oldSubscription._id.toString(),
                         userId: oldSubscription.userId.toString()
                    }
               })
               return { success: false, reason: 'NO_STRIPE_CUSTOMER' }
          }

          // Don't specify billing_cycle_anchor - Stripe sets it to NOW
          // This prevents "anchor in past" errors from job processing delay

          const stripeSubscription = await stripe.subscriptions.create({
               customer: user.stripeCustomerId,
               items: [{ price: price.id }],
               default_payment_method: oldSubscription.pendingPaymentMethodId,
               proration_behavior: 'none',
               payment_behavior: 'error_if_incomplete',
               metadata: {
                    userId: oldSubscription.userId.toString(),
                    projectId: project._id.toString(),
                    billingCycle: project.billingCycle,
                    amount: subscriptionAmount.toString(),
                    switchedFromBankTransfer: 'true',
                    oldSubscriptionId: oldSubscription._id.toString()
               }
          })

          // Check if payment was successful
          if (stripeSubscription.status !== 'active') {
               logger.warn('DAILY_BILLING_CARD_CHARGE_FAILED', {
                    meta: {
                         subscriptionId: oldSubscription._id.toString(),
                         stripeStatus: stripeSubscription.status
                    }
               })

               await stripe.subscriptions.cancel(stripeSubscription.id)
               return { success: false, reason: 'CARD_CHARGE_FAILED' }
          }

          const subscriptionStatus = stripeSubscription.status.toUpperCase()
          const projectStatus = quicker.mapStripeStatusToProjectStatus(stripeSubscription.status)

          const newSubscription = await Subscription.create(
               [
                    {
                         stripeSubscriptionId: stripeSubscription.id,
                         userId: oldSubscription.userId,
                         projectId: project._id,
                         billingCycle: oldSubscription.billingCycle,
                         amount: subscriptionAmount,
                         status: subscriptionStatus,
                         paymentMethod: 'CARD',
                         paymentMethodId: oldSubscription.pendingPaymentMethodId,
                         currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                         currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
                         billingCycleAnchor: new Date(oldSubscription.nextBillingDate),
                         nextBillingDate: new Date(stripeSubscription.current_period_end * 1000)
                    }
               ],
               { session }
          )

          await Subscription.findByIdAndUpdate(
               oldSubscription._id,
               {
                    status: 'SWITCHED_TO_CARD',
                    canceledAt: new Date(),
                    cancellationReason: 'PAYMENT_METHOD_SWITCH',
                    pendingCardActivation: false
               },
               { session }
          )

          await Project.findByIdAndUpdate(
               project._id,
               {
                    subscription: newSubscription[0]._id,
                    paymentMethod: 'CARD',
                    status: projectStatus
               },
               { session }
          )

          await projectLogService.logPaymentMethodUpdated(project._id, oldSubscription.userId, 'BANK_TRANSFER', 'CARD', { session })

          logger.info('DAILY_BILLING_CARD_ACTIVATED_SUCCESS', {
               meta: {
                    oldSubscriptionId: oldSubscription._id.toString(),
                    newSubscriptionId: newSubscription[0]._id.toString(),
                    projectId: project._id.toString(),
                    stripeSubscriptionId: stripeSubscription.id
               }
          })

          return { success: true }
     } catch (error) {
          logger.error('DAILY_BILLING_CARD_ACTIVATION_ERROR', {
               meta: {
                    subscriptionId: oldSubscription._id.toString(),
                    error: error.message,
                    stack: error.stack
               }
          })
          return { success: false, reason: 'STRIPE_ERROR', error: error.message }
     }
}

/**
 * Mark subscription as PAST_DUE
 */
const markSubscriptionAsPastDue = async (subscription, session) => {
     await Subscription.findByIdAndUpdate(
          subscription._id,
          {
               status: 'PAST_DUE',
               lastPaymentStatus: 'FAILED',
               paymentFailuresCount: (subscription.paymentFailuresCount || 0) + 1,
               lastPaymentAttemptedAt: new Date(),
               pendingCardActivation: false
          },
          { session }
     )

     if (subscription.projectId) {
          await Project.findByIdAndUpdate(subscription.projectId._id, { status: 'PAST_DUE' }, { session })

          logger.info('DAILY_BILLING_MARKED_PAST_DUE', {
               meta: {
                    subscriptionId: subscription._id.toString(),
                    projectId: subscription.projectId._id.toString()
               }
          })
     }
}
