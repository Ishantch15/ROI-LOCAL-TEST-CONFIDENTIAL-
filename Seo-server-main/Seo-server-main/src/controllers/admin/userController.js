import responseMessage from '../../constant/responseMessage.js'
import Project from '../../model/projectModel.js'
import Subscription from '../../model/subscriptionModel.js'
import User from '../../model/userModel.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'

export default {
     getAllUsers: async (req, res, next) => {
          try {
               // Get all query parameters
               const { page: pageStr = '1', limit: limitStr = '10', fullName, email, phoneNumber } = req.query

               // Parse pagination parameters
               const page = parseInt(pageStr)
               const limit = parseInt(limitStr)
               const skip = (page - 1) * limit

               // Build match conditions for the initial filter
               const matchConditions = {
                    role: 'user'
               }

               if (fullName) {
                    matchConditions.fullName = {
                         $regex: new RegExp(fullName, 'i')
                    }
               }

               if (email) {
                    matchConditions.email = {
                         $regex: new RegExp(email, 'i')
                    }
               }

               if (phoneNumber) {
                    matchConditions['phoneNumber.internationalNumber'] = {
                         $regex: new RegExp(phoneNumber, 'i')
                    }
               }

               // Get users with project counts using aggregation
               const aggregationPipeline = [
                    // Initial match stage for basic filters
                    {
                         $match: matchConditions
                    },
                    // Lookup projects for each user
                    {
                         $lookup: {
                              from: 'projects',
                              localField: '_id',
                              foreignField: 'userId',
                              as: 'projectsData'
                         }
                    },
                    // Project required fields and calculate counts
                    {
                         $project: {
                              fullName: 1,
                              email: 1,
                              phoneNumber: 1,
                              isActive: 1,
                              isVerified: 1,
                              pendingProjects: {
                                   $size: {
                                        $filter: {
                                             input: '$projectsData',
                                             as: 'project',
                                             cond: { $eq: ['$$project.status', 'PENDING'] }
                                        }
                                   }
                              },
                              ongoingProjects: {
                                   $size: {
                                        $filter: {
                                             input: '$projectsData',
                                             as: 'project',
                                             cond: { $ne: ['$$project.status', 'PENDING'] }
                                        }
                                   }
                              }
                         }
                    }
               ]

               // Add pagination stages
               aggregationPipeline.push({ $skip: skip }, { $limit: limit })

               const users = await User.aggregate(aggregationPipeline)

               if (!users || users.length === 0) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Get total count for pagination (applying the same filters)
               const countPipeline = [...aggregationPipeline]
               // Remove skip and limit stages for count
               countPipeline.splice(-2)
               const countResult = await User.aggregate([...countPipeline, { $count: 'total' }])

               const totalUsers = countResult[0]?.total || 0
               const totalPages = Math.ceil(totalUsers / limit)

               // Create pagination metadata
               const paginationInfo = {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalUsers,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    users,
                    pagination: paginationInfo
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     updateUser: async (req, res, next) => {
          try {
               const { userId } = req.params
               const { fullName, email, phoneNumber } = req.body

               // Check if at least one field is provided
               if (!fullName && !email && !phoneNumber) {
                    return httpError(next, new Error('At least one field (fullName, email, or phoneNumber) is required'), req, 400)
               }

               // Find the user
               const user = await User.findById(userId)
               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if email is being updated and if it already exists
               if (email && email !== user.email) {
                    const existingUser = await User.findOne({ email })
                    if (existingUser) {
                         return httpError(next, new Error(responseMessage.ALREADY_REGISTERED), req, 409)
                    }
                    user.email = email
               }

               // Update fullName if provided
               if (fullName) {
                    user.fullName = fullName
               }

               // Update phoneNumber if provided
               if (phoneNumber) {
                    const { countryCode, isoCode, internationalNumber } = quicker.parsePhoneNumbers(phoneNumber)

                    if (!countryCode || !isoCode || !internationalNumber) {
                         return httpError(next, new Error(responseMessage.INVALID_PHONE_NUMBER), req, 422)
                    }

                    const timezone = quicker.countryTimezone(isoCode)
                    if (!timezone || timezone.length === 0) {
                         return httpError(next, new Error(responseMessage.INVALID_PHONE_NUMBER), req, 422)
                    }

                    user.phoneNumber = {
                         isoCode,
                         countryCode,
                         internationalNumber
                    }
                    user.timezone = timezone[0].name
               }

               // Save the updated user
               await user.save()

               // Return updated user (excluding sensitive fields)
               const updatedUser = {
                    _id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    timezone: user.timezone,
                    role: user.role,
                    isVerified: user.isVerified
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, updatedUser)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     deleteUser: async (req, res, next) => {
          const session = await User.startSession()
          session.startTransaction()

          try {
               const { userId } = req.params

               // Find the user
               const user = await User.findById(userId).session(session)
               if (!user) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Verify the user has role 'user' only
               if (user.role !== 'user') {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error('Only users with role "user" can be deleted'), req, 403)
               }

               // Find all projects owned by this user
               const userProjects = await Project.find({ userId: userId }).session(session)
               const projectIds = userProjects.map((project) => project._id)

               if (projectIds.length > 0) {
                    // Find all users who have these projects in their assignedProjects
                    const usersWithAssignedProjects = await User.find({
                         'assignedProjects.project': { $in: projectIds }
                    })
                         .select('assignedProjects')
                         .session(session)

                    // Remove the projects from their assignedProjects arrays
                    for (const assignedUser of usersWithAssignedProjects) {
                         assignedUser.assignedProjects = assignedUser.assignedProjects.filter(
                              (assignment) => !projectIds.some((projId) => projId.equals(assignment.project))
                         )
                         await assignedUser.save({ session })
                    }

                    // Delete all subscriptions related to these projects
                    await Subscription.deleteMany({
                         projectId: { $in: projectIds }
                    }).session(session)

                    // Delete all projects
                    await Project.deleteMany({
                         _id: { $in: projectIds }
                    }).session(session)
               }

               // Delete the user
               await User.findByIdAndDelete(userId).session(session)

               // Commit the transaction
               await session.commitTransaction()
               session.endSession()

               return httpResponse(req, res, 200, 'User and all associated data deleted successfully')
          } catch (error) {
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req)
          }
     },
     getAllInvitedAdmins: async (req, res, next) => {
          //     get the logged in user and find directReports from user model(bydefault selected false) and populate fullName ,email,role,createdAt

          try {
               const userId = req.authenticatedUser._id
               const { directReports: invitedAdmins } = await User.findById(userId).select('directReports').populate({
                    path: 'directReports',
                    select: 'fullName email role createdAt isActive isVerified'
               })
               if (!invitedAdmins) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Invited User')), req, 404)
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, invitedAdmins)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     //Deactivate Invited User
     deactivateUser: async (req, res, next) => {
          try {
               const { userId } = req.params
               const currentUser = req.authenticatedUser

               // Validate userId
               if (!userId) {
                    return httpError(next, new Error('User ID is required'), req, 400)
               }

               if (!currentUser) {
                    return httpError(next, new Error('Authentication required'), req, 401)
               }

               // Find target user
               const targetUser = await User.findById(userId)
                    .select('+reportingTo +assignedProjects')
                    .populate('assignedProjects.project', 'name status')

               if (!targetUser) {
                    return httpError(next, new Error('User not found'), req, 404)
               }

               // Check: Already deactivated?
               if (!targetUser.isActive) {
                    return httpError(next, new Error('User is already deactivated'), req, 400)
               }

               // Check: Cannot deactivate yourself
               if (targetUser._id.toString() === currentUser._id.toString()) {
                    return httpError(next, new Error('You cannot deactivate yourself'), req, 403)
               }

               // User has active projects?
               if (targetUser.assignedProjects && targetUser.assignedProjects.length > 0) {
                    const hasActiveProjects = targetUser.assignedProjects.some((project) => project.status === 'active')

                    if (hasActiveProjects) {
                         return httpError(next, new Error('Cannot deactivate user with active projects.'), req, 400)
                    }
               }

               // Permission Logic
               let hasPermission = false

               // Case 1: Admin can deactivate anyone
               if (currentUser.role === 'admin') {
                    hasPermission = true
               }
               // Case 2: Manager can deactivate team-lead and executive who report to them
               else if (currentUser.role === 'manager') {
                    if (targetUser.reportingTo?.toString() === currentUser._id.toString() && ['team-lead', 'executive'].includes(targetUser.role)) {
                         hasPermission = true
                    } else {
                         return httpError(next, new Error('You can only deactivate team-leads and executives who report to you'), req, 403)
                    }
               }
               // Case 3: Team-lead can deactivate executive who report to them
               else if (currentUser.role === 'team-lead') {
                    if (targetUser.reportingTo?.toString() === currentUser._id.toString() && targetUser.role === 'executive') {
                         hasPermission = true
                    } else {
                         return httpError(next, new Error('You can only deactivate executives who report to you'), req, 403)
                    }
               }
               // Case 4: Other roles cannot deactivate
               else {
                    return httpError(next, new Error('You do not have permission to deactivate users'), req, 403)
               }

               if (!hasPermission) {
                    return httpError(next, new Error('Permission denied'), req, 403)
               }

               // Deactivate the user
               targetUser.isActive = false

               await targetUser.save()

               return httpResponse(req, res, 200, 'User deactivated successfully')
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     activateUser: async (req, res, next) => {
          try {
               const { userId } = req.params
               const currentUser = req.authenticatedUser

               if (!currentUser) {
                    return httpError(next, new Error('Authentication required'), req, 401)
               }

               if (!userId) {
                    return httpError(next, new Error('User ID is required'), req, 400)
               }

               // Find target user
               const targetUser = await User.findById(userId).select('+reportingTo')

               if (!targetUser) {
                    return httpError(next, new Error('User not found'), req, 404)
               }

               if (targetUser.isActive) {
                    return httpError(next, new Error('User is already active'), req, 400)
               }

               if (targetUser._id.toString() === currentUser._id.toString()) {
                    return httpError(next, new Error('You cannot activate yourself'), req, 403)
               }

               // Permission check
               let hasPermission = false

               if (currentUser.role === 'admin') {
                    hasPermission = true
               } else if (currentUser.role === 'manager') {
                    if (targetUser.reportingTo?.toString() === currentUser._id.toString() && ['team-lead', 'executive'].includes(targetUser.role)) {
                         hasPermission = true
                    } else {
                         return httpError(next, new Error('You can only activate team-leads and executives who report to you'), req, 403)
                    }
               } else if (currentUser.role === 'team-lead') {
                    if (targetUser.reportingTo?.toString() === currentUser._id.toString() && targetUser.role === 'executive') {
                         hasPermission = true
                    } else {
                         return httpError(next, new Error('You can only activate executives who report to you'), req, 403)
                    }
               } else {
                    return httpError(next, new Error('You do not have permission to activate users'), req, 403)
               }

               if (!hasPermission) {
                    return httpError(next, new Error('Permission denied'), req, 403)
               }

               // Activate
               targetUser.isActive = true

               await targetUser.save()

               return httpResponse(req, res, 200, 'User activated successfully')
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
