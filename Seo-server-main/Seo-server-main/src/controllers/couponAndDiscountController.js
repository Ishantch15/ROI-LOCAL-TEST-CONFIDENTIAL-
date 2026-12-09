import responseMessage from '../constant/responseMessage.js'
import { Coupon, Discount } from '../model/couponAndDiscountModel.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'

export default {
     // Discount Controllers
     createDiscount: async (req, res, next) => {
          try {
               const { type, name, discountPercentage } = req.body

               if (!type || !name || discountPercentage === undefined) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('type, name, or discount percentage')), req, 400)
               }

               if (discountPercentage <= 0 || discountPercentage > 100) {
                    return httpError(next, new Error(responseMessage.INVALID_DISCOUNT), req, 400)
               }

               const existingDiscount = await Discount.findOne({ type })
               if (existingDiscount) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Discount for this plan type')), req, 400)
               }

               const discount = new Discount({
                    type,
                    name,
                    discountPercentage
               })

               await discount.save()

               return httpResponse(req, res, 201, responseMessage.DISCOUNT_CREATED, discount)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     getAllDiscounts: async (req, res, next) => {
          try {
               const discounts = await Discount.find().sort({ createdAt: -1 })
               return httpResponse(req, res, 200, responseMessage.DISCOUNTS_RETRIEVED, discounts)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },
     getAllActiveDiscounts: async (req, res, next) => {
          try {
               const discounts = await Discount.find({ isActive: true }).sort({ createdAt: -1 })
               return httpResponse(req, res, 200, responseMessage.DISCOUNTS_RETRIEVED, discounts)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },
     updateDiscount: async (req, res, next) => {
          try {
               const { id } = req.params
               const { name, discountPercentage, isActive } = req.body

               const discount = await Discount.findById(id)
               if (!discount) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Discount')), req, 404)
               }

               if (discountPercentage !== undefined) {
                    if (discountPercentage <= 0 || discountPercentage > 100) {
                         return httpError(next, new Error(responseMessage.INVALID_DISCOUNT), req, 400)
                    }
               }

               if (name) discount.name = name
               if (discountPercentage !== undefined) discount.discountPercentage = discountPercentage
               if (isActive !== undefined) discount.isActive = isActive

               await discount.save()

               return httpResponse(req, res, 200, responseMessage.DISCOUNT_UPDATED, discount)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     deleteDiscount: async (req, res, next) => {
          try {
               const { id } = req.params

               const discount = await Discount.findById(id)
               if (!discount) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Discount')), req, 404)
               }

               await discount.deleteOne()

               return httpResponse(req, res, 200, responseMessage.DISCOUNT_DELETED)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     // Coupon Controllers
     createCoupon: async (req, res, next) => {
          try {
               const { code, name, discountPercentage, validUntil } = req.body

               if (!code || !name || discountPercentage === undefined || !validUntil) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('code, name, discount percentage, or valid until date')), req, 400)
               }

               const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() })
               if (existingCoupon) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Coupon')), req, 400)
               }

               if (discountPercentage <= 0 || discountPercentage > 100) {
                    return httpError(next, new Error(responseMessage.INVALID_DISCOUNT), req, 400)
               }

               // Validate date
               const validUntilDate = new Date(validUntil)
               if (validUntilDate < new Date()) {
                    return httpError(next, new Error(responseMessage.INVALID_DATE), req, 400)
               }

               const coupon = new Coupon({
                    code,
                    name,
                    discountPercentage,
                    validUntil: validUntilDate
               })

               await coupon.save()

               return httpResponse(req, res, 201, responseMessage.COUPON_CREATED, coupon)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     getAllCoupons: async (req, res, next) => {
          try {
               const coupons = await Coupon.find().sort({ createdAt: -1 })
               return httpResponse(req, res, 200, responseMessage.COUPONS_RETRIEVED, coupons)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     updateCoupon: async (req, res, next) => {
          try {
               const { id } = req.params
               const { code, name, discountPercentage, validUntil, isActive } = req.body

               const coupon = await Coupon.findById(id)
               if (!coupon) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Coupon')), req, 404)
               }

               if (code && code !== coupon.code) {
                    const existingCoupon = await Coupon.findOne({
                         code: code.toUpperCase(),
                         _id: { $ne: id }
                    })
                    if (existingCoupon) {
                         return httpError(next, new Error(responseMessage.ALREADY_EXISTS('Coupon')), req, 400)
                    }
               }

               if (discountPercentage !== undefined) {
                    if (discountPercentage <= 0 || discountPercentage > 100) {
                         return httpError(next, new Error(responseMessage.INVALID_DISCOUNT), req, 400)
                    }
               }

               if (validUntil) {
                    const validUntilDate = new Date(validUntil)
                    if (validUntilDate < new Date()) {
                         return httpError(next, new Error(responseMessage.INVALID_DATE), req, 400)
                    }
                    coupon.validUntil = validUntilDate
               }

               if (code) coupon.code = code
               if (name) coupon.name = name
               if (discountPercentage !== undefined) coupon.discountPercentage = discountPercentage
               if (isActive !== undefined) coupon.isActive = isActive

               await coupon.save()

               return httpResponse(req, res, 200, responseMessage.COUPON_UPDATED, coupon)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     deleteCoupon: async (req, res, next) => {
          try {
               const { id } = req.params

               const coupon = await Coupon.findById(id)
               if (!coupon) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Coupon')), req, 404)
               }

               await coupon.deleteOne()

               return httpResponse(req, res, 200, responseMessage.COUPON_DELETED)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     },

     validateCoupon: async (req, res, next) => {
          try {
               const { code } = req.params

               if (!code) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('code')), req, 400)
               }

               const coupon = await Coupon.findOne({
                    code: code.toUpperCase(),
                    isActive: true,
                    validUntil: { $gt: new Date() }
               })

               if (!coupon) {
                    return httpError(next, new Error(responseMessage.INVALID_COUPON), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.VALID_COUPON, coupon)
          } catch (err) {
               httpError(next, err, req, 500)
          }
     }
}
