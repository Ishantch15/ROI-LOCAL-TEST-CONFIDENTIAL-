import responseMessage from '../../constant/responseMessage.js'
import Subscription from '../../model/subscriptionModel.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'

export default {
     // Get all billing details
     getAllBillingDetails: async (req, res, next) => {
          try {
               const {
                    page: pageStr = '1',
                    limit: limitStr = '10',
                    fullName,
                    websiteUrl,
                    billingCycle,
                    paymentMethod,
                    status,
                    nextBillingDate,
                    amount
               } = req.query

               const page = Math.max(1, parseInt(pageStr) || 1)
               const limit = Math.min(100, Math.max(1, parseInt(limitStr) || 10))
               const skip = (page - 1) * limit

               const matchConditions = {}

               // Add billing cycle filter (subscription field)
               if (billingCycle) {
                    matchConditions.billingCycle = {
                         $regex: new RegExp(billingCycle, 'i')
                    }
               }

               // Add status filter (subscription field)
               if (status) {
                    matchConditions.status = {
                         $regex: new RegExp(status, 'i')
                    }
               }

               // Add next billing date filter (subscription field)
               if (nextBillingDate) {
                    const parsedDate = new Date(nextBillingDate)
                    if (!isNaN(parsedDate.getTime())) {
                         // Valid date - filter for the entire day in UTC
                         const startOfDay = new Date(nextBillingDate + 'T00:00:00.000Z')
                         const endOfDay = new Date(nextBillingDate + 'T23:59:59.999Z')
                         matchConditions.nextBillingDate = {
                              $gte: startOfDay,
                              $lte: endOfDay
                         }
                    }
               }

               // Add amount filter (subscription field)
               if (amount) {
                    matchConditions.amount = parseInt(amount)
               }

               const aggregationPipeline = [
                    // Join with users collection to get user data
                    {
                         $lookup: {
                              from: 'users',
                              localField: 'userId',
                              foreignField: '_id',
                              as: 'userData'
                         }
                    },
                    // Join with projects collection to get project data (including paymentMethod)
                    {
                         $lookup: {
                              from: 'projects',
                              localField: 'projectId',
                              foreignField: '_id',
                              as: 'projectData'
                         }
                    }
               ]

               // Add match conditions for fullName, websiteUrl, and paymentMethod if provided
               if (fullName || websiteUrl || paymentMethod) {
                    aggregationPipeline.push({
                         $match: {
                              ...(fullName && {
                                   'userData.fullName': {
                                        $regex: new RegExp(fullName, 'i')
                                   }
                              }),
                              ...(websiteUrl && {
                                   'projectData.websiteUrl': {
                                        $regex: new RegExp(websiteUrl, 'i')
                                   }
                              }),
                              ...(paymentMethod && {
                                   'projectData.paymentMethod': {
                                        $regex: new RegExp(paymentMethod, 'i')
                                   }
                              })
                         }
                    })
               }

               // Add base match conditions if any exist
               if (Object.keys(matchConditions).length > 0) {
                    aggregationPipeline.push({
                         $match: matchConditions
                    })
               }

               // Project the final fields including paymentMethod from project
               aggregationPipeline.push({
                    $project: {
                         _id: 1,
                         fullName: { $arrayElemAt: ['$userData.fullName', 0] },
                         email: { $arrayElemAt: ['$userData.email', 0] },
                         websiteUrl: { $arrayElemAt: ['$projectData.websiteUrl', 0] },
                         projectName: { $arrayElemAt: ['$projectData.name', 0] },
                         paymentMethod: { $arrayElemAt: ['$projectData.paymentMethod', 0] }, // From project, not subscription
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
                         createdAt: 1,
                         updatedAt: 1
                    }
               })

               // Add sorting by nextBillingDate (ascending - earliest first)
               // Secondary sort by _id ensures stable pagination when dates are equal
               aggregationPipeline.push({
                    $sort: { nextBillingDate: 1, _id: 1 }
               })

               aggregationPipeline.push({ $skip: skip }, { $limit: limit })
               const billingDetails = await Subscription.aggregate(aggregationPipeline)

               // Get total count for pagination (applying the same filters)
               const countPipeline = [...aggregationPipeline]
               countPipeline.splice(-3) // Remove sort, skip and limit stages for count
               const countResult = await Subscription.aggregate([...countPipeline, { $count: 'total' }])

               const totalBillings = countResult[0]?.total || 0
               const totalPages = Math.ceil(totalBillings / limit)

               const paginationInfo = {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalBillings,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
               }

               // Include applied filters in response for frontend state management
               const appliedFilters = {
                    fullName: fullName || '',
                    websiteUrl: websiteUrl || '',
                    billingCycle: billingCycle || '',
                    paymentMethod: paymentMethod || '',
                    status: status || '',
                    nextBillingDate: nextBillingDate || '',
                    amount: amount || ''
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    billingDetails,
                    paginationInfo,
                    appliedFilters
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
