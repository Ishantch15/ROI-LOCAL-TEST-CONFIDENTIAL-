import { model, Schema } from 'mongoose'

const discountSchema = new Schema(
     {
          type: {
               type: String,
               enum: ['QUARTERLY', 'HALF_YEARLY', 'YEARLY'],
               required: true
          },
          name: {
               type: String,
               required: true
          },
          discountPercentage: {
               type: Number,
               required: true,
               min: 0,
               max: 100
          },
          isActive: {
               type: Boolean,
               default: true
          }
     },
     {
          timestamps: true
     }
)

const couponSchema = new Schema(
     {
          code: {
               type: String,
               required: true,
               unique: true,
               uppercase: true
          },
          name: {
               type: String,
               required: true
          },
          discountPercentage: {
               type: Number,
               required: true,
               min: 0,
               max: 100
          },
          validUntil: {
               type: Date,
               required: true
          },
          isActive: {
               type: Boolean,
               default: true
          }
     },
     {
          timestamps: true
     }
)

const Coupon = model('Coupon', couponSchema)
const Discount = model('Discount', discountSchema)

export { Discount, Coupon }
