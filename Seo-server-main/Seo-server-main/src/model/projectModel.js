import { model, Schema } from 'mongoose'
import enums from '../constant/enums.js'

// Define nested schemas without _id
const selectedItemSchema = new Schema(
     {
          item: {
               type: Schema.Types.ObjectId,
               ref: 'ActivityServiceItem',
               required: true
          },
          quantity: {
               type: Number,
               required: true,
               min: 1,
               default: 1
          }
     },
     { _id: false }
)

const subCategorySchema = new Schema(
     {
          subCategory: {
               type: Schema.Types.ObjectId,
               ref: 'SubCategory'
          },
          selectedItems: [selectedItemSchema]
     },
     { _id: false }
)

const activityCategorySchema = new Schema(
     {
          category: {
               type: Schema.Types.ObjectId,
               ref: 'Category'
          },
          subCategories: [subCategorySchema]
     },
     { _id: false }
)

const selectedServiceSchema = new Schema(
     {
          service: {
               type: Schema.Types.ObjectId,
               ref: 'Service',
               required: true
          },
          defaultCategories: [
               {
                    type: Schema.Types.ObjectId,
                    ref: 'Category'
               }
          ],
          activityCategories: [activityCategorySchema]
     },
     { _id: false }
)

const projectSchema = new Schema(
     {
          name: {
               type: String,
               trim: true
          },
          websiteUrl: {
               type: String,
               required: true,
               trim: true
          },
          focusKeywords: [
               {
                    type: String,
                    required: true,
                    trim: true
               }
          ],
          targetKeywords: [
               {
                    name: {
                         type: String,
                         required: true,
                         trim: true
                    },
                    position: {
                         type: Number,
                         required: true,
                         min: 1
                    },
                    volume: {
                         type: Number,
                         min: 1
                    },
                    url: {
                         type: String,
                         trim: true
                    },
                    updatedAt: {
                         type: Date,
                         default: Date.now
                    },
                    _id: false
               }
          ],
          targetLocations: [
               {
                    type: String,
                    required: true,
                    trim: true
               }
          ],
          competitorWebsites: [
               {
                    type: String,
                    trim: true
               }
          ],
          isGoogleAnalyticsInstalled: {
               type: Boolean,
               default: false,
               required: true
          },
          hasDoneSeoBefore: {
               type: Boolean,
               default: false,
               required: true
          },
          domainMetrics: {
               type: 'Mixed',
               _id: false
          },
          status: {
               type: String,
               enum: ['TRIALING', 'ONGOING', 'PENDING', 'CANCELED', 'PAST_DUE', 'UNPAID', 'PAUSED'],
               default: 'PENDING'
          },
          kickedOff: {
               type: Boolean,
               default: false
          },
          kickedOffAt: Date,
          subscription: {
               type: Schema.Types.ObjectId,
               ref: 'Subscription'
          },
          userId: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          billingCycle: {
               type: String,
               enum: ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY'],
               required: true
          },
          selectedServices: [selectedServiceSchema],
          completedDefaultActivities: {
               type: [String],
               default: []
          },
          stripePriceId: String,
          totalPrice: {
               type: Number,
               default: 0
          },
          currency: {
               type: String,
               enum: ['USD', 'INR'],
               default: 'USD'
          },
          paymentMethod: {
               type: String,
               enum: ['CARD', 'BANK_TRANSFER'],
               default: 'CARD'
          },
          isPreConfigured: {
               type: Boolean,
               default: false
          },
          preConfiguredService: {
               type: Schema.Types.ObjectId,
               ref: 'PreConfiguredService'
          },
          // Discount and Coupon fields
          appliedCoupon: {
               type: Schema.Types.ObjectId,
               ref: 'Coupon'
          },
          appliedDiscount: {
               type: Schema.Types.ObjectId,
               ref: 'Discount'
          },
          couponDiscountAmount: {
               type: Number,
               default: 0
          },
          planDiscountAmount: {
               type: Number,
               default: 0
          },
          wantTrial: {
               type: Boolean,
               default: false
          },
          trialStartDate: Date,
          trialEndDate: Date,
          trialDays: {
               type: Number,
               default: 0
          },
          // Team member assignments
          manager: {
               user: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               assignedAt: { type: Date },
               assignedBy: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               status: {
                    type: String,
                    enum: ['active', 'inactive']
               }
          },
          teamLead: {
               user: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               assignedAt: { type: Date },
               assignedBy: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               status: {
                    type: String,
                    enum: ['active', 'inactive']
               }
          },
          executive: {
               user: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               assignedAt: { type: Date },
               assignedBy: {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
               },
               status: {
                    type: String,
                    enum: ['active', 'inactive']
               }
          },
          googleAnalyticsProperty: {
               accountId: { type: String },
               propertyId: { type: String },
               propertyName: { type: String },
               email: { type: String }
          },
          googleAnalyticsAuth: {
               accessToken: { type: String, select: false },
               refreshToken: { type: String, select: false },
               expiryDate: { type: Number, select: false },
               email: { type: String }
          },

          // Google Search Console Integration
          googleSearchConsoleProperty: {
               siteUrl: { type: String },
               verified: { type: Boolean, default: false },
               email: { type: String }
          },
          googleConsoleAuth: {
               accessToken: { type: String, select: false },
               refreshToken: { type: String, select: false },
               expiryDate: { type: Number, select: false },
               email: { type: String }
          },

          // Google My Business Integration
          googleBusinessProperty: {
               accountId: { type: String },
               locationId: { type: String },
               businessName: { type: String },
               email: { type: String },
               place_id: { type: String }
          },
          googleBusinessAuth: {
               accessToken: { type: String, select: false },
               refreshToken: { type: String, select: false },
               expiryDate: { type: Number, select: false },
               email: { type: String }
          }
     },
     {
          timestamps: true
     }
)

projectSchema.pre('save', async function (next) {
     try {
          if ((this.isModified('selectedServices') || this.isNew) && this.selectedServices?.length > 0) {
               const servicePromises = this.selectedServices.map((serviceObj) => model('Service').findById(serviceObj.service).select('name'))

               const services = await Promise.all(servicePromises)
               const serviceNames = services.filter((service) => service && service.name).map((service) => service.name)

               if (serviceNames.length > 0) {
                    this.name = serviceNames.join(' + ')
               }
          }
          next()
     } catch (error) {
          next(error)
     }
})

projectSchema.methods.calculateTotalPrice = async function (session = null) {
     // If this is a pre-configured service, use its totalAmount directly
     if (this.isPreConfigured && this.preConfiguredService) {
          // Fetch the pre-configured service to get its total amount
          const preConfigService = await model('PreConfiguredService')
               .findById(this.preConfiguredService)
               .select('totalAmount totalAmountInInr')
               .lean()

          if (preConfigService) {
               // Select the appropriate price based on currency
               let total = this.currency === 'INR' ? preConfigService.totalAmountInInr || preConfigService.totalAmount : preConfigService.totalAmount

               // Apply billing cycle multiplier even for pre-configured services
               const billingCycle = this.billingCycle
               const cycleType = enums.BILLING_CYCLE_MAPPINGS[billingCycle]
               const interval = enums.BILLING_CYCLE_INTERVALS[billingCycle]

               // Apply billing cycle multiplier
               total = cycleType === 'year' ? total * 12 : total
               total = total * interval

               this.totalPrice = total

               if (session) {
                    await this.save({ session })
               } else {
                    await this.save()
               }

               return this.totalPrice
          }
     }

     // For non-preconfigured services, proceed with normal calculation
     await this.populate([
          {
               path: 'selectedServices.defaultCategories',
               select: 'name type totalPrice totalPriceInInr'
          },
          {
               path: 'selectedServices.activityCategories.subCategories.selectedItems.item',
               select: 'name description price priceInInr'
          },
          {
               path: 'appliedCoupon',
               select: 'code name discountPercentage validUntil isActive'
          },
          {
               path: 'appliedDiscount',
               select: 'type name discountPercentage isActive'
          }
     ])

     let total = 0

     // Check if using INR or USD
     const useInr = this.currency === 'INR'

     // Calculate base price from services
     for (const service of this.selectedServices) {
          // Sum default categories prices
          if (service.defaultCategories?.length > 0) {
               for (const category of service.defaultCategories) {
                    if (useInr && category?.totalPriceInInr) {
                         total += Number(category.totalPriceInInr)
                    } else if (category?.totalPrice) {
                         total += Number(category.totalPrice)
                    }
               }
          }

          // Sum activity items prices
          if (service.activityCategories?.length > 0) {
               for (const activityCat of service.activityCategories) {
                    if (activityCat.subCategories?.length > 0) {
                         for (const subCat of activityCat.subCategories) {
                              if (subCat.selectedItems?.length > 0) {
                                   for (const selectedItem of subCat.selectedItems) {
                                        if (useInr && selectedItem.item?.priceInInr) {
                                             total += Number(selectedItem.item.priceInInr) * Number(selectedItem.quantity)
                                        } else if (selectedItem.item?.price) {
                                             total += Number(selectedItem.item.price) * Number(selectedItem.quantity)
                                        }
                                   }
                              }
                         }
                    }
               }
          }
     }

     const billingCycle = this.billingCycle
     const cycleType = enums.BILLING_CYCLE_MAPPINGS[billingCycle]
     const interval = enums.BILLING_CYCLE_INTERVALS[billingCycle]

     // Apply billing cycle multiplier
     total = cycleType === 'year' ? total * 12 : total
     total = total * interval

     // Reset discount amounts
     this.planDiscountAmount = 0
     this.couponDiscountAmount = 0

     // Only apply discounts if not a pre-configured service
     if (!this.isPreConfigured) {
          // Apply plan discount if applicable (for non-monthly plans)
          if (billingCycle !== 'MONTHLY' && this.appliedDiscount?.isActive) {
               this.planDiscountAmount = (total * this.appliedDiscount.discountPercentage) / 100
               total -= this.planDiscountAmount
          }

          // Apply coupon discount if available and active (only for monthly plans)
          if (billingCycle === 'MONTHLY' && this.appliedCoupon) {
               const now = new Date()
               if (this.appliedCoupon.isActive && new Date(this.appliedCoupon.validUntil) > now) {
                    this.couponDiscountAmount = (total * this.appliedCoupon.discountPercentage) / 100
                    total -= this.couponDiscountAmount
               } else {
                    // If coupon is expired or inactive, remove it
                    this.appliedCoupon = null
                    this.couponDiscountAmount = 0
               }
          }
     }

     this.totalPrice = total

     if (session) {
          await this.save({ session })
     } else {
          await this.save()
     }

     return total
}
// Update applyCoupon method
projectSchema.methods.applyCoupon = async function (couponId, session = null) {
     // Check if this is a pre-configured service
     if (this.isPreConfigured) {
          throw new Error('Coupons cannot be applied to pre-configured service packages')
     }

     if (this.billingCycle !== 'MONTHLY') {
          throw new Error('Coupons can only be applied to monthly billing cycles')
     }

     // Remove any existing plan discount
     this.appliedDiscount = null
     this.planDiscountAmount = 0

     // Set the new coupon
     this.appliedCoupon = couponId

     // Recalculate total price
     await this.calculateTotalPrice(session)
}

// Update applyPlanDiscount method
projectSchema.methods.applyPlanDiscount = async function (discountId, session = null) {
     // Check if this is a pre-configured service
     if (this.isPreConfigured) {
          throw new Error('Discounts cannot be applied to pre-configured service packages')
     }

     if (this.billingCycle === 'MONTHLY') {
          throw new Error('Plan discounts cannot be applied to monthly billing cycles')
     }

     // Remove any existing coupon
     this.appliedCoupon = null
     this.couponDiscountAmount = 0

     // Set the new discount
     this.appliedDiscount = discountId

     // Recalculate total price
     await this.calculateTotalPrice(session)
}

projectSchema.statics.findWithFullDetails = async function (projectId) {
     const project = await this.findById(projectId)
          .populate({
               path: 'selectedServices.service',
               select: 'name defaultCategory',
               populate: {
                    path: 'defaultCategory',
                    select: 'name type totalPrice totalPriceInInr subCategory',
                    populate: {
                         path: 'subCategory',
                         select: 'name categoryType services',
                         populate: {
                              path: 'services',
                              select: 'name importance'
                         }
                    }
               }
          })
          .populate({
               path: 'selectedServices.activityCategories.category',
               select: 'name type'
          })
          .populate({
               path: 'selectedServices.activityCategories.subCategories.subCategory',
               select: 'name'
          })
          .populate({
               path: 'selectedServices.activityCategories.subCategories.selectedItems.item',
               select: 'name description price priceInInr'
          })
          .populate({
               path: 'appliedCoupon',
               select: 'code name discountPercentage validUntil isActive'
          })
          .populate({
               path: 'appliedDiscount',
               select: 'type name discountPercentage isActive'
          })
          .populate({
               path: 'preConfiguredService',
               select: 'name description totalAmount totalAmountInInr'
          })
          .lean()

     if (project?.selectedServices) {
          project.selectedServices = project.selectedServices.map((serviceObj) => ({
               service: {
                    _id: serviceObj.service._id,
                    name: serviceObj.service.name
               },
               defaultCategory: serviceObj.service.defaultCategory || [],
               activityCategories: serviceObj.activityCategories || []
          }))
     }

     return project
}
// Add methods for team member management
projectSchema.methods.assignManager = async function (userId, assignedBy, session) {
     this.manager = {
          user: userId,
          assignedBy,
          assignedAt: new Date(),
          status: 'active'
     }
     return this.save({ session })
}

projectSchema.methods.assignTeamLead = async function (userId, assignedBy, session = null) {
     this.teamLead = {
          user: userId,
          assignedBy,
          assignedAt: new Date(),
          status: 'active'
     }
     return this.save({ session })
}

projectSchema.methods.assignExecutive = async function (userId, assignedBy, session = null) {
     this.executive = {
          user: userId,
          assignedBy,
          assignedAt: new Date(),
          status: 'active'
     }
     return this.save({ session })
}

projectSchema.methods.unassignManager = async function (session) {
     if (!this.manager?.user || this.manager.status !== 'active') {
          throw new Error('Project does not have an active manager')
     }
     this.manager = null
     return this.save({ session })
}

projectSchema.methods.unassignTeamLead = async function (session = null) {
     if (!this.teamLead?.user || this.teamLead.status !== 'active') {
          throw new Error('Project does not have an active team lead')
     }
     this.teamLead = null
     return this.save({ session })
}

projectSchema.methods.unassignExecutive = async function (session = null) {
     if (!this.executive?.user || this.executive.status !== 'active') {
          throw new Error('Project does not have an active executive')
     }
     this.executive = null
     return this.save({ session })
}
projectSchema.index({ userId: 1 })

const Project = model('Project', projectSchema)
export default Project
