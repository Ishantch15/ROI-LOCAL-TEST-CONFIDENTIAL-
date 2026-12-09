import mongoose from 'mongoose'
import httpError from '../util/httpError.js'
import Project from '../model/projectModel.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import { sendWeeklyDefaultCategoryReport } from '../views/weekly-report-default-category-template.js'
import pushNotificationService from '../services/pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'

export default {
     getDefaultActivities: async (req, res, next) => {
          try {
               const { projectId } = req.params

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }

               const project = await Project.findById(projectId).populate({
                    path: 'selectedServices.service',
                    select: 'name defaultCategory',
                    populate: {
                         path: 'defaultCategory',
                         select: 'name type subCategory',
                         populate: {
                              path: 'subCategory',
                              select: 'name services',
                              populate: {
                                   path: 'services',
                                   model: 'DefaultServiceItem',
                                   select: 'name importance'
                              }
                         }
                    }
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               const activitiesData = []

               for (const selectedService of project.selectedServices) {
                    if (selectedService.service?.defaultCategory) {
                         for (const category of selectedService.service.defaultCategory) {
                              if (category.type === 'Default' && category.subCategory) {
                                   const categoryData = {
                                        categoryId: category._id,
                                        categoryName: category.name,
                                        serviceName: selectedService.service.name,
                                        subCategories: []
                                   }

                                   for (const subCategory of category.subCategory) {
                                        const subCategoryData = {
                                             subCategoryId: subCategory._id,
                                             subCategoryName: subCategory.name,
                                             activities: []
                                        }

                                        if (subCategory.services && Array.isArray(subCategory.services)) {
                                             for (const serviceItem of subCategory.services) {
                                                  if (serviceItem && serviceItem._id) {
                                                       const isCompleted =
                                                            project.completedDefaultActivities?.includes(serviceItem._id.toString()) || false

                                                       subCategoryData.activities.push({
                                                            activityId: serviceItem._id,
                                                            activityName: serviceItem.name,
                                                            importance: serviceItem.importance,
                                                            completed: isCompleted
                                                       })
                                                  }
                                             }
                                        }

                                        if (subCategoryData.activities.length > 0) {
                                             categoryData.subCategories.push(subCategoryData)
                                        }
                                   }

                                   if (categoryData.subCategories.length > 0) {
                                        activitiesData.push(categoryData)
                                   }
                              }
                         }
                    }
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    projectId: project._id,
                    projectName: project.name,
                    defaultActivities: activitiesData
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     updateActivityStatus: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { activityId, completed } = req.body

               if (!mongoose.Types.ObjectId.isValid(projectId) || !mongoose.Types.ObjectId.isValid(activityId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('project or activity ID')), req, 400)
               }

               if (typeof completed !== 'boolean') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('completed field must be boolean')), req, 400)
               }

               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.completedDefaultActivities) {
                    project.completedDefaultActivities = []
               }

               const activityIdStr = activityId.toString()
               const isCurrentlyCompleted = project.completedDefaultActivities.includes(activityIdStr)

               // If activity is already completed and trying to uncomplete, return error
               if (isCurrentlyCompleted && !completed) {
                    return httpError(next, new Error('Cannot uncomplete an activity that is already completed'), req, 400)
               }

               if (completed) {
                    if (!project.completedDefaultActivities.includes(activityIdStr)) {
                         project.completedDefaultActivities.push(activityIdStr)
                    }
               } else {
                    project.completedDefaultActivities = project.completedDefaultActivities.filter((id) => id !== activityIdStr)
               }

               await project.save()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    activityId,
                    completed,
                    totalCompleted: project.completedDefaultActivities.length
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     sendDefaultActivitiesReport: async (req, res, next) => {
          try {
               const { projectId } = req.params

               if (!mongoose.Types.ObjectId.isValid(projectId)) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Project ID')), req, 400)
               }

               const project = await Project.findById(projectId)
                    .populate({
                         path: 'selectedServices.service',
                         select: 'name defaultCategory',
                         populate: {
                              path: 'defaultCategory',
                              select: 'name type subCategory',
                              populate: {
                                   path: 'subCategory',
                                   select: 'name services',
                                   populate: {
                                        path: 'services',
                                        model: 'DefaultServiceItem',
                                        select: 'name importance'
                                   }
                              }
                         }
                    })
                    .populate({
                         path: 'userId',
                         select: 'fullName email role'
                    })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.userId) {
                    return httpError(next, new Error('Project has no associated user'), req, 400)
               }

               // Build activities data - ONLY COMPLETED ACTIVITIES
               const activitiesData = []

               for (const selectedService of project.selectedServices) {
                    if (selectedService.service?.defaultCategory) {
                         for (const category of selectedService.service.defaultCategory) {
                              if (category.type === 'Default' && category.subCategory) {
                                   const categoryData = {
                                        categoryId: category._id,
                                        categoryName: category.name,
                                        serviceName: selectedService.service.name,
                                        subCategories: []
                                   }

                                   for (const subCategory of category.subCategory) {
                                        const subCategoryData = {
                                             subCategoryId: subCategory._id,
                                             subCategoryName: subCategory.name,
                                             activities: []
                                        }

                                        if (subCategory.services && Array.isArray(subCategory.services)) {
                                             for (const serviceItem of subCategory.services) {
                                                  if (serviceItem && serviceItem._id) {
                                                       const isCompleted =
                                                            project.completedDefaultActivities?.includes(serviceItem._id.toString()) || false

                                                       // ONLY ADD COMPLETED ACTIVITIES
                                                       if (isCompleted) {
                                                            subCategoryData.activities.push({
                                                                 activityId: serviceItem._id,
                                                                 activityName: serviceItem.name,
                                                                 importance: serviceItem.importance,
                                                                 completed: true
                                                            })
                                                       }
                                                  }
                                             }
                                        }

                                        // Only add subcategory if it has completed activities
                                        if (subCategoryData.activities.length > 0) {
                                             categoryData.subCategories.push(subCategoryData)
                                        }
                                   }

                                   // Only add category if it has completed activities
                                   if (categoryData.subCategories.length > 0) {
                                        activitiesData.push(categoryData)
                                   }
                              }
                         }
                    }
               }

               // If no completed activities, return error
               if (activitiesData.length === 0) {
                    return httpError(next, new Error('No completed activities to report'), req, 400)
               }

               // Prepare report data
               const reportData = {
                    projectName: project.name,
                    clientName: project.userId.fullName,
                    websiteUrl: project.websiteUrl,
                    defaultActivities: activitiesData
               }

               // Send email to project's user
               const emailResult = await sendWeeklyDefaultCategoryReport(
                    project.userId.email,
                    `Default Activities Progress Report - ${project.name}`,
                    reportData
               )

               if (!emailResult.data?.id) {
                    return httpError(next, new Error('Failed to send email report'), req, 500)
               }

               // Send push notification to project owner (only if role is 'user')
               if (project.userId.role === 'user') {
                    await pushNotificationService.sendPushNotification(project.userId, {
                         title: '✅ Default Activities Report Ready',
                         message: `Completed activities report for ${project.name}`,
                         data: {
                              type: notificationTypes.DEFAULT_ACTIVITIES,
                              entityId: project._id.toString()
                         }
                    })
               }

               return httpResponse(req, res, 200, 'Default activities report sent successfully', {
                    emailSent: true,
                    sentTo: project.userId.email,
                    clientName: project.userId.fullName,
                    messageId: emailResult.data.id,
                    totalCompletedActivities: activitiesData.reduce((total, category) => {
                         return (
                              total +
                              category.subCategories.reduce((subTotal, subCat) => {
                                   return subTotal + subCat.activities.length
                              }, 0)
                         )
                    }, 0)
               })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
