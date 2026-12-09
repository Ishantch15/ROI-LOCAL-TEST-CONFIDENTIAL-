import Project from '../model/projectModel.js'
import User from '../model/userModel.js'
import { ActivityServiceItem, Category, Service, SubCategory } from '../model/serviceModel.js'
import { Coupon, Discount } from '../model/couponAndDiscountModel.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import projectLogService from '../services/projectLogService.js'
import mongoose from 'mongoose'
import quicker from '../util/quicker.js'

export default {
     getProject: async (req, res, next) => {
          try {
               const { projectId } = req.params
               // const userId = req.authenticatedUser._id

               const project = await Project.findWithFullDetails(projectId)

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, project)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     getProjectByIdWithLessDetails: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const project = await Project.findOne({ _id: projectId })
                    .populate({
                         path: 'subscription',
                         select: 'createdAt'
                    })
                    .populate({
                         path: 'manager.user',
                         select: 'fullName role'
                    })
                    .populate({
                         path: 'teamLead.user',
                         select: 'fullName role'
                    })
                    .populate({
                         path: 'executive.user',
                         select: 'fullName role'
                    })
                    .select('name websiteUrl targetLocations targetKeywords')
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, project)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getAllProjects: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id

               const projects = await Project.find({ userId })
                    .populate({
                         path: 'subscription',
                         select: 'nextBillingDate'
                    })
                    .select('name websiteUrl status totalPrice createdAt updatedAt')

               if (!projects) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               const responseData = {
                    pendingProjects: projects.filter((project) => project.status === 'PENDING'),
                    ongoingProjects: projects.filter((project) => project.status !== 'PENDING')
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, responseData)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     createProject: async (req, res, next) => {
          const session = await Project.startSession()
          session.startTransaction()

          try {
               const userId = req.authenticatedUser._id
               const {
                    websiteUrl,
                    focusKeywords,
                    targetLocations,
                    competitorWebsites,
                    isGoogleAnalyticsInstalled,
                    hasDoneSeoBefore,
                    isPreConfigured,
                    preConfiguredService,
                    billingCycle,
                    couponCode,
                    currency,
                    wantTrial,
                    domainMetrics
               } = req.body

               let { selectedServices } = req.body

               if (!websiteUrl || !focusKeywords || !targetLocations || !competitorWebsites || !billingCycle) {
                    return httpError(
                         next,
                         new Error(
                              responseMessage.INVALID_INPUT(
                                   'Website URL or Focus Keywords or Target Locations or Competitor Websites or Billing Cycle'
                              )
                         ),
                         req,
                         400
                    )
               }

               if (isPreConfigured) {
                    if (!preConfiguredService) {
                         return httpError(next, new Error(responseMessage.INVALID_INPUT('Pre-configured service')), req, 400)
                    }
                    if (couponCode) {
                         return httpError(
                              next,
                              new Error(responseMessage.INVALID_ACTION('Coupon code not allowed for pre-configured service')),
                              req,
                              400
                         )
                    }
                    const preConfigServiceData = await quicker.getPreConfiguredServicesData(preConfiguredService)
                    if (preConfigServiceData.length < 1) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND('Pre-configured service')), req, 404)
                    }
                    selectedServices = preConfigServiceData
               }

               if (!selectedServices?.length) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Selected services')), req, 400)
               }

               // Validate services and categories
               for (const serviceData of selectedServices) {
                    const service = await Service.findById(serviceData.service)
                    if (!service) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND(`Service with id ${serviceData.service}`)), req, 400)
                    }

                    if (serviceData.defaultCategories) {
                         for (const categoryId of serviceData.defaultCategories) {
                              const category = await Category.findById(categoryId)
                              if (!category || category.type !== 'Default') {
                                   return httpError(next, new Error(responseMessage.INVALID_ACTION(`Category ${categoryId}`)), req, 400)
                              }
                         }
                    }

                    if (serviceData.activityCategories) {
                         for (const activityCat of serviceData.activityCategories) {
                              const category = await Category.findById(activityCat.category)
                              if (!category || category.type !== 'Activity') {
                                   return httpError(next, new Error(responseMessage.INVALID_ACTION(`Category ${activityCat.category}`)), req, 400)
                              }

                              for (const subCat of activityCat.subCategories || []) {
                                   const subCategory = await SubCategory.findById(subCat.subCategory)
                                   if (!subCategory || subCategory.categoryType !== 'ActivityServiceItem') {
                                        return httpError(
                                             next,
                                             new Error(responseMessage.INVALID_ACTION(`Subcategory ${subCat.subCategory}`)),
                                             req,
                                             400
                                        )
                                   }

                                   for (const selectedItem of subCat.selectedItems || []) {
                                        const item = await ActivityServiceItem.findById(selectedItem.item)
                                        if (!item) {
                                             return httpError(next, new Error(responseMessage.NOT_FOUND(`Item ${selectedItem.item}`)), req, 400)
                                        }

                                        if (selectedItem.quantity < 1) {
                                             return httpError(
                                                  next,
                                                  new Error(responseMessage.INVALID_INPUT(`Quantity for item ${selectedItem.item}`)),
                                                  req,
                                                  400
                                             )
                                        }
                                   }
                              }
                         }
                    }
               }

               // Create project
               const project = new Project({
                    websiteUrl,
                    focusKeywords,
                    targetLocations,
                    competitorWebsites,
                    isGoogleAnalyticsInstalled,
                    hasDoneSeoBefore,
                    billingCycle,
                    selectedServices,
                    userId,
                    currency,
                    wantTrial: isPreConfigured ? false : wantTrial,
                    isPreConfigured: isPreConfigured,
                    preConfiguredService: isPreConfigured ? preConfiguredService : null,
                    domainMetrics: domainMetrics || undefined
               })

               // Handle discounts based on billing cycle
               if (!isPreConfigured) {
                    if (billingCycle !== 'MONTHLY') {
                         const planDiscount = await Discount.findOne({
                              type: billingCycle,
                              isActive: true
                         })
                         if (planDiscount) {
                              await project.applyPlanDiscount(planDiscount._id, session)
                         }
                    } else if (couponCode) {
                         const coupon = await Coupon.findOne({
                              code: couponCode.toUpperCase(),
                              isActive: true,
                              validUntil: { $gt: new Date() }
                         })
                         if (coupon) {
                              await project.applyCoupon(coupon._id, session)
                         } else {
                              return httpError(next, new Error(responseMessage.INVALID_COUPON), req, 400)
                         }
                    }
               }

               const savedProject = await project.save({ session })
               await savedProject.calculateTotalPrice(session)

               await User.findByIdAndUpdate(userId, { $push: { projects: savedProject._id } }, { session })

               // Log project creation
               await projectLogService.logProjectCreated(savedProject._id, userId)

               await session.commitTransaction()
               return httpResponse(req, res, 201, responseMessage.PROJECT_CREATED, savedProject)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     updateProject: async (req, res, next) => {
          const session = await Project.startSession()
          session.startTransaction()

          try {
               const { projectId } = req.params
               const userId = req.authenticatedUser._id
               const { couponCode, isPreConfigured, preConfiguredService, ...updateData } = req.body

               const project = await Project.findOne({ _id: projectId, userId })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (project.status !== 'PENDING') {
                    return httpError(next, new Error(responseMessage.INVALID_ACTION('Only projects with PENDING status can be updated')), req, 400)
               }

               if (isPreConfigured === true) {
                    if (!preConfiguredService) {
                         return httpError(
                              next,
                              new Error(responseMessage.INVALID_INPUT('Pre-configured service ID required when isPreConfigured is true')),
                              req,
                              400
                         )
                    }

                    const preConfigServiceData = await quicker.getPreConfiguredServicesData(preConfiguredService)
                    if (preConfigServiceData.length < 1) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND('Pre-configured service')), req, 404)
                    }

                    updateData.selectedServices = preConfigServiceData
                    updateData.isPreConfigured = true
                    updateData.preConfiguredService = preConfiguredService
                    updateData.wantTrial = false
                    updateData.billingCycle = 'MONTHLY'
                    updateData.couponCode = null
                    updateData.couponDiscountAmount = 0
                    updateData.planDiscountAmount = 0
                    updateData.appliedCoupon = undefined
                    updateData.appliedDiscount = undefined
               } else if (isPreConfigured === false) {
                    updateData.isPreConfigured = false
                    updateData.preConfiguredService = null
               }

               if (isPreConfigured !== true && preConfiguredService) {
                    delete updateData.preConfiguredService
               }

               const allowedUpdates = [
                    'websiteUrl',
                    'focusKeywords',
                    'targetLocations',
                    'competitorWebsites',
                    'isGoogleAnalyticsInstalled',
                    'hasDoneSeoBefore',
                    'selectedServices',
                    'status',
                    'billingCycle',
                    'wantTrial',
                    'isPreConfigured',
                    'preConfiguredService',
                    'planDiscountAmount',
                    'couponDiscountAmount',
                    'appliedCoupon',
                    'appliedDiscount',
                    'domainMetrics'
               ]

               if (updateData.selectedServices && isPreConfigured !== true) {
                    for (const serviceData of updateData.selectedServices) {
                         const service = await Service.findById(serviceData.service)
                         if (!service) {
                              return httpError(next, new Error(responseMessage.NOT_FOUND(`Service with id ${serviceData.service}`)), req, 400)
                         }

                         if (serviceData.defaultCategories) {
                              for (const categoryId of serviceData.defaultCategories) {
                                   const category = await Category.findById(categoryId)
                                   if (!category || category.type !== 'Default') {
                                        return httpError(next, new Error(responseMessage.INVALID_ACTION(`Category ${categoryId}`)), req, 400)
                                   }
                              }
                         }

                         if (serviceData.activityCategories) {
                              for (const activityCat of serviceData.activityCategories) {
                                   const category = await Category.findById(activityCat.category)
                                   if (!category || category.type !== 'Activity') {
                                        return httpError(
                                             next,
                                             new Error(responseMessage.INVALID_ACTION(`Category ${activityCat.category}`)),
                                             req,
                                             400
                                        )
                                   }

                                   for (const subCat of activityCat.subCategories || []) {
                                        const subCategory = await SubCategory.findById(subCat.subCategory)
                                        if (!subCategory || subCategory.categoryType !== 'ActivityServiceItem') {
                                             return httpError(
                                                  next,
                                                  new Error(responseMessage.INVALID_ACTION(`Subcategory ${subCat.subCategory}`)),
                                                  req,
                                                  400
                                             )
                                        }

                                        for (const selectedItem of subCat.selectedItems || []) {
                                             const item = await ActivityServiceItem.findById(selectedItem.item)
                                             if (!item) {
                                                  return httpError(next, new Error(responseMessage.NOT_FOUND(`Item ${selectedItem.item}`)), req, 400)
                                             }

                                             if (selectedItem.quantity < 1) {
                                                  return httpError(
                                                       next,
                                                       new Error(responseMessage.INVALID_INPUT(`Quantity for item ${selectedItem.item}`)),
                                                       req,
                                                       400
                                                  )
                                             }
                                        }
                                   }
                              }
                         }
                    }
               }

               // Apply updates
               allowedUpdates.forEach((field) => {
                    if (field in updateData) {
                         project[field] = updateData[field]
                    }
               })

               if (!project.isPreConfigured) {
                    if (updateData.billingCycle) {
                         if (updateData.billingCycle !== 'MONTHLY') {
                              const planDiscount = await Discount.findOne({
                                   type: updateData.billingCycle,
                                   isActive: true
                              })
                              if (planDiscount) {
                                   await project.applyPlanDiscount(planDiscount._id, session)
                              }
                         } else if (couponCode) {
                              const coupon = await Coupon.findOne({
                                   code: couponCode.toUpperCase(),
                                   isActive: true,
                                   validUntil: { $gt: new Date() }
                              })
                              if (coupon) {
                                   await project.applyCoupon(coupon._id, session)
                              } else {
                                   return httpError(next, new Error(responseMessage.INVALID_COUPON), req, 400)
                              }
                         }
                    } else if (project.billingCycle === 'MONTHLY' && couponCode) {
                         const coupon = await Coupon.findOne({
                              code: couponCode.toUpperCase(),
                              isActive: true,
                              validUntil: { $gt: new Date() }
                         })
                         if (coupon) {
                              await project.applyCoupon(coupon._id, session)
                         } else {
                              return httpError(next, new Error(responseMessage.INVALID_COUPON), req, 400)
                         }
                    }
               }

               await project.save({ session })
               await project.calculateTotalPrice(session)

               await session.commitTransaction()

               const updatedProject = await Project.findWithFullDetails(projectId)

               return httpResponse(req, res, 200, responseMessage.PROJECT_UPDATED, updatedProject)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     applyCoupon: async (req, res, next) => {
          const session = await Project.startSession()
          session.startTransaction()

          try {
               const { projectId } = req.params
               const { couponCode } = req.body
               const userId = req.authenticatedUser._id

               const project = await Project.findOne({ _id: projectId, userId })
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (project.billingCycle !== 'MONTHLY') {
                    return httpError(next, new Error(responseMessage.INVALID_ACTION('Coupons can only be applied to monthly plans')), req, 400)
               }

               const coupon = await Coupon.findOne({
                    code: couponCode.toUpperCase(),
                    isActive: true,
                    validUntil: { $gt: new Date() }
               })

               if (!coupon) {
                    return httpError(next, new Error(responseMessage.INVALID_COUPON), req, 400)
               }

               await project.applyCoupon(coupon._id, session)
               await session.commitTransaction()

               return httpResponse(req, res, 200, responseMessage.COUPON_APPLIED, project)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     removeCoupon: async (req, res, next) => {
          const session = await Project.startSession()
          session.startTransaction()

          try {
               const { projectId } = req.params
               const userId = req.authenticatedUser._id

               const project = await Project.findOne({ _id: projectId, userId })
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               project.appliedCoupon = null
               project.couponDiscountAmount = 0

               await project.calculateTotalPrice(session)
               await session.commitTransaction()

               return httpResponse(req, res, 200, responseMessage.COUPON_REMOVED, project)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     getAssociateUser: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const loggedInUser = req.authenticatedUser._id

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }

               const project = await Project.findById(projectId, 'manager executive teamLead userId')
                    .populate('manager.user', 'fullName role')
                    .populate('executive.user', 'fullName role')
                    .populate('teamLead.user', 'fullName role')
                    .populate('userId', 'fullName role')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               const allMembers = []

               if (project.manager && project.manager.user && project.manager.user._id.toString() !== loggedInUser.toString()) {
                    allMembers.push({
                         user: project.manager.user
                    })
               }

               if (project.executive && project.executive.user && project.executive.user._id.toString() !== loggedInUser.toString()) {
                    allMembers.push({
                         user: project.executive.user
                    })
               }

               if (project.teamLead && project.teamLead.user && project.teamLead.user._id.toString() !== loggedInUser.toString()) {
                    allMembers.push({
                         user: project.teamLead.user
                    })
               }

               if (project.userId && project.userId._id.toString() !== loggedInUser.toString()) {
                    allMembers.push({
                         user: project.userId
                    })
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, allMembers)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },
     getAssosiatedProjectListOfUser: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const projects = await Project.find({
                    $or: [{ userId }, { 'manager.user': userId }, { 'executive.user': userId }, { 'teamLead.user': userId }]
               }).select('name websiteUrl')

               if (!projects) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects })
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
