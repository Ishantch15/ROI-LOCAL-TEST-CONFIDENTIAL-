import responseMessage from '../constant/responseMessage.js'
import Subscription from '../model/subscriptionModel.js'
import Project from '../model/projectModel.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import stripe from '../config/stripe.js'

export default {
     // Get all billing details for authenticated user
     getUserBillingDetails: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const { page: pageStr = '1', limit: limitStr = '10' } = req.query

               const page = Math.max(1, parseInt(pageStr) || 1)
               const limit = Math.min(100, Math.max(1, parseInt(limitStr) || 10))
               const skip = (page - 1) * limit

               const aggregationPipeline = [
                    // Match subscriptions for the authenticated user
                    {
                         $match: {
                              userId: userId
                         }
                    },
                    // Join with projects collection to get project data
                    {
                         $lookup: {
                              from: 'projects',
                              localField: 'projectId',
                              foreignField: '_id',
                              as: 'projectData'
                         }
                    },
                    // Project the final fields
                    {
                         $project: {
                              _id: 1,
                              websiteUrl: { $arrayElemAt: ['$projectData.websiteUrl', 0] },
                              projectName: { $arrayElemAt: ['$projectData.name', 0] },
                              paymentMethod: 1,
                              billingCycle: 1,
                              projectId: 1,
                              nextBillingDate: 1,
                              currentPeriodStart: 1,
                              currentPeriodEnd: 1,
                              status: 1,
                              amount: { $toInt: '$amount' },
                              lastPaymentStatus: 1,
                              manualPaymentVerifiedAt: 1,
                              manualPaymentNote: 1,
                              pendingCardActivation: 1,
                              createdAt: 1,
                              updatedAt: 1
                         }
                    },
                    // Sort by nextBillingDate (ascending - earliest first)
                    // Secondary sort by _id ensures stable pagination when dates are equal
                    {
                         $sort: { nextBillingDate: 1, _id: 1 }
                    },
                    { $skip: skip },
                    { $limit: limit }
               ]

               const billingDetails = await Subscription.aggregate(aggregationPipeline)

               // Get total count for pagination
               const totalBillings = await Subscription.countDocuments({ userId: userId })
               const totalPages = Math.ceil(totalBillings / limit)

               const paginationInfo = {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalBillings,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    billingDetails,
                    paginationInfo
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Update payment method from BANK_TRANSFER to CARD (Approach 2: Setup Mode)
     updateUserPaymentMethod: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const userId = req.authenticatedUser._id

               // Validate project ID
               if (!projectId) {
                    return httpError(next, new Error('Project ID is required'), req, 400)
               }

               // Find the project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Verify user owns the project
               if (project.userId.toString() !== userId.toString()) {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 403)
               }

               // Verify current payment method is BANK_TRANSFER
               if (project.paymentMethod !== 'BANK_TRANSFER') {
                    return httpError(next, new Error('Payment method change is only available for projects using bank transfer'), req, 400)
               }

               // Find the active subscription
               const subscription = await Subscription.findOne({
                    projectId: projectId,
                    status: { $in: ['ACTIVE', 'PAST_DUE', 'TRIALING', 'UNPAID'] }
               })

               if (!subscription) {
                    return httpError(next, new Error('No active subscription found for this project'), req, 404)
               }

               // Verify subscription uses bank transfer
               if (subscription.paymentMethod !== 'BANK_TRANSFER') {
                    return httpError(next, new Error('This subscription is not using bank transfer payment'), req, 400)
               }

               // CRITICAL: Only allow ACTIVE or TRIALING subscriptions to switch
               // PAST_DUE subscriptions must clear their dues first
               if (subscription.status === 'PAST_DUE' || subscription.status === 'UNPAID') {
                    return httpError(
                         next,
                         new Error(
                              'Your subscription is past due. Please clear the outstanding payment via bank transfer first, then you can add a card for future auto-payments.'
                         ),
                         req,
                         400
                    )
               }

               if (!['ACTIVE', 'TRIALING'].includes(subscription.status)) {
                    return httpError(next, new Error('Payment method can only be changed for active or trialing subscriptions'), req, 400)
               }

               // Check if already pending card activation
               if (subscription.pendingCardActivation) {
                    return httpError(next, new Error('A payment method switch is already pending for this subscription'), req, 400)
               }

               // Ensure user has Stripe customer ID
               let stripeCustomerId = req.authenticatedUser.stripeCustomerId

               if (!stripeCustomerId || stripeCustomerId === '') {
                    return httpError(next, new Error('Stripe customer ID not found. Please contact support.'), req, 400)
               }

               // Create Stripe Checkout Session in SETUP mode (collect card only, no subscription yet)
               const sessionConfig = {
                    customer: stripeCustomerId,
                    payment_method_types: ['card'],
                    mode: 'setup', // SETUP MODE - Just collect the card
                    success_url: `${process.env.CLIENT_URL}/dashboard/billings?payment_method_switch=success`,
                    cancel_url: `${process.env.CLIENT_URL}/dashboard/billings?payment_method_switch=cancelled`,
                    metadata: {
                         userId: userId.toString(),
                         projectId: projectId.toString(),
                         subscriptionId: subscription._id.toString(),
                         billingCycle: project.billingCycle,
                         amount: project.totalPrice.toString(),
                         switchingFromBankTransfer: 'true'
                    },
                    billing_address_collection: 'required',
                    customer_update: {
                         address: 'auto'
                    },
                    // Pass metadata to setup intent so webhook can access it
                    setup_intent_data: {
                         metadata: {
                              userId: userId.toString(),
                              projectId: projectId.toString(),
                              subscriptionId: subscription._id.toString(),
                              billingCycle: project.billingCycle,
                              amount: project.totalPrice.toString(),
                              switchingFromBankTransfer: 'true'
                         }
                    }
               }

               const session = await stripe.checkout.sessions.create(sessionConfig)

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    checkoutUrl: session.url,
                    sessionId: session.id,
                    setupIntentId: session.setup_intent,
                    message: 'Please complete the card setup. Your card will be charged automatically starting from the next billing date.',
                    billingInfo: {
                         currentPeriodStart: subscription.currentPeriodStart,
                         currentPeriodEnd: subscription.currentPeriodEnd,
                         nextBillingDate: subscription.nextBillingDate,
                         billingCycle: subscription.billingCycle,
                         amount: project.totalPrice,
                         willChargeOn: subscription.nextBillingDate
                    }
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     // Manual trigger for daily billing job (admin/testing)
     manuallyRunDailyBillingJob: async (req, res, next) => {
          try {
               const { runDailyBillingJob } = await import('../jobs/dailyBillingJob.js')

               // Run the unified billing job
               const result = await runDailyBillingJob()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    message: 'Daily billing job triggered successfully',
                    result
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
