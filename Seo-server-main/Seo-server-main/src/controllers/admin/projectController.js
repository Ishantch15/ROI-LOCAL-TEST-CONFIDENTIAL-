import responseMessage from '../../constant/responseMessage.js'
import Project from '../../model/projectModel.js'
import User from '../../model/userModel.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'
import projectLogService from '../../services/projectLogService.js'
import mongoose from 'mongoose'
import Subscription from '../../model/subscriptionModel.js'
import subscriptionHelpers from '../../util/subscriptionHelpers.js'

export default {
     getAllProjectsOfUser: async (req, res, next) => {
          try {
               const { userId } = req.params
               const projects = await Project.find({ userId })
                    .populate({
                         path: 'subscription',
                         select: 'nextBillingDate'
                    })
                    .select('name websiteUrl status')

               if (!projects) {
                    // return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, { pendingProjects: [], ongoingProjects: [] })
               }
               // segrigate projects based on status
               const responseData = {
                    pendingProjects: [],
                    ongoingProjects: []
               }
               projects.map((project) => {
                    if (project.status === 'PENDING') {
                         responseData.pendingProjects.push(project)
                    } else {
                         responseData.ongoingProjects.push(project)
                    }
               })
               return httpResponse(req, res, 200, responseMessage.SUCCESS, responseData)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     assignManager: async (req, res, next) => {
          const session = await Project.startSession()
          try {
               session.startTransaction()

               const { projectId } = req.params
               const { userId } = req.body
               const adminId = req.authenticatedUser._id
               const adminRole = req.authenticatedUser.role

               // Validate inputs
               if (!projectId || !userId) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Find project with session
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if manager is already assigned
               if (project.manager?.user && project.manager.status === 'active') {
                    return httpError(next, new Error(responseMessage.MANAGER_ALREADY_ASSIGNED), req, 400)
               }

               // Find user to be assigned
               const user = await User.findById(userId).select('+assignedProjects').session(session)
               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if user has manager role
               if (user.role !== 'manager') {
                    return httpError(next, new Error(responseMessage.INVALID_MANAGER_ROLE), req, 400)
               }

               // Check if admin has authority over manager
               if (!quicker.hasAuthorityOver(adminRole, user.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_ASSIGN), req, 403)
               }

               // Use model methods for assignment with session
               await project.assignManager(userId, adminId, session)
               await user.assignProject(projectId, 'manager', adminId, session)
               await projectLogService.logManagerAssigned(projectId, adminId, userId, user.fullName, session)

               await session.commitTransaction()

               return httpResponse(req, res, 200, responseMessage.MANAGER_ASSIGNED, {
                    project: project._id,
                    manager: {
                         userId: user._id,
                         fullName: user.fullName,
                         email: user.email
                    }
               })
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     assignTeamLead: async (req, res, next) => {
          const session = await Project.startSession()
          try {
               session.startTransaction()

               const { projectId } = req.params
               const { userId } = req.body
               const adminId = req.authenticatedUser._id
               const adminRole = req.authenticatedUser.role

               // Validate inputs
               if (!projectId || !userId) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Find project with session
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if team lead is already assigned
               if (project.teamLead?.user && project.teamLead.status === 'active') {
                    return httpError(next, new Error(responseMessage.TEAM_LEAD_ALREADY_ASSIGNED), req, 400)
               }

               // Find user to be assigned with session
               const user = await User.findById(userId).select('+assignedProjects').session(session)
               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if user has team-lead role
               if (user.role !== 'team-lead') {
                    return httpError(next, new Error(responseMessage.INVALID_TEAM_LEAD_ROLE), req, 400)
               }

               // Check if admin has authority over team-lead
               if (!quicker.hasAuthorityOver(adminRole, user.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_ASSIGN), req, 403)
               }

               // Use model methods with session
               await project.assignTeamLead(userId, adminId, session)
               await user.assignProject(projectId, 'team-lead', adminId, session)
               await projectLogService.logTeamLeadAssigned(projectId, adminId, userId, user.fullName, session)

               await session.commitTransaction()
               return httpResponse(req, res, 200, responseMessage.TEAM_LEAD_ASSIGNED, {
                    project: project._id,
                    teamLead: {
                         userId: user._id,
                         fullName: user.fullName,
                         email: user.email
                    }
               })
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     assignExecutive: async (req, res, next) => {
          const session = await Project.startSession()
          try {
               session.startTransaction()

               const { projectId } = req.params
               const { userId } = req.body
               const adminId = req.authenticatedUser._id
               const adminRole = req.authenticatedUser.role

               // Validate inputs
               if (!projectId || !userId) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Find project with session
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if executive is already assigned
               if (project.executive?.user && project.executive.status === 'active') {
                    return httpError(next, new Error(responseMessage.EXECUTIVE_ALREADY_ASSIGNED), req, 400)
               }

               // Find user to be assigned with session
               const user = await User.findById(userId).select('+assignedProjects').session(session)
               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if user has executive role
               if (user.role !== 'executive') {
                    return httpError(next, new Error(responseMessage.INVALID_EXECUTIVE_ROLE), req, 400)
               }

               // Check if admin has authority over executive
               if (!quicker.hasAuthorityOver(adminRole, user.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_ASSIGN), req, 403)
               }

               // Use model methods with session
               await project.assignExecutive(userId, adminId, session)
               await user.assignProject(projectId, 'executive', adminId, session)
               await projectLogService.logExecutiveAssigned(projectId, adminId, userId, user.fullName, session)

               await session.commitTransaction()
               return httpResponse(req, res, 200, responseMessage.EXECUTIVE_ASSIGNED, {
                    project: project._id,
                    executive: {
                         userId: user._id,
                         fullName: user.fullName,
                         email: user.email
                    }
               })
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     unassignManager: async (req, res, next) => {
          const session = await Project.startSession()
          try {
               session.startTransaction()

               const { projectId } = req.params
               const adminRole = req.authenticatedUser.role

               // Find project with session
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if project has a manager assigned
               if (!project.manager || !project.manager.user || project.manager.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_MANAGER_TO_UNASSIGN), req, 400)
               }

               // Find the manager user with session
               const manager = await User.findById(project.manager.user).select('+assignedProjects').session(session)
               if (!manager) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if admin has authority over manager
               if (!quicker.hasAuthorityOver(adminRole, manager.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_UNASSIGN), req, 403)
               }

               // Unassign manager from project
               await project.unassignManager(session)

               // Remove project from manager's assigned projects
               manager.assignedProjects = manager.assignedProjects.filter((assignment) => assignment.project.toString() !== projectId.toString())
               await manager.save({ session })

               await session.commitTransaction()

               return httpResponse(req, res, 200, responseMessage.MANAGER_UNASSIGNED)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     unassignTeamLead: async (req, res, next) => {
          const session = await Project.startSession()
          try {
               session.startTransaction()

               const { projectId } = req.params
               const adminRole = req.authenticatedUser.role

               // Find project with session
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if project has a team lead assigned
               if (!project.teamLead || !project.teamLead.user || project.teamLead.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_TEAM_LEAD_TO_UNASSIGN), req, 400)
               }

               // Find the team lead user with session
               const teamLead = await User.findById(project.teamLead?.user).select('+assignedProjects').session(session)
               if (!teamLead) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if admin has authority over team-lead
               if (!quicker.hasAuthorityOver(adminRole, teamLead.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_UNASSIGN), req, 403)
               }

               // Use model methods with session
               await project.unassignTeamLead(session)
               teamLead.assignedProjects = teamLead.assignedProjects.filter((assignment) => assignment.project.toString() !== projectId.toString())
               await teamLead.save({ session })

               await session.commitTransaction()
               return httpResponse(req, res, 200, responseMessage.TEAM_LEAD_UNASSIGNED)
          } catch (error) {
               await session.abortTransaction()
               return httpError(next, error, req)
          } finally {
               session.endSession()
          }
     },

     unassignExecutive: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const adminRole = req.authenticatedUser.role

               // Find project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if project has an executive assigned
               if (!project.executive || !project.executive.user || project.executive.status !== 'active') {
                    return httpError(next, new Error(responseMessage.NO_ACTIVE_EXECUTIVE_TO_UNASSIGN), req, 400)
               }

               // Find the executive user
               const executive = await User.findById(project.executive.user).select('+assignedProjects')
               if (!executive) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               // Check if admin has authority over executive
               if (!quicker.hasAuthorityOver(adminRole, executive.role)) {
                    return httpError(next, new Error(responseMessage.NO_AUTHORITY_TO_UNASSIGN), req, 403)
               }

               // Start a session for transaction
               const session = await Project.startSession()
               session.startTransaction()

               try {
                    // Unassign executive from project
                    await project.unassignExecutive(session)

                    // Remove project from executive's assigned projects
                    executive.assignedProjects = executive.assignedProjects.filter(
                         (assignment) => assignment.project.toString() !== projectId.toString()
                    )
                    await executive.save({ session })

                    await session.commitTransaction()
               } catch (error) {
                    await session.abortTransaction()
                    throw error
               } finally {
                    session.endSession()
               }

               return httpResponse(req, res, 200, responseMessage.EXECUTIVE_UNASSIGNED)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getProjectTeam: async (req, res, next) => {
          try {
               const { projectId } = req.params
               // Find project with populated team members
               const project = await Project.findById(projectId)
                    .populate('manager.user', 'fullName email role')
                    .populate('manager.assignedBy', 'fullName email role')
                    .populate('teamLead.user', 'fullName email role')
                    .populate('teamLead.assignedBy', 'fullName email role')
                    .populate('executive.user', 'fullName email role assignedBy')
                    .populate('executive.assignedBy', 'fullName email role')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Create response object
               const teamData = {
                    projectId: project._id,
                    projectName: project.name,
                    manager: project.manager?.status === 'active' ? project.manager : null,
                    teamLead: project.teamLead?.status === 'active' ? project.teamLead : null,
                    executive: project.executive?.status === 'active' ? project.executive : null
               }

               return httpResponse(req, res, 200, responseMessage.PROJECT_TEAM_RETRIEVED, teamData)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getAllProjects: async (req, res, next) => {
          try {
               const { websiteUrl, status, billingCycle, totalPrice, page: pageStr = '1', limit: limitStr = '10' } = req.query
               const page = parseInt(pageStr)
               const limit = parseInt(limitStr)
               const skip = (page - 1) * limit

               const matchConditions = {}
               if (websiteUrl) {
                    matchConditions.websiteUrl = {
                         $regex: new RegExp(websiteUrl, 'i')
                    }
               }
               if (status) {
                    matchConditions.status = {
                         $regex: new RegExp(status, 'i')
                    }
               }
               if (billingCycle) {
                    matchConditions.billingCycle = {
                         $regex: new RegExp(billingCycle, 'i')
                    }
               }
               if (totalPrice) {
                    matchConditions.totalPrice = parseFloat(totalPrice)
               }

               const aggregationPipeline = [
                    {
                         $match: matchConditions
                    },
                    {
                         $project: {
                              websiteUrl: 1,
                              status: 1,
                              targetLocations: 1,
                              focusKeywords: 1,
                              billingCycle: 1,
                              totalPrice: 1,
                              createdAt: 1
                         }
                    }
               ]
               aggregationPipeline.push({ $skip: skip }, { $limit: limit })
               const projects = await Project.aggregate(aggregationPipeline)
               if (!projects || projects.length === 0) {
                    // return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects: [], paginationInfo: {} })
               }

               const countPipeline = [...aggregationPipeline]
               // Remove skip and limit stages for count
               countPipeline.splice(-2)
               const countResult = await Project.aggregate([...countPipeline, { $count: 'total' }])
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
               return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects, paginationInfo })
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     getProjectCount: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const user = await User.findById(userId).populate({
                    path: 'directReports',
                    select: '_id fullName role'
               })

               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }

               const response = {}

               // Base query - exclude PENDING projects for all roles
               const baseQuery = { status: { $ne: 'PENDING' } }

               if (user.role === 'admin') {
                    // Get count of all non-PENDING projects
                    response.totalProjects = await Project.countDocuments(baseQuery)

                    // Get breakdown of all managers' project counts
                    const managers = await User.find({ role: 'manager' }).select('_id fullName')
                    const managersProjectsCounts = []

                    for (const manager of managers) {
                         const projectCount = await Project.countDocuments({
                              ...baseQuery,
                              'manager.user': manager._id,
                              'manager.status': 'active'
                         })

                         managersProjectsCounts.push({
                              managerId: manager._id,
                              managerName: manager.fullName,
                              projectCount: projectCount
                         })
                    }

                    response.managersProjects = managersProjectsCounts
               } else if (user.role === 'manager') {
                    // Get count of projects assigned to this manager
                    response.managerProjects = await Project.countDocuments({
                         ...baseQuery,
                         'manager.user': userId,
                         'manager.status': 'active'
                    })

                    // Get segregated counts for each team lead reporting to this manager
                    const teamLeadsProjectsCounts = []

                    if (user.directReports && user.directReports.length > 0) {
                         const teamLeads = user.directReports.filter((report) => report.role === 'team-lead')

                         for (const teamLead of teamLeads) {
                              const projectCount = await Project.countDocuments({
                                   ...baseQuery,
                                   'teamLead.user': teamLead._id,
                                   'teamLead.status': 'active'
                              })

                              teamLeadsProjectsCounts.push({
                                   teamLeadId: teamLead._id,
                                   teamLeadName: teamLead.fullName,
                                   projectCount: projectCount
                              })
                         }
                    }

                    response.teamLeadsProjects = teamLeadsProjectsCounts
               } else if (user.role === 'team-lead') {
                    // Get count of projects assigned to this team lead
                    response.teamLeadProjects = await Project.countDocuments({
                         ...baseQuery,
                         'teamLead.user': userId,
                         'teamLead.status': 'active'
                    })

                    // Get segregated counts for each executive reporting to this team lead
                    const executivesProjectsCounts = []

                    if (user.directReports && user.directReports.length > 0) {
                         const executives = user.directReports.filter((report) => report.role === 'executive')

                         for (const executive of executives) {
                              const projectCount = await Project.countDocuments({
                                   ...baseQuery,
                                   'executive.user': executive._id,
                                   'executive.status': 'active'
                              })

                              executivesProjectsCounts.push({
                                   executiveId: executive._id,
                                   executiveName: executive.fullName,
                                   projectCount: projectCount
                              })
                         }
                    }

                    response.executivesProjects = executivesProjectsCounts
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, response)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     deleteProject: async (req, res, next) => {
          const session = await Project.startSession()
          session.startTransaction()

          try {
               const { projectId } = req.params

               // Find the project
               const project = await Project.findById(projectId).session(session)
               if (!project) {
                    await session.abortTransaction()
                    session.endSession()
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Find all users who have this project in their assignedProjects
               const usersWithAssignedProject = await User.find({
                    'assignedProjects.project': projectId
               })
                    .select('assignedProjects')
                    .session(session)

               // Remove the project from their assignedProjects arrays
               for (const user of usersWithAssignedProject) {
                    user.assignedProjects = user.assignedProjects.filter((assignment) => !assignment.project.equals(projectId))
                    await user.save({ session })
               }

               // Remove project from the owner user's projects array
               await User.findByIdAndUpdate(project.userId, { $pull: { projects: projectId } }, { session })

               // Delete all subscriptions related to this project
               await Subscription.deleteMany({
                    projectId: projectId
               }).session(session)

               // Delete the project
               await Project.findByIdAndDelete(projectId).session(session)

               // Commit the transaction
               await session.commitTransaction()
               session.endSession()

               return httpResponse(req, res, 200, 'Project and all associated data deleted successfully')
          } catch (error) {
               await session.abortTransaction()
               session.endSession()
               return httpError(next, error, req)
          }
     },
     getAllOngoingProjects: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const userRole = req.authenticatedUser.role

               // Build query based on user role
               let query = { kickedOff: true, status: { $ne: 'PENDING' } }

               // For admin, don't add user-specific conditions
               if (userRole !== 'admin') {
                    // For other roles, filter by their respective user fields
                    if (userRole === 'manager') {
                         query['manager.user'] = userId
                    } else if (userRole === 'teamLead') {
                         query['teamLead.user'] = userId
                    } else if (userRole === 'executive') {
                         query['executive.user'] = userId
                    }
               }

               const projects = await Project.find(query, {
                    websiteUrl: 1,
                    name: 1,
                    status: 1,
                    userId: 1,
                    billingCycle: 1,
                    totalPrice: 1,
                    createdAt: 1,
                    updatedAt: 1
               }).select()

               if (!projects || projects.length === 0) {
                    // return httpError(next, new Error(responseMessage.NOT_FOUND('Projects')), req, 404)
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects: [] })
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, projects)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getAllProjectsToKickoff: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const userRole = req.authenticatedUser.role

               // Build query based on user role
               let query = { kickedOff: false, status: { $ne: 'PENDING' } }

               // For admin, don't add user-specific conditions
               if (userRole !== 'admin') {
                    // For other roles, filter by their respective user fields
                    if (userRole === 'manager') {
                         query['manager.user'] = userId
                    } else if (userRole === 'teamLead') {
                         query['teamLead.user'] = userId
                    } else if (userRole === 'executive') {
                         query['executive.user'] = userId
                    }
               }

               const projects = await Project.find(query, {
                    websiteUrl: 1,
                    name: 1,
                    status: 1,
                    userId: 1,
                    billingCycle: 1,
                    totalPrice: 1,
                    kickedOff: 1,
                    createdAt: 1,
                    updatedAt: 1
               })

               if (!projects || projects.length === 0) {
                    // return httpError(next, new Error(responseMessage.NOT_FOUND('Projects')), req, 404)
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects: [] })
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, projects)
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     getAllAssignProjects: async (req, res, next) => {
          try {
               const userId = req.authenticatedUser._id
               const userRole = req.authenticatedUser.role

               // Extract query parameters for filtering
               const {
                    status,
                    kickedOff,
                    name,
                    teamLeadId,
                    managerId,
                    executiveId,
                    minPrice,
                    maxPrice,
                    startDate,
                    endDate,
                    billingCycle,
                    websiteUrl
               } = req.query

               // Pagination parameters
               const page = parseInt(req.query.page) || 1
               const limit = parseInt(req.query.limit) || 10
               const skip = (page - 1) * limit

               // Sorting parameters
               const sortBy = req.query.sortBy || 'createdAt'
               const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1

               // Base match condition - depends on role
               const matchQuery = { status: { $ne: 'PENDING' } }

               // For admin, don't add user-specific conditions
               if (userRole !== 'admin') {
                    // For other roles, filter by their respective user fields
                    if (userRole === 'manager') {
                         matchQuery['manager.user'] = userId
                    } else if (userRole === 'team-lead') {
                         matchQuery['teamLead.user'] = userId
                    } else if (userRole === 'executive') {
                         matchQuery['executive.user'] = userId
                    }
               }

               // Apply filters if provided
               if (status) matchQuery.status = status
               if (kickedOff !== undefined) matchQuery.kickedOff = kickedOff === 'true'
               if (name) matchQuery.name = { $regex: name, $options: 'i' }
               if (websiteUrl) matchQuery.websiteUrl = { $regex: websiteUrl, $options: 'i' }

               // Role-specific filters - only apply if user is admin or if not filtering their own role
               if (teamLeadId) matchQuery['teamLead.user'] = mongoose.Types.ObjectId.createFromHexString(teamLeadId)
               if (managerId) matchQuery['manager.user'] = mongoose.Types.ObjectId.createFromHexString(managerId)
               if (executiveId) matchQuery['executive.user'] = mongoose.Types.ObjectId.createFromHexString(executiveId)

               if (billingCycle) matchQuery.billingCycle = billingCycle

               // Price range filter
               if (minPrice || maxPrice) {
                    matchQuery.totalPrice = {}
                    if (minPrice) matchQuery.totalPrice.$gte = parseFloat(minPrice)
                    if (maxPrice) matchQuery.totalPrice.$lte = parseFloat(maxPrice)
               }

               // Count total documents for pagination
               const totalCount = await Project.countDocuments(matchQuery)
               const totalPages = Math.ceil(totalCount / limit)

               // Create pipeline stages array to build the aggregation dynamically
               const pipelineStages = [
                    {
                         $match: matchQuery
                    },
                    {
                         $lookup: {
                              from: 'subscriptions',
                              localField: 'subscription',
                              foreignField: '_id',
                              as: 'subscription'
                         }
                    },
                    {
                         $unwind: {
                              path: '$subscription',
                              preserveNullAndEmptyArrays: true
                         }
                    }
               ]

               // Add date filter on subscription model if provided
               if (startDate || endDate) {
                    const dateFilter = {}
                    if (startDate) dateFilter['subscription.createdAt'] = { $gte: new Date(startDate) }
                    if (endDate) {
                         // If only end date exists, create the filter
                         if (!startDate) dateFilter['subscription.createdAt'] = {}
                         // Add the end date to the existing filter
                         dateFilter['subscription.createdAt'].$lte = new Date(endDate)
                    }

                    pipelineStages.push({
                         $match: dateFilter
                    })
               }

               // Add remaining pipeline stages
               pipelineStages.push(
                    // Lookup for teamLead user details
                    {
                         $lookup: {
                              from: 'users',
                              localField: 'teamLead.user',
                              foreignField: '_id',
                              as: 'teamLeadUser'
                         }
                    },
                    // Lookup for manager user details
                    {
                         $lookup: {
                              from: 'users',
                              localField: 'manager.user',
                              foreignField: '_id',
                              as: 'managerUser'
                         }
                    },
                    // Lookup for executive user details
                    {
                         $lookup: {
                              from: 'users',
                              localField: 'executive.user',
                              foreignField: '_id',
                              as: 'executiveUser'
                         }
                    },
                    {
                         $project: {
                              websiteUrl: 1,
                              name: 1,
                              teamLead: {
                                   _id: '$teamLead.user',
                                   fullName: { $arrayElemAt: ['$teamLeadUser.fullName', 0] },
                                   role: { $arrayElemAt: ['$teamLeadUser.role', 0] }
                              },
                              manager: {
                                   _id: '$manager.user',
                                   fullName: { $arrayElemAt: ['$managerUser.fullName', 0] },
                                   role: { $arrayElemAt: ['$managerUser.role', 0] }
                              },
                              executive: {
                                   _id: '$executive.user',
                                   fullName: { $arrayElemAt: ['$executiveUser.fullName', 0] },
                                   role: { $arrayElemAt: ['$executiveUser.role', 0] }
                              },
                              status: 1,
                              userId: 1,
                              billingCycle: 1,
                              totalPrice: 1,
                              createdAt: 1,
                              updatedAt: 1,
                              kickedOff: 1,
                              kickedOffAt: 1,
                              startDate: '$subscription.createdAt'
                         }
                    },
                    {
                         $sort: { [sortBy]: sortOrder }
                    },
                    {
                         $skip: skip
                    },
                    {
                         $limit: limit
                    }
               )

               // Perform the aggregation with the built pipeline
               const projects = await Project.aggregate(pipelineStages)

               if (!projects || projects.length === 0) {
                    // return httpError(next, new Error(responseMessage.NOT_FOUND('Projects')), req, 404)
                    return httpResponse(req, res, 200, responseMessage.SUCCESS, { projects: [], paginationInfo: {} })
               }

               const paginationInfo = {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalCount,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    projects,
                    pagination: paginationInfo
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     getTargetKeywords: async (req, res, next) => {
          try {
               const { projectId } = req.params
               // Validate projectId
               if (!projectId) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }
               // Find project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               // Return target keywords
               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    projectId: project._id,
                    targetKeywords: project.targetKeywords
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     addTargetKeywords: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { keywords } = req.body // Expecting an array of keyword objects

               // Validate required inputs
               if (!projectId || !keywords || !Array.isArray(keywords) || keywords.length === 0) {
                    return httpError(next, new Error('Project ID and keywords array are required'), req, 400)
               }

               // Find project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Get existing keyword names (lowercase for comparison)
               const existingKeywordNames = new Set(project.targetKeywords.map((kw) => kw.name.toLowerCase()))

               // Validate and prepare new keywords
               const newKeywords = []
               const errors = []
               const keywordsInRequest = new Set()

               keywords.forEach((keyword, index) => {
                    const { name, position, volume, url } = keyword

                    // Validate required fields
                    if (!name || position === undefined) {
                         errors.push(`Index ${index}: name and position are required`)
                         return
                    }

                    // Validate position
                    if (position < 1) {
                         errors.push(`Index ${index}: position must be at least 1`)
                         return
                    }

                    // Validate volume if provided
                    if (volume !== undefined && volume < 1) {
                         errors.push(`Index ${index}: volume must be at least 1`)
                         return
                    }

                    const keywordNameLower = name.toLowerCase()

                    // Check if keyword already exists in project
                    if (existingKeywordNames.has(keywordNameLower)) {
                         errors.push(`Index ${index}: keyword "${name}" already exists in project`)
                         return
                    }

                    // Check for duplicates within the request
                    if (keywordsInRequest.has(keywordNameLower)) {
                         errors.push(`Index ${index}: duplicate keyword "${name}" found in request`)
                         return
                    }

                    keywordsInRequest.add(keywordNameLower)

                    // Prepare new keyword object
                    const newKeyword = {
                         name: keywordNameLower,
                         position,
                         updatedAt: Date.now()
                    }

                    // Add optional fields if provided
                    if (volume !== undefined) {
                         newKeyword.volume = volume
                    }

                    if (url !== undefined && url.trim()) {
                         newKeyword.url = url.trim()
                    }

                    newKeywords.push(newKeyword)
               })

               // If there are validation errors, return them
               if (errors.length > 0) {
                    return httpError(next, new Error(`Validation errors: ${errors.join('; ')}`), req, 400)
               }

               // Add all new keywords
               project.targetKeywords.push(...newKeywords)
               await project.save()

               return httpResponse(req, res, 201, responseMessage.KEYWORDS_ADDED, {
                    projectId: project._id,
                    addedCount: newKeywords.length,
                    targetKeywords: newKeywords
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     removeTargetKeyword: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { name } = req.body

               // Validate inputs
               if (!projectId || !name) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Find project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if keyword exists
               const keywordIndex = project.targetKeywords.findIndex((kw) => kw.name.toLowerCase() === name.toLowerCase())
               if (keywordIndex === -1) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Keyword')), req, 404)
               }

               // Remove keyword
               project.targetKeywords.splice(keywordIndex, 1)
               await project.save()

               return httpResponse(req, res, 200, responseMessage.KEYWORD_REMOVED, {
                    projectId: project._id,
                    removedKeyword: name.toLowerCase()
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },

     updateTargetKeyword: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { name, position, volume, url } = req.body

               // Validate inputs
               if (!projectId || !name) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Validate position if provided
               if (position !== undefined && position < 1) {
                    return httpError(next, new Error('Position must be at least 1'), req, 400)
               }

               // Validate volume if provided
               if (volume !== undefined && volume < 1) {
                    return httpError(next, new Error('Volume must be at least 1'), req, 400)
               }

               // Find project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if keyword exists
               const keyword = project.targetKeywords.find((kw) => kw.name.toLowerCase() === name.toLowerCase())
               if (!keyword) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Keyword')), req, 404)
               }

               // Update fields if provided
               if (position !== undefined) {
                    keyword.position = position
               }
               if (volume !== undefined) {
                    keyword.volume = volume
               }
               if (url !== undefined) {
                    keyword.url = url.trim()
               }

               await project.save()

               return httpResponse(req, res, 200, responseMessage.KEYWORD_UPDATED, {
                    projectId: project._id,
                    targetKeywords: {
                         name: keyword.name,
                         position: keyword.position,
                         volume: keyword.volume,
                         url: keyword.url,
                         updatedAt: Date.now()
                    }
               })
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     getAllPendingProjects: async (req, res, next) => {
          try {
               // Extract pagination and filter parameters
               const { page = 1, limit = 10, name, websiteUrl, paymentMethod, billingCycle, totalPrice, search } = req.query

               const skip = (page - 1) * limit

               // Build filter object
               let filter = { status: 'PENDING' }

               // Add individual filters
               if (name) {
                    filter.name = { $regex: name, $options: 'i' } // Case-insensitive search
               }

               if (websiteUrl) {
                    filter.websiteUrl = { $regex: websiteUrl, $options: 'i' }
               }

               if (paymentMethod) {
                    filter.paymentMethod = paymentMethod
               }

               if (billingCycle) {
                    filter.billingCycle = billingCycle
               }

               if (totalPrice) {
                    filter.totalPrice = parseFloat(totalPrice)
               }

               // Handle global search across multiple fields
               if (search) {
                    const searchRegex = { $regex: search, $options: 'i' }
                    filter.$or = [{ name: searchRegex }, { websiteUrl: searchRegex }, { paymentMethod: searchRegex }, { billingCycle: searchRegex }]

                    // Remove individual field filters if global search is used
                    delete filter.name
                    delete filter.websiteUrl
                    delete filter.paymentMethod
                    delete filter.billingCycle
               }

               // Find projects with filters and pagination
               const projects = await Project.find(filter)
                    .skip(skip)
                    .limit(parseInt(limit))
                    .select('name websiteUrl status userId billingCycle totalPrice paymentMethod ')
                    .sort({ createdAt: -1 }) // Sort by newest first

               // Count total filtered projects for pagination
               const totalCount = await Project.countDocuments(filter)
               const totalPages = Math.ceil(totalCount / limit)

               const paginationInfo = {
                    currentPage: parseInt(page),
                    totalPages: totalPages,
                    totalItems: totalCount,
                    itemsPerPage: parseInt(limit),
                    hasNextPage: parseInt(page) < totalPages,
                    hasPrevPage: parseInt(page) > 1
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    projects,
                    pagination: paginationInfo,
                    filters: {
                         name: name || '',
                         websiteUrl: websiteUrl || '',
                         paymentMethod: paymentMethod || '',
                         billingCycle: billingCycle || '',
                         totalPrice: totalPrice || '',
                         search: search || ''
                    }
               })
          } catch (error) {
               httpError(next, error, req)
          }
     },
     updatePaymentMethod: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const {
                    paymentMethod,
                    // Bank transfer payment verification fields (optional)
                    manualPaymentNote,
                    billingCycleAnchor,
                    verifyPayment = false // Flag to indicate if payment should be verified immediately
               } = req.body

               // Validate project ID
               if (!projectId) {
                    return httpError(next, new Error('Project ID is required'), req, 400)
               }

               // Validate payment method
               if (!paymentMethod) {
                    return httpError(next, new Error('Payment method is required'), req, 400)
               }

               // Validate payment method enum
               const validPaymentMethods = ['CARD', 'BANK_TRANSFER']
               if (!validPaymentMethods.includes(paymentMethod)) {
                    return httpError(next, new Error('Invalid payment method. Must be CARD or BANK_TRANSFER'), req, 400)
               }

               // Find the project
               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Check if project is in PENDING status
               if (project.status !== 'PENDING') {
                    return httpError(next, new Error('Payment method can only be updated for pending projects'), req, 400)
               }

               // Check if the new payment method is different from current one
               if (project.paymentMethod === paymentMethod && !verifyPayment) {
                    return httpError(next, new Error('Payment method is already set to this value'), req, 400)
               }

               // Check if there's already an active subscription
               const existingSubscription = await Subscription.findOne({
                    projectId,
                    status: { $in: ['TRIALING', 'ACTIVE', 'PAST_DUE'] }
               })

               if (existingSubscription && verifyPayment) {
                    return httpError(next, new Error('Active subscription already exists for this project'), req, 400)
               }

               const dbSession = await mongoose.startSession()
               dbSession.startTransaction()

               try {
                    // Update the payment method
                    const updatedProject = await Project.findByIdAndUpdate(
                         projectId,
                         { paymentMethod: paymentMethod },
                         { runValidators: true, session: dbSession, new: true }
                    )

                    if (!updatedProject) {
                         throw new Error('Failed to update payment method')
                    }

                    // Log the payment method update
                    await projectLogService.logPaymentMethodUpdated(
                         projectId,
                         req.authenticatedUser._id,
                         project.paymentMethod || 'NONE',
                         paymentMethod,
                         {
                              session: dbSession
                         }
                    )

                    let subscriptionData = null

                    // If bank transfer and payment verification is requested
                    if (paymentMethod === 'BANK_TRANSFER' && verifyPayment) {
                         await updatedProject.calculateTotalPrice()

                         // Set default dates if not provided
                         const now = new Date()
                         const cycleAnchor = billingCycleAnchor ? new Date(billingCycleAnchor) : now

                         // Calculate period dates automatically using the helper function from payment controller
                         const periodDates = subscriptionHelpers.calculatePeriodDates(updatedProject.billingCycle, cycleAnchor)

                         let subscriptionStatus = 'ACTIVE'
                         let projectStatus = 'ONGOING'

                         // Create subscription
                         const newSubscriptionData = {
                              userId: updatedProject.userId,
                              projectId: projectId,
                              billingCycle: updatedProject.billingCycle,
                              amount: updatedProject.totalPrice,
                              status: subscriptionStatus,
                              paymentMethod: 'BANK_TRANSFER',
                              billingCycleAnchor: cycleAnchor,
                              currentPeriodStart: periodDates.currentPeriodStart,
                              currentPeriodEnd: periodDates.currentPeriodEnd,
                              nextBillingDate: periodDates.nextBillingDate,
                              lastPaymentStatus: 'PAID',
                              manualPaymentVerifiedAt: now,
                              manualPaymentNote: manualPaymentNote || 'Initial bank transfer payment verified during payment method update',
                              paymentFailuresCount: 0
                         }

                         const newSubscription = await Subscription.create([newSubscriptionData], { session: dbSession })
                         subscriptionData = newSubscription[0]

                         // Update project with subscription and status
                         await Project.findByIdAndUpdate(
                              projectId,
                              {
                                   subscription: subscriptionData._id,
                                   status: projectStatus
                              },
                              { session: dbSession }
                         )

                         // Log the payment
                         await projectLogService.logPaymentDone(projectId, updatedProject.userId, updatedProject.totalPrice, { session: dbSession })

                         // Update the project object to reflect new status
                         updatedProject.status = projectStatus
                    }

                    await dbSession.commitTransaction()
                    dbSession.endSession()

                    const responseData = {
                         project: updatedProject
                    }

                    if (subscriptionData) {
                         responseData.subscription = subscriptionData
                         responseData.message = 'Payment method updated and initial bank transfer payment verified successfully'
                    } else {
                         responseData.message = 'Payment method updated successfully'
                    }

                    return httpResponse(req, res, 200, responseData.message, responseData)
               } catch (error) {
                    await dbSession.abortTransaction()
                    dbSession.endSession()
                    throw error
               }
          } catch (error) {
               httpError(next, error, req)
          }
     }
}
