'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
     ChevronDown,
     ChevronUp,
     LinkIcon,
     Filter,
     Columns,
     X,
     Check,
     Search,
     UserPlus,
     UserMinus,
     AlertTriangle,
     Users,
     Award,
     MoreVertical,
     Trash2
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-hot-toast'
import {
     Pagination,
     PaginationContent,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious,
     PaginationEllipsis
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Memoized TableRow component to prevent unnecessary re-renders
// eslint-disable-next-line react/display-name
const TableRow = memo(
     ({
          project,
          selectedColumns,
          selectedRows,
          onRowSelect,
          onAssign,
          onUnassign,
          onNavigate,
          userRole,
          hasValidTeamLead,
          hasValidManager,
          hasValidExecutive,
          hasValidStaff,
          getStaffTitle,
          formatDate,
          getStatusColor,
          formatStatus,
          extractDomain,
          isLoading,
          dropdownOpen, // ← ADD THIS
          onDropdownToggle, // ← ADD THIS
          onDeleteClick
     }) => {
          return (
               <tr className={`hover:bg-gray-50 transition-colors duration-200 ${isLoading ? 'bg-yellow-50' : ''}`}>
                    <td className="px-4 py-4 whitespace-nowrap">
                         <input
                              type="checkbox"
                              checked={selectedRows.includes(project._id)}
                              onChange={() => onRowSelect(project._id)}
                              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                         />
                    </td>
                    {selectedColumns.websiteUrl && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center justify-center">
                                   <a
                                        href={project.websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-500 hover:text-blue-700"
                                        title={project.websiteUrl}>
                                        <LinkIcon size={18} />
                                   </a>
                              </div>
                         </td>
                    )}
                    {selectedColumns.domain && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div
                                   className="text-sm text-gray-900 hover:text-blue-600 cursor-pointer transition-colors duration-200 hover:underline font-medium"
                                   onClick={() => onNavigate(project)}
                                   title="Click to view project details">
                                   {extractDomain(project.websiteUrl)}
                              </div>
                         </td>
                    )}
                    {selectedColumns.name && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">{project.name}</div>
                         </td>
                    )}
                    {selectedColumns.status && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                   className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(project.status)}`}>
                                   {formatStatus(project.status)}
                              </span>
                         </td>
                    )}
                    {selectedColumns.teamLead && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              {hasValidTeamLead(project) ? (
                                   <div className="flex items-center">
                                        <span className="font-medium">{project.teamLead.fullName}</span>
                                   </div>
                              ) : (
                                   <span className="text-gray-400 italic">Not assigned</span>
                              )}
                         </td>
                    )}
                    {selectedColumns.executive && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              {hasValidExecutive(project) ? (
                                   <div className="flex items-center">
                                        <span className="font-medium">{project.executive.fullName}</span>
                                   </div>
                              ) : (
                                   <span className="text-gray-400 italic">Not assigned</span>
                              )}
                         </td>
                    )}
                    {selectedColumns.manager && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              {hasValidManager(project) ? (
                                   <div className="flex items-center">
                                        <span className="font-medium">{project.manager.fullName}</span>
                                   </div>
                              ) : (
                                   <span className="text-gray-400 italic">Not assigned</span>
                              )}
                         </td>
                    )}
                    {selectedColumns.startDate && (
                         <td className="px-4 py-4 whitespace-nowrap">{project.startDate ? formatDate(project.startDate) : '-'}</td>
                    )}
                    {selectedColumns.billingCycle && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              {project.billingCycle.charAt(0) + project.billingCycle.slice(1).toLowerCase()}
                         </td>
                    )}
                    {/* {selectedColumns.totalPrice && <td className="px-4 py-4 whitespace-nowrap font-medium">${project.totalPrice}</td>} */}
                    {/* Actions Column with Three-Dot Menu */}
                    {/* Actions Column */}
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                         {userRole === 'admin' ? (
                              // Admin: Show three-dot menu with View and Delete
                              <div className="relative dropdown-menu">
                                   <button
                                        className="text-gray-600 hover:text-gray-900 p-1 hover:bg-gray-100 rounded"
                                        onClick={(e) => {
                                             e.stopPropagation()
                                             onDropdownToggle(project._id)
                                        }}
                                        disabled={isLoading}>
                                        <MoreVertical size={18} />
                                   </button>

                                   {/* Dropdown Menu */}
                                   {dropdownOpen === project._id && (
                                        <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                                             <div className="py-1">
                                                  <button
                                                       className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                                       onClick={(e) => {
                                                            e.stopPropagation()
                                                            onNavigate(project)
                                                            onDropdownToggle(null)
                                                       }}>
                                                       <LinkIcon
                                                            size={16}
                                                            className="mr-2"
                                                       />
                                                       View
                                                  </button>
                                                  <button
                                                       className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                                                       onClick={(e) => {
                                                            e.stopPropagation()
                                                            onDeleteClick(project)
                                                            onDropdownToggle(null)
                                                       }}>
                                                       <Trash2
                                                            size={16}
                                                            className="mr-2"
                                                       />
                                                       Delete Project
                                                  </button>
                                             </div>
                                        </div>
                                   )}
                              </div>
                         ) : (
                              // Non-Admin: Show direct View button
                              <button
                                   className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-md flex items-center transition-all duration-200"
                                   onClick={() => onNavigate(project)}
                                   disabled={isLoading}>
                                   <LinkIcon
                                        size={16}
                                        className="mr-2"
                                   />
                                   {userRole === 'executive' ? 'Go to Task' : 'View'}
                              </button>
                         )}
                    </td>
                    {/* Staff Actions Column */}
                    {userRole !== 'executive' && (
                         <td
                              className={`px-4 py-4 whitespace-nowrap text-sm font-medium bg-blue-50 border-l border-r border-blue-100 ${isLoading ? 'bg-yellow-100' : ''}`}>
                              <div className="flex space-x-2">
                                   {hasValidStaff(project) ? (
                                        <button
                                             className={`bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded-md flex items-center transition-all duration-200 ${
                                                  isLoading ? 'opacity-75 cursor-not-allowed' : ''
                                             }`}
                                             onClick={() => onUnassign(project)}
                                             disabled={isLoading}>
                                             {isLoading ? (
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-700 mr-1"></div>
                                             ) : (
                                                  <UserMinus
                                                       size={16}
                                                       className="mr-1"
                                                  />
                                             )}
                                             Unassign {userRole === 'team-lead' ? 'Executive' : userRole === 'manager' ? 'TL' : 'Manager'}
                                        </button>
                                   ) : (
                                        <button
                                             className={`bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1.5 rounded-md flex items-center transition-all duration-200 ${
                                                  isLoading ? 'opacity-75 cursor-not-allowed' : ''
                                             }`}
                                             onClick={() => onAssign(project)}
                                             disabled={isLoading}>
                                             {isLoading ? (
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700 mr-1"></div>
                                             ) : (
                                                  <UserPlus
                                                       size={16}
                                                       className="mr-1"
                                                  />
                                             )}
                                             Assign {getStaffTitle()}
                                             {(project.status === 'IN_TRIAL' || project.status === 'TRIALING') && (
                                                  <span className="ml-1 text-xs">(Trial)</span>
                                             )}
                                        </button>
                                   )}
                              </div>
                         </td>
                    )}
               </tr>
          )
     }
)

const ProjectsTable = () => {
     const [projects, setProjects] = useState([])
     const [loading, setLoading] = useState(true)
     // eslint-disable-next-line no-unused-vars
     const [error, setError] = useState(null)
     const [showFilters, setShowFilters] = useState(false)
     const [showColumns, setShowColumns] = useState(false)
     const [currentPage, setCurrentPage] = useState(1)
     const [totalPages, setTotalPages] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(10)
     const [dropdownOpen, setDropdownOpen] = useState(null) // Track which dropdown is open
     const [showDeleteModal, setShowDeleteModal] = useState(false)
     const [projectToDelete, setProjectToDelete] = useState(null)
     const [selectedColumns, setSelectedColumns] = useState({
          websiteUrl: true,
          domain: true,
          name: true,
          status: true,
          teamLead: true,
          executive: true,
          manager: true,
          startDate: true,
          billingCycle: true,
          totalPrice: true
     })
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')

     const [filters, setFilters] = useState({
          group: '',
          url: '',
          targetUrl: '',
          status: '',
          teamLead: '',
          lowContentScore: false
     })
     const [searchTerm, setSearchTerm] = useState('')
     // eslint-disable-next-line no-unused-vars
     const [filteredProjects, setFilteredProjects] = useState([])
     const [appliedFilters, setAppliedFilters] = useState({
          group: '',
          url: '',
          targetUrl: '',
          status: '',
          teamLead: '',
          lowContentScore: false
     })

     // Staff assignment states
     const [showAssignPanel, setShowAssignPanel] = useState(false)
     const [showUnassignPanel, setShowUnassignPanel] = useState(false)
     const [staffList, setStaffList] = useState([])
     const [loadingStaffList, setLoadingStaffList] = useState(false)
     const [selectedProject, setSelectedProject] = useState(null)
     const [selectedStaff, setSelectedStaff] = useState(null)
     const [isUpdating, setIsUpdating] = useState(false)

     // Row-level loading states instead of global loading
     const [rowLoadingStates, setRowLoadingStates] = useState({})

     const { api, user, deleteProject } = useAuth()
     // const { state } = useSidebar()

     // Determine user role
     const [userRole, setUserRole] = useState('') // "admin", "manager", or "team-lead"

     const navigate = useNavigate()

     // Debounce timer ref

     // Helper functions to check if staff is properly assigned
     const hasValidTeamLead = useCallback((project) => {
          return project.teamLead && project.teamLead._id && project.teamLead.fullName
     }, [])

     const hasValidManager = useCallback((project) => {
          return project.manager && project.manager._id && project.manager.fullName
     }, [])

     const hasValidExecutive = useCallback((project) => {
          return project.executive && project.executive._id && project.executive.fullName
     }, [])

     useEffect(() => {
          // Set user role based on auth context
          if (user && user.role) {
               setUserRole(user.role)
               // Hide billing and price columns for executive roles
               if (user.role === 'executive') {
                    setSelectedColumns((prev) => ({
                         ...prev,
                         billingCycle: false,
                         totalPrice: false
                    }))
               }
          }
     }, [user])

     // Get the appropriate staff type based on user role
     const getStaffType = () => {
          switch (userRole) {
               case 'admin':
                    return 'manager'
               case 'manager':
                    return 'team-lead'
               case 'team-lead':
                    return 'executive'
               default:
                    return ''
          }
     }

     // Get the appropriate staff title based on user role
     const getStaffTitle = () => {
          switch (userRole) {
               case 'admin':
                    return 'Manager'
               case 'manager':
                    return 'Team Leader'
               case 'team-lead':
                    return 'Executive'
               default:
                    return 'Staff'
          }
     }

     // Check if a project has the appropriate staff assigned based on user role
     const hasValidStaff = useCallback(
          (project) => {
               switch (userRole) {
                    case 'admin':
                         return hasValidManager(project)
                    case 'manager':
                         return hasValidTeamLead(project)
                    case 'team-lead':
                         return hasValidExecutive(project)
                    default:
                         return false
               }
          },
          [userRole, hasValidManager, hasValidTeamLead, hasValidExecutive]
     )
     const fetchProjects = async (page = currentPage, perPage = itemsPerPage, websiteurl = '') => {
          try {
               setLoading(true)
               setError(null)

               // Build query string with websiteUrl (camelCase) if provided
               let url = `api/v1/admin/projects/assigned?page=${page}&limit=${perPage}`
               if (websiteurl && websiteurl.trim()) {
                    url += `&websiteUrl=${encodeURIComponent(websiteurl.trim())}` // ← Changed to websiteUrl
               }

               // Use the auth context's API instance for making the request
               const response = await api.get(url)

               if (response.data && response.data.success) {
                    // Process projects to ensure all staff fields are properly handled
                    const processedProjects = (response.data.data.projects || []).map((project) => {
                         // Ensure teamLead is properly set
                         if (!project.teamLead || !project.teamLead._id || !project.teamLead.fullName) {
                              project.teamLead = null
                         }

                         // Ensure manager is properly set
                         if (!project.manager || !project.manager._id || !project.manager.fullName) {
                              project.manager = null
                         }

                         // Ensure executive is properly set
                         if (!project.executive || !project.executive._id || !project.executive.fullName) {
                              project.executive = null
                         }

                         return project
                    })

                    setProjects(processedProjects)
                    setCurrentPage(response.data.data.pagination?.currentPage || 1)
                    setTotalPages(response.data.data.pagination?.totalPages || 1)
               } else {
                    throw new Error(response.data?.message || 'Failed to fetch projects')
               }
          } catch (error) {
               setError(error.response?.data?.message || error.message || 'Failed to fetch projects')
               toast.error(error.response?.data?.message || error.message || 'Failed to fetch projects')
               // Set empty projects array in case of error
               setProjects([])
          } finally {
               setLoading(false)
          }
     }

     // Handle page change
     const handlePageChange = (page) => {
          if (page < 1 || page > totalPages || page === currentPage) return
          setCurrentPage(page)
          fetchProjects(page, itemsPerPage, searchTerm)
     }
     // Handle items per page change
     // Handle items per page change
     const handleItemsPerPageChange = (value) => {
          const newItemsPerPage = Number(value)
          setItemsPerPage(newItemsPerPage)
          setCurrentPage(1) // Reset to first page when changing items per page
          fetchProjects(1, newItemsPerPage, searchTerm)
     }

     // Function to generate page numbers with ellipsis
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPagesCount = totalPages

          if (totalPagesCount <= maxVisiblePages + 2) {
               for (let i = 1; i <= totalPagesCount; i++) {
                    pageNumbers.push(i)
               }
          } else {
               pageNumbers.push(1)
               if (currentPage <= maxVisiblePages - 2) {
                    for (let i = 2; i < maxVisiblePages + 1; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               } else if (currentPage >= totalPagesCount - (maxVisiblePages - 1)) {
                    pageNumbers.push('ellipsis')
                    for (let i = totalPagesCount - maxVisiblePages + 1; i < totalPagesCount; i++) {
                         pageNumbers.push(i)
                    }
               } else {
                    pageNumbers.push('ellipsis')
                    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               }
               pageNumbers.push(totalPagesCount)
          }
          return pageNumbers
     }

     // Fetch staff list based on user role
     const fetchStaffList = async () => {
          try {
               setLoadingStaffList(true)
               const response = await api.get('api/v1/admin/invited-admins')

               if (response.data && response.data.success) {
                    // Filter based on role
                    const roleToFilter = getStaffType()
                    const filteredStaff = response.data.data.filter((user) => user.role === roleToFilter)
                    setStaffList(filteredStaff)
               } else {
                    throw new Error(response.data?.message || `Failed to fetch ${getStaffTitle().toLowerCase()}s`)
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || `Failed to load ${getStaffTitle().toLowerCase()}s`)
          } finally {
               setLoadingStaffList(false)
          }
     }

     // Optimized assign staff function with row-level loading
     const assignStaff = async () => {
          if (!selectedProject?._id || !selectedStaff?._id) return

          try {
               // Set loading state for specific row
               setRowLoadingStates((prev) => ({ ...prev, [selectedProject._id]: true }))

               // Determine the endpoint based on user role
               let endpoint
               switch (userRole) {
                    case 'admin':
                         endpoint = `api/v1/admin/projects/${selectedProject._id}/manager`
                         break
                    case 'manager':
                         endpoint = `api/v1/admin/projects/${selectedProject._id}/team-lead`
                         break
                    case 'team-lead':
                         endpoint = `api/v1/admin/projects/${selectedProject._id}/executive`
                         break
                    default:
                         throw new Error('Invalid user role')
               }

               // The API expects the userId field
               const response = await api.post(endpoint, {
                    userId: selectedStaff._id
               })

               if (response.data && response.data.success) {
                    // Find the assigned staff details
                    const assignedStaff = staffList.find((staff) => staff._id === selectedStaff._id)

                    // Create update function for both state arrays
                    const updateProject = (project) => {
                         if (project._id === selectedProject._id) {
                              // Update the appropriate field based on role
                              switch (userRole) {
                                   case 'admin':
                                        return { ...project, manager: assignedStaff }
                                   case 'manager':
                                        return { ...project, teamLead: assignedStaff }
                                   case 'team-lead':
                                        return { ...project, executive: assignedStaff }
                                   default:
                                        return project
                              }
                         }
                         return project
                    }

                    // Update both projects and filteredProjects simultaneously
                    setProjects((prev) => prev.map(updateProject))
                    setFilteredProjects((prev) => prev.map(updateProject))

                    // Show success message from API or fallback to default
                    const successMessage =
                         response.data.message ||
                         (isUpdating ? `${getStaffTitle()} updated successfully!` : `${getStaffTitle()} assigned successfully!`)
                    toast.success(successMessage)
               } else {
                    throw new Error(response.data?.message || `Failed to assign ${getStaffTitle().toLowerCase()}`)
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || `Failed to assign ${getStaffTitle().toLowerCase()}`)
          } finally {
               // Clear loading state for specific row
               setRowLoadingStates((prev) => {
                    const newState = { ...prev }
                    delete newState[selectedProject._id]
                    return newState
               })
               setShowAssignPanel(false)
               setSelectedProject(null)
               setSelectedStaff(null)
               setIsUpdating(false)
          }
     }

     // Open assignment panel
     const openAssignPanel = (project, isUpdate = false) => {
          // Close other panels first
          setShowFilters(false)
          setShowColumns(false)
          setShowUnassignPanel(false)

          setSelectedProject(project)
          setSelectedStaff(null) // Reset selected staff
          setIsUpdating(isUpdate)
          fetchStaffList()
          setShowAssignPanel(true)
     }

     // Open unassignment panel
     const openUnassignPanel = useCallback((project) => {
          // Close other panels first
          setShowFilters(false)
          setShowColumns(false)
          setShowAssignPanel(false)

          setSelectedProject(project)
          setShowUnassignPanel(true)
     }, [])

     // Optimized unassign staff function with row-level loading
     const unassignStaff = async (projectId) => {
          if (!projectId) return

          try {
               // Set loading state for specific row
               setRowLoadingStates((prev) => ({ ...prev, [projectId]: true }))

               // Determine the endpoint based on user role
               let endpoint
               switch (userRole) {
                    case 'admin':
                         endpoint = `api/v1/admin/projects/${projectId}/manager`
                         break
                    case 'manager':
                         endpoint = `api/v1/admin/projects/${projectId}/team-lead`
                         break
                    case 'team-lead':
                         endpoint = `api/v1/admin/projects/${projectId}/executive`
                         break
                    default:
                         throw new Error('Invalid user role')
               }

               const response = await api.delete(endpoint)

               if (response.data && response.data.success) {
                    // Create update function for both state arrays
                    const updateProject = (project) => {
                         if (project._id === projectId) {
                              // Update the appropriate field based on role
                              switch (userRole) {
                                   case 'admin':
                                        return { ...project, manager: null }
                                   case 'manager':
                                        return { ...project, teamLead: null }
                                   case 'team-lead':
                                        return { ...project, executive: null }
                                   default:
                                        return project
                              }
                         }
                         return project
                    }

                    // Update both projects and filteredProjects simultaneously
                    setProjects((prev) => prev.map(updateProject))
                    setFilteredProjects((prev) => prev.map(updateProject))

                    // Show success message from API or fallback to default
                    const successMessage = response.data.message || `${getStaffTitle()} unassigned successfully!`
                    toast.success(successMessage)
               } else {
                    throw new Error(response.data?.message || `Failed to unassign ${getStaffTitle().toLowerCase()}`)
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || `Failed to unassign ${getStaffTitle().toLowerCase()}`)
          } finally {
               // Clear loading state for specific row
               setRowLoadingStates((prev) => {
                    const newState = { ...prev }
                    delete newState[projectId]
                    return newState
               })
               setShowUnassignPanel(false)
               setSelectedProject(null)
          }
     }

     const handleDeleteProject = async (projectId) => {
          if (!projectToDelete) return

          // Prevent double execution
          if (rowLoadingStates[projectId]) return

          try {
               setRowLoadingStates((prev) => ({ ...prev, [projectId]: true }))

               const response = await deleteProject(projectId)

               // Show backend message in toast
               if (response?.message) {
                    toast.success(response.message) // ← Backend message
               }

               // Refresh the projects list - FIX: use searchTerm instead of searchQuery
               await fetchProjects(currentPage, itemsPerPage) // Also removed searchTerm and filters as fetchProjects doesn't take them

               // Close modal
               setShowDeleteModal(false)
               setProjectToDelete(null)
          } catch (error) {
               // Show backend error message
               const errorMessage = error.response?.data?.message || error.message || 'An error occurred'
               toast.error(errorMessage) // ← Backend error message
          } finally {
               setRowLoadingStates((prev) => {
                    const newState = { ...prev }
                    delete newState[projectId]
                    return newState
               })
          }
     }

     // Close dropdown when clicking outside
     useEffect(() => {
          const handleClickOutside = (event) => {
               if (dropdownOpen && !event.target.closest('.dropdown-menu')) {
                    setDropdownOpen(null)
               }
          }

          document.addEventListener('mousedown', handleClickOutside)
          return () => document.removeEventListener('mousedown', handleClickOutside)
     }, [dropdownOpen])

     // Handle navigation
     const handleNavigate = useCallback(
          (project) => {
               if (userRole === 'executive') {
                    navigate(`/project-details/${project._id}`)
               } else {
                    navigate(`/project-details/${project._id}`)
               }
          },
          [navigate, userRole]
     )

     // Optimized filter functionality
     const applyFilters = useCallback(() => {
          setAppliedFilters({ ...filters })

          let filtered = [...projects]

          // Filter by URL
          if (filters.url) {
               filtered = filtered.filter((project) => project.websiteUrl.toLowerCase().includes(filters.url.toLowerCase()))
          }

          // Filter by status
          if (filters.status) {
               filtered = filtered.filter((project) => project.status === filters.status)
          }

          // Filter by team lead
          if (filters.teamLead) {
               filtered = filtered.filter((project) => hasValidTeamLead(project) && project.teamLead.fullName === filters.teamLead)
          }

          // Filter by group (project name)
          if (filters.group) {
               filtered = filtered.filter((project) => project.name.toLowerCase().includes(filters.group.toLowerCase()))
          }

          // Filter by target URL
          if (filters.targetUrl) {
               filtered = filtered.filter((project) => project.websiteUrl.toLowerCase().includes(filters.targetUrl.toLowerCase()))
          }

          // Filter by content score if needed
          if (filters.lowContentScore) {
               // This would need implementation based on your data structure
               // For example: filtered = filtered.filter(project => project.contentScore < project.competitorAvgScore)
          }

          setFilteredProjects(filtered)
     }, [filters, projects, hasValidTeamLead])

     const handleSearch = useCallback(
          (term) => {
               setSearchTerm(term)

               setCurrentPage(1)
               fetchProjects(1, itemsPerPage, term)
          },
          [itemsPerPage]
     )

     // Load projects on mount
     useEffect(() => {
          fetchProjects()
     }, [])

     // Optimized useEffect for filteredProjects
     // useEffect(() => {
     //      // Only apply filters if there are any active filters or search term
     //      const hasActiveFilters = Object.values(appliedFilters).some((value) => value !== '' && value !== false)
     //      const hasSearchTerm = searchTerm.trim() !== ''

     //      if (hasActiveFilters) {
     //           applyFilters()
     //      } else if (hasSearchTerm) {
     //           handleSearch(searchTerm)
     //      } else {
     //           // Only update if the reference has actually changed
     //           setFilteredProjects((prevFiltered) => {
     //                if (prevFiltered !== projects) {
     //                     return projects
     //                }
     //                return prevFiltered
     //           })
     //      }
     // }, [projects, appliedFilters, searchTerm, applyFilters, handleSearch])

     useEffect(() => {
          if (selectAll) {
               setSelectedRows(projects.map((project) => project._id))
          } else {
               if (selectedRows.length === projects.length) {
                    setSelectedRows([])
               }
          }
     }, [selectAll, projects])

     const formatDate = useCallback((dateString) => {
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }, [])

     const getStatusColor = useCallback((status) => {
          switch (status) {
               case 'ONGOING':
                    return 'bg-green-100 text-green-800'
               case 'IN_TRIAL':
               case 'TRIALING': // Handle possible typo in API response
                    return 'bg-yellow-100 text-yellow-800'
               case 'COMPLETED':
                    return 'bg-blue-100 text-blue-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }, [])

     const toggleColumn = useCallback(
          (column) => {
               setSelectedColumns({
                    ...selectedColumns,
                    [column]: !selectedColumns[column]
               })
          },
          [selectedColumns]
     )

     const formatStatus = useCallback((status) => {
          return status
               .replace('_', ' ')
               .toLowerCase()
               .replace(/\b\w/g, (l) => l.toUpperCase())
     }, [])

     const handleSort = useCallback(
          (field) => {
               if (sortField === field) {
                    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
               } else {
                    setSortField(field)
                    setSortDirection('asc')
               }
          },
          [sortField, sortDirection]
     )

     // Function to extract domain from URL
     const extractDomain = useCallback((url) => {
          try {
               if (!url) return '-'
               const domain = url.replace(/^https?:\/\//, '').split('/')[0]
               return domain
          } catch {
               return '-'
          }
     }, [])

     // const sortedProjects = [...filteredProjects].sort((a, b) => {
     //      if (!sortField) return 0

     //      let fieldA, fieldB

     //      // Handle nested fields
     //      if (sortField.includes('.')) {
     //           const [parent, child] = sortField.split('.')
     //           fieldA = a[parent] ? a[parent][child] : null
     //           fieldB = b[parent] ? b[parent][child] : null
     //      } else {
     //           fieldA = a[sortField]
     //           fieldB = b[sortField]
     //      }

     //      // Handle different data types
     //      if (typeof fieldA === 'string') {
     //           fieldA = fieldA.toLowerCase()
     //           fieldB = fieldB.toLowerCase()
     //      }

     //      if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1
     //      if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1
     //      return 0
     // })

     const handleRowSelect = useCallback(
          (projectId) => {
               if (selectedRows.includes(projectId)) {
                    setSelectedRows(selectedRows.filter((id) => id !== projectId))
                    if (selectAll) setSelectAll(false)
               } else {
                    setSelectedRows([...selectedRows, projectId])
                    if (selectedRows.length + 1 === projects.length) setSelectAll(true)
               }
          },
          [selectedRows, selectAll, projects.length]
     )

     const handleSelectAll = useCallback(() => {
          setSelectAll(!selectAll)
     }, [selectAll])

     const renderSortIcon = useCallback(
          (field) => {
               if (sortField !== field) return null
               return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
          },
          [sortField, sortDirection]
     )

     // Close other panels when opening a new one
     const openFilters = useCallback(() => {
          setShowColumns(false)
          setShowAssignPanel(false)
          setShowUnassignPanel(false)
          setShowFilters(true)
     }, [])

     const openColumns = useCallback(() => {
          setShowFilters(false)
          setShowAssignPanel(false)
          setShowUnassignPanel(false)
          setShowColumns(true)
     }, [])

     return (
          <div className="min-h-screen container rounded-xl bg-gray-50">
               <div className="container mx-auto px-4 py-6 max-w-full">
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                         {/* Header and Controls */}
                         <div className="border-b">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                                   <div className="flex items-center">
                                        <h2 className="text-2xl font-semibold">Assigned Projects</h2>
                                        <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{projects.length} found</div>
                                   </div>
                                   <div className="flex flex-col lg:flex-row lg:items-center gap-2">
                                        <div className="relative w-full lg:w-auto min-w-[250px]">
                                             <div className="flex items-center border rounded-md">
                                                  <div className="p-2 border-r">
                                                       <Search className="h-4 w-4 text-gray-400" />
                                                  </div>
                                                  <input
                                                       type="text"
                                                       placeholder="Search"
                                                       className="py-2 px-2 outline-none text-sm w-full"
                                                       value={searchTerm}
                                                       onChange={(e) => handleSearch(e.target.value)}
                                                  />
                                             </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <button
                                                  onClick={openFilters}
                                                  className="flex items-center px-3 py-2 rounded-md hover:bg-gray-200 border relative whitespace-nowrap">
                                                  <Filter
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Filters
                                                  {Object.values(appliedFilters).some((value) => value !== '' && value !== false) && (
                                                       <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                                            {Object.values(appliedFilters).filter((value) => value !== '' && value !== false).length}
                                                       </span>
                                                  )}
                                             </button>
                                             <button
                                                  onClick={openColumns}
                                                  className="flex items-center px-3 py-2 rounded-md hover:bg-gray-200 border whitespace-nowrap">
                                                  <Columns
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Columns
                                             </button>
                                        </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground whitespace-nowrap">Rows per page:</span>
                                        <Select
                                             value={itemsPerPage.toString()}
                                             onValueChange={(value) => handleItemsPerPageChange(value)}>
                                             <SelectTrigger className="w-[100px]">
                                                  <SelectValue />
                                             </SelectTrigger>
                                             <SelectContent>
                                                  <SelectItem value="10">10 rows</SelectItem>
                                                  <SelectItem value="20">20 rows</SelectItem>
                                                  <SelectItem value="30">30 rows</SelectItem>
                                             </SelectContent>
                                        </Select>
                                   </div>
                              </div>
                         </div>

                         {/* Table with responsive wrapper */}
                         <div className="overflow-x-auto">
                              <table className="w-full divide-y divide-gray-200">
                                   <thead className="bg-gray-50">
                                        <tr>
                                             <th className="w-10 px-4 py-3 bg-gray-50">
                                                  <input
                                                       type="checkbox"
                                                       checked={selectAll}
                                                       onChange={handleSelectAll}
                                                       className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                  />
                                             </th>
                                             {selectedColumns.websiteUrl && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('websiteUrl')}>
                                                       <div className="flex items-center">
                                                            URL
                                                            {renderSortIcon('websiteUrl')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.domain && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('websiteUrl')}>
                                                       <div className="flex items-center">
                                                            Domain Name
                                                            {renderSortIcon('websiteUrl')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.name && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('name')}>
                                                       <div className="flex items-center">
                                                            Project Name
                                                            {renderSortIcon('name')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.status && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('status')}>
                                                       <div className="flex items-center">
                                                            Status
                                                            {renderSortIcon('status')}
                                                       </div>
                                                  </th>
                                             )}

                                             {/* Non-sticky columns */}
                                             {selectedColumns.teamLead && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('teamLead.fullName')}>
                                                       <div className="flex items-center">
                                                            Team Lead
                                                            {renderSortIcon('teamLead.fullName')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.executive && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('executive.fullName')}>
                                                       <div className="flex items-center">
                                                            Executive
                                                            {renderSortIcon('executive.fullName')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.manager && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('manager.fullName')}>
                                                       <div className="flex items-center">
                                                            Manager
                                                            {renderSortIcon('manager.fullName')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.startDate && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('startDate')}>
                                                       <div className="flex items-center">
                                                            Start Date
                                                            {renderSortIcon('startDate')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.billingCycle && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('billingCycle')}>
                                                       <div className="flex items-center">
                                                            Billing Cycle
                                                            {renderSortIcon('billingCycle')}
                                                       </div>
                                                  </th>
                                             )}
                                             {/* {selectedColumns.totalPrice && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('totalPrice')}>
                                                       <div className="flex items-center">
                                                            Total Price
                                                            {renderSortIcon('totalPrice')}
                                                       </div>
                                                  </th>
                                             )} */}
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                             {/* Staff Actions Column */}
                                             {userRole !== 'executive' && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50 border-l border-r border-blue-100">
                                                       <div className="flex items-center">
                                                            {userRole === 'admin' ? (
                                                                 <>
                                                                      <Users className="h-4 w-4 mr-1 text-blue-600" />
                                                                      Manager Actions
                                                                 </>
                                                            ) : userRole === 'manager' ? (
                                                                 <>
                                                                      <UserPlus className="h-4 w-4 mr-1 text-blue-600" />
                                                                      Team Lead Actions
                                                                 </>
                                                            ) : (
                                                                 <>
                                                                      <Award className="h-4 w-4 mr-1 text-blue-600" />
                                                                      Executive Actions
                                                                 </>
                                                            )}
                                                       </div>
                                                  </th>
                                             )}
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {loading ? (
                                             <tr>
                                                  <td
                                                       colSpan="13"
                                                       className="px-4 py-4 text-center">
                                                       <div className="flex justify-center">
                                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : projects.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="13"
                                                       className="px-4 py-4 text-center">
                                                       No projects found
                                                  </td>
                                             </tr>
                                        ) : (
                                             projects.map((project) => (
                                                  <TableRow
                                                       key={project._id}
                                                       project={project}
                                                       selectedColumns={selectedColumns}
                                                       selectedRows={selectedRows}
                                                       onRowSelect={handleRowSelect}
                                                       onAssign={openAssignPanel} // ← Keep existing
                                                       onUnassign={openUnassignPanel} // ← Keep existing
                                                       onNavigate={handleNavigate} // ← Keep existing
                                                       userRole={userRole}
                                                       hasValidTeamLead={hasValidTeamLead}
                                                       hasValidManager={hasValidManager}
                                                       hasValidExecutive={hasValidExecutive}
                                                       hasValidStaff={hasValidStaff}
                                                       getStaffTitle={getStaffTitle}
                                                       formatDate={formatDate}
                                                       getStatusColor={getStatusColor}
                                                       formatStatus={formatStatus}
                                                       extractDomain={extractDomain}
                                                       isLoading={rowLoadingStates[project._id] || false}
                                                       dropdownOpen={dropdownOpen} // ← ADD THIS
                                                       onDropdownToggle={setDropdownOpen} // ← ADD THIS
                                                       onDeleteClick={(project) => {
                                                            // ← ADD THIS
                                                            setProjectToDelete(project)
                                                            setShowDeleteModal(true)
                                                       }}
                                                  />
                                             ))
                                        )}
                                   </tbody>
                              </table>
                         </div>

                         {/* Updated Pagination using shadcn/ui components */}
                         <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                   <div>
                                        <span>
                                             Page {currentPage} of {totalPages}
                                        </span>
                                   </div>
                              </div>

                              <div className="flex items-center space-x-6">
                                   <Pagination>
                                        <PaginationContent>
                                             <PaginationItem>
                                                  <PaginationPrevious
                                                       onClick={() => handlePageChange(currentPage - 1)}
                                                       disabled={currentPage === 1}
                                                       className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                                                  />
                                             </PaginationItem>

                                             {getPageNumbers().map((pageNum, idx) => (
                                                  <PaginationItem key={idx}>
                                                       {pageNum === 'ellipsis' ? (
                                                            <PaginationEllipsis />
                                                       ) : (
                                                            <PaginationLink
                                                                 onClick={() => handlePageChange(pageNum)}
                                                                 isActive={currentPage === pageNum}>
                                                                 {pageNum}
                                                            </PaginationLink>
                                                       )}
                                                  </PaginationItem>
                                             ))}

                                             <PaginationItem>
                                                  <PaginationNext
                                                       onClick={() => handlePageChange(currentPage + 1)}
                                                       disabled={currentPage === totalPages}
                                                       className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                                                  />
                                             </PaginationItem>
                                        </PaginationContent>
                                   </Pagination>
                              </div>
                         </div>
                    </div>
               </div>

               {/* Filter Panel - Slide in from right */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[600px] lg:w-[500px] xl:w-[600px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                         showFilters ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Filter
                                        size={20}
                                        className="mr-2"
                                   />
                                   Filter Projects
                              </h3>
                              <button
                                   onClick={() => setShowFilters(false)}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>
                         <div className="p-6 flex-1 overflow-y-auto">
                              <div className="grid grid-cols-1 gap-6">
                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Group</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, group: e.target.value }))}
                                                  value={filters.group}>
                                                  <option value="">All groups</option>
                                                  <option value="seo">SEO</option>
                                                  <option value="design">Design</option>
                                                  <option value="development">Development</option>
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">URL</h4>
                                        <input
                                             type="text"
                                             placeholder="Enter URL"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, url: e.target.value }))}
                                             value={filters.url}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Target URL</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, targetUrl: e.target.value }))}
                                                  value={filters.targetUrl}>
                                                  <option value="">All keywords</option>
                                                  <option value="homepage">Homepage</option>
                                                  <option value="services">Services</option>
                                                  <option value="blog">Blog</option>
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Status</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                                                  value={filters.status}>
                                                  <option value="">All Status</option>
                                                  <option value="ONGOING">Ongoing</option>
                                                  <option value="IN_TRIAL">In Trial</option>
                                                  <option value="TRIALING">In Trial</option> {/* Handle possible typo in API */}
                                                  <option value="COMPLETED">Completed</option>
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Team Lead</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, teamLead: e.target.value }))}
                                                  value={filters.teamLead}>
                                                  <option value="">All Team Leads</option>
                                                  {/* Dynamically generate team lead options from available projects */}
                                                  {Array.from(
                                                       new Set(projects.filter((p) => hasValidTeamLead(p)).map((p) => p.teamLead.fullName))
                                                  ).map((name) => (
                                                       <option
                                                            key={name}
                                                            value={name}>
                                                            {name}
                                                       </option>
                                                  ))}
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>
                              </div>
                         </div>
                         <div className="border-t p-4 flex justify-between bg-gray-50">
                              <button
                                   className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                   onClick={() => {
                                        setFilters({
                                             group: '',
                                             url: '',
                                             targetUrl: '',
                                             status: '',
                                             teamLead: '',
                                             lowContentScore: false
                                        })
                                   }}>
                                   <X className="h-4 w-4 mr-2" />
                                   Clear all
                              </button>
                              <button
                                   className="flex items-center text-sm px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
                                   onClick={() => {
                                        applyFilters()
                                        setShowFilters(false)
                                   }}>
                                   <Check className="h-4 w-4 mr-2" />
                                   Apply filters
                              </button>
                         </div>
                    </div>
               </div>

               {/* Columns Panel - Slide in from right */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[400px] lg:w-[350px] xl:w-[400px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                         showColumns ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Columns
                                        size={20}
                                        className="mr-2"
                                   />
                                   Customize Columns
                              </h3>
                              <button
                                   onClick={() => setShowColumns(false)}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>
                         <div className="p-4 flex-1 overflow-y-auto">
                              <div className="space-y-2">
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-teamlead"
                                             checked={selectedColumns.teamLead}
                                             onChange={() => toggleColumn('teamLead')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-teamlead"
                                             className="flex items-center justify-between w-full">
                                             <span>Team Lead</span>
                                             {selectedColumns.teamLead && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-executive"
                                             checked={selectedColumns.executive}
                                             onChange={() => toggleColumn('executive')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-executive"
                                             className="flex items-center justify-between w-full">
                                             <span>Executive</span>
                                             {selectedColumns.executive && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-manager"
                                             checked={selectedColumns.manager}
                                             onChange={() => toggleColumn('manager')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-manager"
                                             className="flex items-center justify-between w-full">
                                             <span>Manager</span>
                                             {selectedColumns.manager && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-startdate"
                                             checked={selectedColumns.startDate}
                                             onChange={() => toggleColumn('startDate')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-startdate"
                                             className="flex items-center justify-between w-full">
                                             <span>Start Date</span>
                                             {selectedColumns.startDate && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>

                                   {userRole !== 'executive' && (
                                        <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                             <input
                                                  type="checkbox"
                                                  id="col-billing"
                                                  checked={selectedColumns.billingCycle}
                                                  onChange={() => toggleColumn('billingCycle')}
                                                  className="mr-3 h-4 w-4 rounded text-blue-600"
                                             />
                                             <label
                                                  htmlFor="col-billing"
                                                  className="flex items-center justify-between w-full">
                                                  <span>Billing Cycle</span>
                                                  {selectedColumns.billingCycle && <span className="text-blue-600 ml-2">🔒</span>}
                                             </label>
                                        </div>
                                   )}

                                   {userRole !== 'executive' && (
                                        <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                             <input
                                                  type="checkbox"
                                                  id="col-price"
                                                  checked={selectedColumns.totalPrice}
                                                  onChange={() => toggleColumn('totalPrice')}
                                                  className="mr-3 h-4 w-4 rounded text-blue-600"
                                             />
                                             <label
                                                  htmlFor="col-price"
                                                  className="flex items-center justify-between w-full">
                                                  <span>Total Price</span>
                                                  {selectedColumns.totalPrice && <span className="text-blue-600 ml-2">🔒</span>}
                                             </label>
                                        </div>
                                   )}
                              </div>
                         </div>
                         <div className="border-t p-4 flex justify-end bg-gray-50">
                              <button
                                   className="flex items-center text-sm px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
                                   onClick={() => setShowColumns(false)}>
                                   <Check className="h-4 w-4 mr-2" />
                                   Done
                              </button>
                         </div>
                    </div>
               </div>

               {/* Assign Staff Panel - Slide in from right */}
               {userRole !== 'executive' && selectedProject && (
                    <div
                         className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[500px] lg:w-[450px] xl:w-[500px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                              showAssignPanel ? 'translate-x-0' : 'translate-x-full'
                         }`}>
                         <div className="flex flex-col h-full">
                              <div className="p-4 border-b flex items-center justify-between bg-orange-600 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <UserPlus
                                             size={20}
                                             className="mr-2"
                                        />
                                        Assign {getStaffTitle()}
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowAssignPanel(false)
                                             setSelectedProject(null)
                                             setSelectedStaff(null)
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-2">Project Details</h4>
                                        <div className="bg-gray-50 rounded-lg p-4">
                                             <p className="font-semibold text-gray-900">{selectedProject?.name}</p>
                                             <p className="text-sm text-gray-600 mt-1">{selectedProject?.websiteUrl}</p>
                                             {selectedProject && (
                                                  <span
                                                       className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-2 ${getStatusColor(selectedProject.status)}`}>
                                                       {formatStatus(selectedProject.status)}
                                                  </span>
                                             )}
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium text-gray-900 mb-4">Select {getStaffTitle()}</h4>
                                        {loadingStaffList ? (
                                             <div className="flex justify-center py-8">
                                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                                             </div>
                                        ) : staffList.length === 0 ? (
                                             <div className="text-center py-8">
                                                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                                  <p className="text-gray-500">No {getStaffTitle().toLowerCase()}s available</p>
                                             </div>
                                        ) : (
                                             <div className="space-y-3">
                                                  {staffList.map((staff) => (
                                                       <div
                                                            key={staff._id}
                                                            className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                                                                 selectedStaff?._id === staff._id
                                                                      ? 'bg-green-50 border-green-200 ring-2 ring-green-100'
                                                                      : 'hover:bg-gray-50 hover:border-gray-300'
                                                            }`}
                                                            onClick={() => setSelectedStaff(staff)}>
                                                            <div className="flex items-center justify-between">
                                                                 <div className="flex items-center flex-1">
                                                                      <input
                                                                           type="radio"
                                                                           name="staff-selection"
                                                                           checked={selectedStaff?._id === staff._id}
                                                                           onChange={() => setSelectedStaff(staff)}
                                                                           className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 mr-3"
                                                                      />
                                                                      <div className="flex-1">
                                                                           <div className="font-medium text-gray-900">{staff.fullName}</div>
                                                                           <div className="text-sm text-gray-600">{staff.email}</div>
                                                                           <div className="text-xs text-gray-400 mt-1">
                                                                                Joined: {new Date(staff.createdAt).toLocaleDateString()}
                                                                           </div>
                                                                      </div>
                                                                 </div>
                                                                 {selectedStaff?._id === staff._id && (
                                                                      <div className="ml-4">
                                                                           <Check className="h-5 w-5 text-green-600" />
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       </div>
                                                  ))}
                                             </div>
                                        )}
                                   </div>
                              </div>
                              <div className="border-t p-4 flex justify-between gap-3 bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowAssignPanel(false)
                                             setSelectedProject(null)
                                             setSelectedStaff(null)
                                        }}
                                        disabled={Object.keys(rowLoadingStates).length > 0}>
                                        Cancel
                                   </button>
                                   <button
                                        className={`flex items-center text-sm px-4 py-2 rounded-md transition-all duration-200 ${
                                             selectedStaff
                                                  ? 'bg-orange-600 text-white hover:bg-orange-700'
                                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                        onClick={assignStaff}
                                        disabled={!selectedStaff || Object.keys(rowLoadingStates).length > 0}>
                                        {selectedProject && rowLoadingStates[selectedProject._id] ? (
                                             <>
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                  Assigning...
                                             </>
                                        ) : (
                                             <>
                                                  <UserPlus
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  {isUpdating ? `Update ${getStaffTitle()}` : `Assign ${getStaffTitle()}`}
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Unassign Staff Panel - Slide in from right */}
               {userRole !== 'executive' && selectedProject && (
                    <div
                         className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[500px] lg:w-[450px] xl:w-[500px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                              showUnassignPanel ? 'translate-x-0' : 'translate-x-full'
                         }`}>
                         <div className="flex flex-col h-full">
                              <div className="p-4 border-b flex items-center justify-between bg-orange-600 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <AlertTriangle
                                             size={20}
                                             className="mr-2"
                                        />
                                        Confirm Unassignment
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowUnassignPanel(false)
                                             setSelectedProject(null)
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-2">Project Details</h4>
                                        <div className="bg-gray-50 rounded-lg p-4">
                                             <p className="font-semibold text-gray-900">{selectedProject?.name}</p>
                                             <p className="text-sm text-gray-600 mt-1">{selectedProject?.websiteUrl}</p>
                                             {selectedProject && (
                                                  <span
                                                       className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-2 ${getStatusColor(selectedProject.status)}`}>
                                                       {formatStatus(selectedProject.status)}
                                                  </span>
                                             )}
                                        </div>
                                   </div>

                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-4">Current Assignment</h4>
                                        {userRole === 'admin' && selectedProject?.manager ? (
                                             <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                                  <div className="flex items-center mb-2">
                                                       <Users className="h-5 w-5 text-red-600 mr-2" />
                                                       <span className="font-medium text-red-800">Current Manager</span>
                                                  </div>
                                                  <p className="font-medium text-gray-900">{selectedProject.manager.fullName}</p>
                                                  <p className="text-sm text-gray-600">{selectedProject.manager.email}</p>
                                             </div>
                                        ) : userRole === 'manager' && selectedProject?.teamLead ? (
                                             <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                                  <div className="flex items-center mb-2">
                                                       <UserPlus className="h-5 w-5 text-red-600 mr-2" />
                                                       <span className="font-medium text-red-800">Current Team Leader</span>
                                                  </div>
                                                  <p className="font-medium text-gray-900">{selectedProject.teamLead.fullName}</p>
                                                  <p className="text-sm text-gray-600">{selectedProject.teamLead.email}</p>
                                             </div>
                                        ) : userRole === 'team-lead' && selectedProject?.executive ? (
                                             <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                                  <div className="flex items-center mb-2">
                                                       <Award className="h-5 w-5 text-red-600 mr-2" />
                                                       <span className="font-medium text-red-800">Current Executive</span>
                                                  </div>
                                                  <p className="font-medium text-gray-900">{selectedProject.executive.fullName}</p>
                                                  <p className="text-sm text-gray-600">{selectedProject.executive.email}</p>
                                             </div>
                                        ) : null}
                                   </div>

                                   <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                        <div className="flex items-start">
                                             <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                                             <div>
                                                  <p className="text-sm font-medium text-yellow-800 mb-1">Warning</p>
                                                  <p className="text-sm text-yellow-700">
                                                       This action cannot be undone. The {getStaffTitle().toLowerCase()} will no longer be associated
                                                       with this project and will lose access to project-related tasks and data.
                                                  </p>
                                             </div>
                                        </div>
                                   </div>
                              </div>
                              <div className="border-t p-4 flex justify-end gap-3 bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowUnassignPanel(false)
                                             setSelectedProject(null)
                                        }}
                                        disabled={Object.keys(rowLoadingStates).length > 0}>
                                        Cancel
                                   </button>
                                   <button
                                        className="flex items-center text-sm px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50"
                                        onClick={() => selectedProject && unassignStaff(selectedProject._id)}
                                        disabled={selectedProject && rowLoadingStates[selectedProject._id]}>
                                        {selectedProject && rowLoadingStates[selectedProject._id] ? (
                                             <>
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                  Processing...
                                             </>
                                        ) : (
                                             <>
                                                  <UserMinus
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Unassign {getStaffTitle()}
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Delete Project Confirmation Modal */}
               {showDeleteModal && projectToDelete && (
                    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col">
                         <div className="flex flex-col h-full">
                              <div className="p-4 border-b flex items-center justify-between bg-red-600 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <AlertTriangle
                                             size={20}
                                             className="mr-2"
                                        />
                                        Confirm Delete
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowDeleteModal(false)
                                             setProjectToDelete(null)
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-2">Project Details</h4>
                                        <div className="bg-gray-50 rounded-lg p-4">
                                             <p className="font-semibold text-gray-900">{projectToDelete?.name}</p>
                                             <p className="text-sm text-gray-600 mt-1">{projectToDelete?.websiteUrl}</p>
                                             {projectToDelete && (
                                                  <span
                                                       className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-2 ${getStatusColor(projectToDelete.status)}`}>
                                                       {formatStatus(projectToDelete.status)}
                                                  </span>
                                             )}
                                        </div>
                                   </div>

                                   <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                        <div className="flex items-start">
                                             <AlertTriangle className="h-5 w-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                                             <div>
                                                  <p className="text-sm font-medium text-red-800 mb-1">Warning</p>
                                                  <p className="text-sm text-red-700">
                                                       This action cannot be undone. All project data, including tasks, assignments, and history will
                                                       be permanently deleted.
                                                  </p>
                                             </div>
                                        </div>
                                   </div>
                              </div>
                              <div className="border-t p-4 flex justify-end gap-3 bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowDeleteModal(false)
                                             setProjectToDelete(null)
                                        }}
                                        disabled={rowLoadingStates[projectToDelete._id]}>
                                        Cancel
                                   </button>
                                   <button
                                        className="flex items-center text-sm px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                                        onClick={() => handleDeleteProject(projectToDelete._id)}
                                        disabled={rowLoadingStates[projectToDelete._id]}>
                                        {rowLoadingStates[projectToDelete._id] ? (
                                             <>
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                  Deleting...
                                             </>
                                        ) : (
                                             <>
                                                  <Trash2
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Delete Project
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Overlay when panels are open */}
               {(showFilters || showColumns || showAssignPanel || showUnassignPanel || showDeleteModal) && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 z-40"
                         onClick={() => {
                              setShowFilters(false)
                              setShowColumns(false)
                              setShowAssignPanel(false)
                              setShowUnassignPanel(false)
                              setShowDeleteModal(false)
                              setProjectToDelete(null)
                              setSelectedProject(null)
                              setSelectedStaff(null)
                         }}></div>
               )}
          </div>
     )
}

export default ProjectsTable
