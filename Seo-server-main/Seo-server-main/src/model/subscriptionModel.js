import { model, Schema } from 'mongoose'

const subscriptionSchema = new Schema(
     {
          userId: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true
          },
          stripeSubscriptionId: String,
          paymentMethodId: String,
          billingCycle: {
               type: String,
               enum: ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY'],
               required: true
          },
          billingCycleAnchor: {
               type: Date,
               required: true
          },
          status: {
               type: String,
               enum: ['TRIALING', 'ACTIVE', 'INCOMPLETE', 'INCOMPLETE_EXPIRED', 'PAST_DUE', 'CANCELED', 'SWITCHED_TO_CARD', 'UNPAID', 'PAUSED'],
               default: 'ACTIVE'
          },
          paymentMethod: {
               type: String,
               enum: ['CARD', 'BANK_TRANSFER'],
               default: 'CARD',
               required: true
          },
          manualPaymentVerifiedAt: Date,
          manualPaymentNote: String,

          // Period tracking fields
          currentPeriodStart: Date,
          currentPeriodEnd: Date,
          nextBillingDate: Date,
          // Cancellation-related fields
          canceledAt: Date,
          cancelScheduledAt: Date,
          scheduledCancellationDate: Date,
          cancellationReason: {
               type: String,
               enum: ['USER_REQUEST', 'ADMIN_REQUEST', 'PAYMENT_ISSUE', 'PAYMENT_METHOD_SWITCH', 'OTHER']
          },
          trialStartDate: Date,
          trialEndDate: Date,
          trialDays: {
               type: Number,
               default: 0
          },
          discount: {
               type: Number,
               default: 0
          },
          promoCode: String,
          amount: {
               type: Schema.Types.Decimal128,
               required: true
          },
          lastInvoiceId: String,
          lastPaymentStatus: {
               type: String,
               enum: ['PAID', 'FAILED', 'PENDING']
          },
          lastPaymentAttemptedAt: Date,
          paymentFailuresCount: {
               type: Number,
               default: 0
          },
          // Payment method switch tracking (BANK_TRANSFER -> CARD)
          pendingCardActivation: {
               type: Boolean,
               default: false
          },
          pendingPaymentMethodId: String, // Stripe payment method ID waiting to be activated
          pendingSetupIntentId: String, // Stripe setup intent ID
          pendingPaymentMethodSwitchInitiatedAt: Date // When user initiated the switch
     },
     {
          timestamps: true
     }
)

subscriptionSchema.index({ stripeSubscriptionId: 1 }, { unique: true })
subscriptionSchema.index({ userId: 1 })
subscriptionSchema.index({ projectId: 1 })

const Subscription = model('Subscription', subscriptionSchema)
export default Subscription
