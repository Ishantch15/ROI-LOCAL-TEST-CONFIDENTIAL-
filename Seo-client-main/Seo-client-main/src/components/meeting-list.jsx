'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, X, Check, Search, ExternalLink, Plus, Calendar, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import {
     Pagination,
     PaginationContent,
     PaginationEllipsis,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const MeetingList = ({ projectId: initialProjectId }) => {
     const [meetings, setMeetings] = useState([])
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [debugInfo, setDebugInfo] = useState(null)
     const [selectedMeeting, setSelectedMeeting] = useState(null)
     const [activeTab, setActiveTab] = useState('ALL')

     // Pagination state
     const [currentPage, setCurrentPage] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(10)
     const [paginationInfo, setPaginationInfo] = useState(null)

     // Project selection for Create Meeting form
     const [projects, setProjects] = useState([])
     const [selectedProject, setSelectedProject] = useState('')

     // Table controls
     const [showCreateMeeting, setShowCreateMeeting] = useState(false)
     const [isRescheduling, setIsRescheduling] = useState(false)
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')
     const [searchTerm, setSearchTerm] = useState('')
     const [formData, setFormData] = useState({
          projectId: '',
          meetingURL: '',
          meetingScheduled: '',
          meetingTypeId: '',
          toMeet: []
     })
     const [availableUsers, setAvailableUsers] = useState([])
     const [availableMeetingTypes, setAvailableMeetingTypes] = useState([])
     const [isSubmitting, setIsSubmitting] = useState(false)

     const [formError, setFormError] = useState('')
     const [loadingUsers, setLoadingUsers] = useState(false)
     const [meetingToReschedule, setMeetingToReschedule] = useState(null)
     const [loadingAction, setLoadingAction] = useState(null) // Tracks which action is loading: 'cancel', 'done', or 'reschedule'

     // Use the auth context
     const { api, user } = useAuth()

     // Fetch projects on component mount
     useEffect(() => {
          const fetchProjects = async () => {
               try {
                    const response = await api.get('/api/v1/projects/assosiated')
                    if (response.data.success) {
                         setProjects(response.data.data.projects)

                         // If we have projects and no initial project is selected, select the first one for the form
                         if (response.data.data.projects.length > 0 && !initialProjectId) {
                              setSelectedProject(response.data.data.projects[0]._id)
                         }
                    } else {
                         toast.error(response.data.message || 'Failed to fetch projects')
                    }
               } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to fetch projects')
               }
          }

          if (user) {
               fetchProjects()
          }
     }, [user, initialProjectId, api])

     // Fetch meetings using the new participation API with pagination and status filter
     useEffect(() => {
          const fetchMeetings = async () => {
               try {
                    setLoading(true)
                    setError(null)

                    // Build query parameters
                    const params = new URLSearchParams({
                         page: currentPage.toString(),
                         limit: itemsPerPage.toString()
                    })

                    // Add status filter if not 'ALL'
                    if (activeTab !== 'ALL') {
                         params.append('status', activeTab)
                    }

                    const response = await api.get(`/api/v1/meetings/participation?${params}`)

                    if (response.data.success) {
                         // The API response already includes all the necessary data
                         // including populated projectId, creator, toMeet, and meetingTypeId
                         const meetingsData = response.data.data.meetings.map((meeting) => ({
                              ...meeting,
                              projectInfo: meeting.projectId
                                   ? {
                                          name: meeting.projectId.name,
                                          websiteUrl: meeting.projectId.websiteUrl
                                     }
                                   : null
                         }))

                         setMeetings(meetingsData)
                         setPaginationInfo(response.data.data.paginationInfo)
                    } else {
                         setError(response.data.message || 'Failed to fetch meetings')
                         toast.error(response.data.message || 'Failed to fetch meetings')
                    }
               } catch (err) {
                    // Only set error if it's not a 404 (no data)
                    if (err.response && err.response.status !== 404) {
                         setError(err.message || 'An error occurred while fetching meetings')
                         toast.error(err.response?.data?.message || 'Failed to fetch meetings')

                         // If we get HTML instead of JSON, capture it for debugging
                         if (err.response && !err.response.headers?.['content-type']?.includes('application/json')) {
                              const text = err.response.data
                              const preview = typeof text === 'string' ? text.substring(0, 100) : 'Non-text response'
                              setDebugInfo({
                                   contentType: err.response.headers?.['content-type'],
                                   responsePreview: preview
                              })
                         }
                    } else {
                         // For 404 or no meetings, just set empty array
                         setMeetings([])
                         setPaginationInfo(null)
                    }
               } finally {
                    setLoading(false)
               }
          }

          if (user) {
               fetchMeetings()
               // Reset selected meeting
               setSelectedMeeting(null)
               // Reset selected rows
               setSelectedRows([])
               setSelectAll(false)
          } else {
               setError('You must be logged in to view meetings')
               setLoading(false)
          }
     }, [api, user, currentPage, activeTab, itemsPerPage])

     // Handle tab change - reset to page 1 when changing status
     const handleTabChange = (newTab) => {
          setActiveTab(newTab)
          setCurrentPage(1) // Reset to first page when changing status
     }

     // Handle page change
     const handlePageChange = (page) => {
          setCurrentPage(page)
     }

     // Handle items per page change
     const handleItemsPerPageChange = (newItemsPerPage) => {
          setItemsPerPage(Number.parseInt(newItemsPerPage))
          setCurrentPage(1) // Reset to first page when changing items per page
     }

     // Function to generate page numbers with ellipsis
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPagesCount = paginationInfo?.totalPages || 1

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

     useEffect(() => {
          // Fetch available users and meeting types when the create meeting panel opens
          if (showCreateMeeting) {
               const fetchFormData = async () => {
                    try {
                         // Fetch meeting types from the API
                         const meetingTypesResponse = await api.get('/api/v1/meeting/types')

                         if (meetingTypesResponse.data.success) {
                              setAvailableMeetingTypes(meetingTypesResponse.data.data.meetingTypes)
                         } else {
                              toast.error(meetingTypesResponse.data.message || 'Failed to fetch meeting types')
                         }

                         // If not rescheduling, set default meeting time to 30 minutes from now
                         if (!isRescheduling) {
                              const thirtyMinutesFromNow = new Date(new Date().getTime() + 30 * 60000)
                              const formattedDateTime = thirtyMinutesFromNow.toISOString().slice(0, 16) // Format as YYYY-MM-DDTHH:MM

                              setFormData((prev) => ({
                                   ...prev,
                                   meetingScheduled: formattedDateTime
                              }))
                         }
                    } catch (err) {
                         toast.error(err.response?.data?.message || 'Failed to fetch meeting types')
                    }
               }

               fetchFormData()
          }
     }, [showCreateMeeting, api, isRescheduling])

     // Load users when project changes in form
     useEffect(() => {
          if (formData.projectId) {
               const fetchProjectUsers = async () => {
                    try {
                         setLoadingUsers(true)
                         const response = await api.get(`/api/v1/projects/${formData.projectId}/associate-user`)

                         if (response.data.success) {
                              // Extract user data from the response
                              const users = response.data.data.map((item) => item.user)
                              setAvailableUsers(users)
                         } else {
                              toast.error(response.data.message || 'Failed to fetch project users')
                         }
                    } catch (err) {
                         toast.error(err.response?.data?.message || 'Failed to fetch project users')
                    } finally {
                         setLoadingUsers(false)
                    }
               }

               fetchProjectUsers()
          }
     }, [formData.projectId, api])

     // Effect to prevent background scrolling when modals are open
     useEffect(() => {
          // Check if any modal is open
          const isModalOpen = showCreateMeeting || selectedMeeting

          if (isModalOpen) {
               // Disable scrolling on the body
               document.body.style.overflow = 'hidden'
          } else {
               // Re-enable scrolling when all modals are closed
               document.body.style.overflow = 'auto'
          }

          // Cleanup function to ensure scrolling is re-enabled when component unmounts
          return () => {
               document.body.style.overflow = 'auto'
          }
     }, [showCreateMeeting, selectedMeeting])

     const validateMeetingTime = (dateTimeString) => {
          const meetingTime = new Date(dateTimeString)
          const now = new Date()

          if (meetingTime <= now) {
               return 'Meeting time must be in the future'
          }

          return null
     }

     const handleCreateMeeting = async (e) => {
          e.preventDefault()

          // Validate required fields
          if (!formData.projectId || !formData.meetingURL || !formData.meetingScheduled || !formData.meetingTypeId || formData.toMeet.length === 0) {
               setFormError('Please fill in all required fields')
               return
          }

          // Validate meeting time
          const timeError = validateMeetingTime(formData.meetingScheduled)
          if (timeError) {
               setFormError(timeError)
               return
          }

          try {
               setIsSubmitting(true)
               setFormError('')

               if (isRescheduling && meetingToReschedule) {
                    // Format the date exactly as expected by the API with timezone
                    const date = new Date(formData.meetingScheduled)
                    const formattedDate = date.toISOString().replace('Z', '+00:00')

                    // Prepare request data with the exact field name expected by the API
                    const requestData = {
                         rescheduletAt: formattedDate
                    }

                    // Only include meetingURL if it's different from the original
                    if (formData.meetingURL !== meetingToReschedule.meetingURL) {
                         requestData.meetingURL = formData.meetingURL
                    }

                    // Make the API call
                    const response = await api.put(`/api/v1/meeting/${meetingToReschedule._id}/rescheduled`, requestData)

                    if (response.data && response.data.success) {
                         // Update the meeting in the local state
                         const updatedMeeting = response.data.data.meeting

                         // Add project info to the updated meeting for consistency
                         updatedMeeting.projectInfo = {
                              name: updatedMeeting.projectId?.name || meetingToReschedule.projectInfo?.name,
                              websiteUrl: updatedMeeting.projectId?.websiteUrl || meetingToReschedule.projectInfo?.websiteUrl
                         }

                         setMeetings(meetings.map((meeting) => (meeting._id === meetingToReschedule._id ? updatedMeeting : meeting)))

                         // Update selected meeting if it's still open
                         if (selectedMeeting && selectedMeeting._id === updatedMeeting._id) {
                              setSelectedMeeting(updatedMeeting)
                         }

                         // Show success message from API response
                         toast.success(response.data.message || 'Meeting rescheduled successfully!')
                    }
               } else {
                    // Handle creating a new meeting
                    const response = await api.post('/api/v1/meeting/create', {
                         projectId: formData.projectId,
                         meetingURL: formData.meetingURL,
                         scheduledAt: formData.meetingScheduled, // Using the correct field name for the API
                         meetingTypeId: formData.meetingTypeId,
                         toMeet: formData.toMeet
                    })

                    if (response.data.success) {
                         // Show success message from API response using react-hot-toast
                         toast.success(response.data.message || 'Meeting created successfully!')

                         // Refresh meetings to include the new one
                         refreshMeetings()
                    } else {
                         throw new Error(response.data.message || 'Failed to create meeting')
                    }
               }

               // Close the form and reset it
               setShowCreateMeeting(false)
               setIsRescheduling(false)
               setAvailableUsers([])
               setFormData({
                    projectId: '',
                    meetingURL: '',
                    meetingScheduled: '',
                    meetingTypeId: '',
                    toMeet: []
               })
               setMeetingToReschedule(null)
          } catch (err) {
               // Extract error message from API response if available
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while processing the meeting'
               setFormError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setIsSubmitting(false)
          }
     }

     // Function to refresh meetings using the new API
     const refreshMeetings = async () => {
          try {
               setLoading(true)

               // Build query parameters
               const params = new URLSearchParams({
                    page: currentPage.toString(),
                    limit: itemsPerPage.toString()
               })

               // Add status filter if not 'ALL'
               if (activeTab !== 'ALL') {
                    params.append('status', activeTab)
               }

               const response = await api.get(`/api/v1/meetings/participation?${params}`)

               if (response.data.success) {
                    // The API response already includes all the necessary data
                    const meetingsData = response.data.data.meetings.map((meeting) => ({
                         ...meeting,
                         // Add projectInfo for backward compatibility with existing code
                         projectInfo: {
                              name: meeting.projectId.name,
                              websiteUrl: meeting.projectId.websiteUrl
                         }
                    }))

                    setMeetings(meetingsData)
                    setPaginationInfo(response.data.data.paginationInfo)
                    setError(null) // Clear any previous errors
               }
          } catch (err) {
               toast.error(err.response?.data?.message || 'Failed to refresh meetings')
          } finally {
               setLoading(false)
          }
     }

     const handleInputChange = (e) => {
          const { name, value } = e.target
          setFormData({
               ...formData,
               [name]: value
          })

          // Clear error when user makes changes
          if (formError) {
               setFormError('')
          }
     }

     const handleUserSelection = (userId) => {
          setFormData((prev) => {
               if (prev.toMeet.includes(userId)) {
                    return {
                         ...prev,
                         toMeet: prev.toMeet.filter((id) => id !== userId)
                    }
               } else {
                    return {
                         ...prev,
                         toMeet: [...prev.toMeet, userId]
                    }
               }
          })
     }

     const handleSort = (field) => {
          if (sortField === field) {
               setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
          } else {
               setSortField(field)
               setSortDirection('asc')
          }
     }

     const renderSortIcon = (field) => {
          if (sortField !== field) return null
          return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
     }

     const handleRowSelect = (meetingId) => {
          if (selectedRows.includes(meetingId)) {
               setSelectedRows(selectedRows.filter((id) => id !== meetingId))
               if (selectAll) setSelectAll(false)
          } else {
               setSelectedRows([...selectedRows, meetingId])
               if (selectedRows.length + 1 === meetings.length) setSelectAll(true)
          }
     }

     const handleSelectAll = () => {
          setSelectAll(!selectAll)
          if (!selectAll) {
               setSelectedRows(meetings.map((meeting) => meeting._id))
          } else {
               setSelectedRows([])
          }
     }

     const handleMeetingClick = (meeting) => {
          setSelectedMeeting(meeting)
     }

     const handleJoinMeeting = (url, e) => {
          if (e) e.stopPropagation()
          window.open(url, '_blank')
     }

     const handleCloseDetails = () => {
          setSelectedMeeting(null)
     }

     // Function to handle meeting status changes using specific endpoints
     const handleMarkAsDone = async (meetingId) => {
          try {
               setLoadingAction('done')
               const response = await api.put(`/api/v1/meeting/${meetingId}/done`)

               if (response.data.success) {
                    // Update the meeting in the local state
                    const updatedMeeting = response.data.data.meeting

                    // Preserve the project info when updating the meeting
                    const existingMeeting = meetings.find((m) => m._id === meetingId)
                    if (existingMeeting && existingMeeting.projectInfo) {
                         updatedMeeting.projectInfo = existingMeeting.projectInfo
                    }

                    setMeetings(meetings.map((meeting) => (meeting._id === meetingId ? updatedMeeting : meeting)))

                    // If we're viewing the details of this meeting, update it there too
                    if (selectedMeeting && selectedMeeting._id === meetingId) {
                         setSelectedMeeting(updatedMeeting)
                    }

                    // Show success message from API response
                    toast.success(response.data.message || 'Meeting marked as done!')
               } else {
                    throw new Error(response.data.message || 'Failed to update meeting status')
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while updating the meeting'
               toast.error(errorMessage)
          } finally {
               setLoadingAction(null)
          }
     }

     const handleCancelMeeting = async (meetingId) => {
          try {
               setLoadingAction('cancel')

               // Make the API call
               const response = await api.put(`/api/v1/meeting/${meetingId}/cancel`)

               if (response.data.success) {
                    // Update the meeting in the local state
                    const updatedMeeting = response.data.data.meeting

                    // Preserve the project info when updating the meeting
                    const existingMeeting = meetings.find((m) => m._id === meetingId)
                    if (existingMeeting && existingMeeting.projectInfo) {
                         updatedMeeting.projectInfo = existingMeeting.projectInfo
                    }

                    setMeetings(meetings.map((meeting) => (meeting._id === meetingId ? updatedMeeting : meeting)))

                    // If we're viewing the details of this meeting, update it there too
                    if (selectedMeeting && selectedMeeting._id === meetingId) {
                         setSelectedMeeting(updatedMeeting)
                    }

                    // Show success message
                    toast.success(response.data.message || 'Meeting cancelled successfully!')

                    // Close the meeting details modal after cancellation
                    setSelectedMeeting(null)
               } else {
                    throw new Error(response.data.message || 'Failed to cancel meeting')
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while cancelling the meeting'
               toast.error(errorMessage)
          } finally {
               setLoadingAction(null)
          }
     }

     const handleOpenRescheduleModal = () => {
          if (selectedMeeting) {
               // Store the meeting being rescheduled
               setMeetingToReschedule(selectedMeeting)

               // Set the form data with the selected meeting's data
               const meetingToReschedule = selectedMeeting

               // Add one day to the current meeting date as default for rescheduling
               const meetingDate = new Date(meetingToReschedule.meetingScheduled)
               meetingDate.setDate(meetingDate.getDate() + 1)

               // Format the date for the datetime-local input
               const formattedDateTime = meetingDate.toISOString().slice(0, 16)

               // Prepare the participant IDs
               const participantIds = meetingToReschedule.toMeet.map((participant) =>
                    typeof participant === 'object' ? participant._id : participant
               )

               // Set the form data
               setFormData({
                    projectId: typeof meetingToReschedule.projectId === 'object' ? meetingToReschedule.projectId._id : meetingToReschedule.projectId,
                    meetingURL: meetingToReschedule.meetingURL,
                    meetingScheduled: formattedDateTime,
                    meetingTypeId:
                         typeof meetingToReschedule.meetingTypeId === 'object'
                              ? meetingToReschedule.meetingTypeId._id
                              : meetingToReschedule.meetingTypeId,
                    toMeet: participantIds
               })

               // Set rescheduling mode
               setIsRescheduling(true)

               // Open the create meeting panel
               setShowCreateMeeting(true)

               // Close the meeting details modal
               setSelectedMeeting(null)
          }
     }

     // Filter meetings based on active tab - now handled by API
     const filteredByStatus = meetings // No need to filter locally anymore

     // Apply search filter - keep this for client-side search
     const filteredMeetings = filteredByStatus.filter((meeting) => {
          if (!searchTerm) return true

          const searchLower = searchTerm.toLowerCase()
          return (
               (meeting.creator && meeting.creator.fullName?.toLowerCase().includes(searchLower)) ||
               (meeting.meetingTypeId && meeting.meetingTypeId.name?.toLowerCase().includes(searchLower)) ||
               (meeting.projectInfo && meeting.projectInfo.name?.toLowerCase().includes(searchLower)) ||
               (meeting.projectInfo && meeting.projectInfo.websiteUrl?.toLowerCase().includes(searchLower)) ||
               meeting.toMeet.some((p) => p.fullName?.toLowerCase().includes(searchLower))
          )
     })

     // Sort meetings - keep sorting for now
     const sortedMeetings = [...filteredMeetings].sort((a, b) => {
          if (!sortField) return 0

          let fieldA, fieldB

          // Handle nested fields
          if (sortField === 'creator') {
               fieldA = a.creator ? a.creator.fullName : ''
               fieldB = b.creator ? b.creator.fullName : ''
          } else if (sortField === 'meetingType') {
               fieldA = a.meetingTypeId ? a.meetingTypeId.name : ''
               fieldB = b.meetingTypeId ? b.meetingTypeId.name : ''
          } else if (sortField === 'project') {
               fieldA = a.projectInfo ? a.projectInfo.name : ''
               fieldB = b.projectInfo ? b.projectInfo.name : ''
          } else if (sortField === 'projectUrl') {
               fieldA = a.projectInfo ? a.projectInfo.websiteUrl : ''
               fieldB = b.projectInfo ? b.projectInfo.websiteUrl : ''
          } else {
               fieldA = a[sortField]
               fieldB = b[sortField]
          }

          // Handle different data types
          if (typeof fieldA === 'string') {
               fieldA = fieldA.toLowerCase()
               fieldB = fieldB.toLowerCase()
          }

          if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1
          if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1
          return 0
     })

     const getStatusColor = (status) => {
          switch (status) {
               case 'SCHEDULED':
                    return 'bg-blue-100 text-blue-800'
               case 'DONE':
                    return 'bg-green-100 text-green-800'
               case 'CANCELLED':
                    return 'bg-red-100 text-red-800'
               case 'RESCHEDULED':
                    return 'bg-amber-100 text-amber-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }

     const formatDate = (dateString) => {
          const options = {
               year: 'numeric',
               month: 'long',
               day: 'numeric',
               hour: '2-digit',
               minute: '2-digit'
          }
          return new Date(dateString).toLocaleDateString(undefined, options)
     }

     const formatShortDate = (dateString) => {
          const options = {
               month: 'short',
               day: 'numeric',
               hour: '2-digit',
               minute: '2-digit'
          }
          return new Date(dateString).toLocaleDateString(undefined, options)
     }

     // Helper function to check if meeting can be modified (not DONE or CANCELLED)
     const canModifyMeeting = (status) => {
          return status !== 'DONE' && status !== 'CANCELLED'
     }

     // Helper function to check if meeting can be joined (not DONE or CANCELLED)
     const canJoinMeeting = (status) => {
          return status !== 'DONE' && status !== 'CANCELLED'
     }

     // Helper function to get project name from meeting
     const getProjectName = (meeting) => {
          if (meeting.projectInfo) {
               return meeting.projectInfo.name
          }

          // Add null check here! 👇
          if (typeof meeting.projectId === 'object' && meeting.projectId !== null && meeting.projectId.name) {
               return meeting.projectId.name
          }

          const project = projects.find((p) => p._id === meeting.projectId)
          return project ? project.name : 'Unknown Project'
     }

     // Helper function to get project URL from meeting
     const getProjectUrl = (meeting) => {
          if (meeting.projectInfo && meeting.projectInfo.websiteUrl) {
               return meeting.projectInfo.websiteUrl
          }

          // Add null check here too! 👇
          if (typeof meeting.projectId === 'object' && meeting.projectId !== null && meeting.projectId.websiteUrl) {
               return meeting.projectId.websiteUrl
          }

          const project = projects.find((p) => p._id === meeting.projectId)
          return project && project.websiteUrl ? project.websiteUrl : ''
     }

     // Helper function to format URL for display (ensure it has http/https)
     const formatUrl = (url) => {
          if (!url) return ''
          if (url.startsWith('http://') || url.startsWith('https://')) {
               return url
          }
          return `https://${url}`
     }

     // Render table skeleton for loading state
     const renderTableSkeleton = () => {
          return (
               <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded mb-4 w-1/4"></div>
                    <div className="space-y-3">
                         {[...Array(5)].map((_, i) => (
                              <div
                                   key={i}
                                   className="grid grid-cols-9 gap-4">
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                              </div>
                         ))}
                    </div>
               </div>
          )
     }

     if (loading) {
          return (
               <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
                    {/* Header and Controls */}
                    <div className="border-b">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                              <div className="flex items-center mb-4 sm:mb-0">
                                   <h2 className="text-2xl font-semibold mr-2">Meetings</h2>
                                   <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">Loading...</div>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                                   <div className="relative w-full sm:w-auto">
                                        <div className="flex items-center border rounded-md w-full">
                                             <div className="p-2 border-r">
                                                  <Search className="h-4 w-4 text-gray-400" />
                                             </div>
                                             <input
                                                  type="text"
                                                  placeholder="Search"
                                                  className="py-2 px-2 outline-none text-sm w-full"
                                                  disabled
                                             />
                                        </div>
                                   </div>
                                   <div className="flex items-center space-x-2">
                                        <button
                                             onClick={() => {
                                                  setIsRescheduling(false)
                                                  setFormData({
                                                       projectId: selectedProject,
                                                       meetingURL: '',
                                                       meetingScheduled: '',
                                                       meetingTypeId: '',
                                                       toMeet: []
                                                  })
                                                  setShowCreateMeeting(true)
                                             }}
                                             className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white">
                                             <Plus
                                                  size={16}
                                                  className="mr-2"
                                             />
                                             Create Meeting
                                        </button>
                                   </div>
                              </div>
                         </div>

                         <div className="flex flex-wrap px-4 py-2 bg-gray-50">
                              <div className="flex flex-wrap gap-2">
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-orange-600 text-white">All</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Scheduled</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Done</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Cancelled</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Rescheduled</span>
                              </div>
                         </div>
                    </div>

                    {/* Table skeleton */}
                    {renderTableSkeleton()}
               </div>
          )
     }

     if (error) {
          return (
               <div className="bg-red-100 border border-red-200 rounded-lg p-5 text-center text-red-700">
                    <h3 className="font-semibold mb-2">Error Loading Meetings</h3>
                    <p className="mb-4">{error}</p>

                    {debugInfo && (
                         <div className="mb-4 text-left bg-white p-3 rounded-md text-xs overflow-auto max-h-40">
                              <p>
                                   <strong>Content-Type:</strong> {debugInfo.contentType || 'Not specified'}
                              </p>
                              <p>
                                   <strong>Response Preview:</strong>
                              </p>
                              <pre className="whitespace-pre-wrap break-all">{debugInfo.responsePreview}</pre>
                         </div>
                    )}

                    <div className="flex justify-center">
                         <button
                              onClick={() => window.location.reload()}
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors">
                              Try Again
                         </button>
                    </div>
               </div>
          )
     }

     return (
          <div className="relative">
               <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
                    {/* Header and Controls */}
                    <div className="border-b">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                              <div className="flex items-center mb-4 sm:mb-0">
                                   <h2 className="text-2xl font-semibold mr-2">Meetings</h2>
                                   <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">
                                        {paginationInfo ? `${paginationInfo.totalItems} total` : `${meetings.length} found`}
                                   </div>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                                   <div className="relative w-full sm:w-auto">
                                        <div className="flex items-center border rounded-md w-full">
                                             <div className="p-2 border-r">
                                                  <Search className="h-4 w-4 text-gray-400" />
                                             </div>
                                             <input
                                                  type="text"
                                                  placeholder="Search"
                                                  className="py-2 px-2 outline-none text-sm w-full"
                                                  value={searchTerm}
                                                  onChange={(e) => setSearchTerm(e.target.value)}
                                             />
                                        </div>
                                   </div>
                                   <div className="flex items-center space-x-2">
                                        <div className="flex items-center space-x-2">
                                             <span className="text-sm text-muted-foreground">Rows:</span>
                                             <Select
                                                  value={itemsPerPage.toString()}
                                                  onValueChange={handleItemsPerPageChange}>
                                                  <SelectTrigger className="w-[70px]">
                                                       <SelectValue />
                                                  </SelectTrigger>
                                                  <SelectContent>
                                                       <SelectItem value="5">5</SelectItem>
                                                       <SelectItem value="10">10</SelectItem>
                                                       <SelectItem value="25">25</SelectItem>
                                                  </SelectContent>
                                             </Select>
                                        </div>
                                        <button
                                             onClick={() => {
                                                  setIsRescheduling(false)
                                                  setFormData({
                                                       projectId: selectedProject,
                                                       meetingURL: '',
                                                       meetingScheduled: '',
                                                       meetingTypeId: '',
                                                       toMeet: []
                                                  })
                                                  setShowCreateMeeting(true)
                                             }}
                                             className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white">
                                             <Plus
                                                  size={16}
                                                  className="mr-2"
                                             />
                                             Create Meeting
                                        </button>
                                   </div>
                              </div>
                         </div>

                         <div className="flex flex-wrap px-4 py-2 bg-gray-50">
                              <div className="flex flex-wrap gap-2">
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'ALL' ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => handleTabChange('ALL')}>
                                        All
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'SCHEDULED' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => handleTabChange('SCHEDULED')}>
                                        Scheduled
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'DONE' ? 'bg-green-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => handleTabChange('DONE')}>
                                        Done
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'CANCELLED' ? 'bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => handleTabChange('CANCELLED')}>
                                        Cancelled
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'RESCHEDULED' ? 'bg-amber-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => handleTabChange('RESCHEDULED')}>
                                        Rescheduled
                                   </span>
                              </div>
                         </div>
                    </div>

                    {/* Table with sticky columns wrapper */}
                    <div className="w-full overflow-x-auto relative">
                         <table className="min-w-full divide-y divide-gray-200 table-fixed">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="w-10 px-4 py-3">
                                             <input
                                                  type="checkbox"
                                                  checked={selectAll}
                                                  onChange={handleSelectAll}
                                                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                             />
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('status')}>
                                             <div className="flex items-center">
                                                  Status
                                                  {renderSortIcon('status')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('meetingScheduled')}>
                                             <div className="flex items-center">
                                                  Date & Time
                                                  {renderSortIcon('meetingScheduled')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('project')}>
                                             <div className="flex items-center">
                                                  Project
                                                  {renderSortIcon('project')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('projectUrl')}>
                                             <div className="flex items-center">
                                                  Project URL
                                                  {renderSortIcon('projectUrl')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('meetingType')}>
                                             <div className="flex items-center">
                                                  Meeting Type
                                                  {renderSortIcon('meetingType')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('creator')}>
                                             <div className="flex items-center">
                                                  Creator
                                                  {renderSortIcon('creator')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                             <div className="flex items-center">Participants</div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                             Actions
                                        </th>
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {sortedMeetings.length === 0 ? (
                                        <tr>
                                             <td
                                                  colSpan="9"
                                                  className="px-4 py-4 text-center text-gray-500">
                                                  No {activeTab !== 'ALL' ? activeTab.toLowerCase() : ''} meetings found
                                             </td>
                                        </tr>
                                   ) : (
                                        sortedMeetings.map((meeting) => (
                                             <tr
                                                  key={meeting._id}
                                                  className="hover:bg-gray-50">
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <input
                                                            type="checkbox"
                                                            checked={selectedRows.includes(meeting._id)}
                                                            onChange={() => handleRowSelect(meeting._id)}
                                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                       />
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <span
                                                            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(meeting.status)}`}>
                                                            {meeting.status}
                                                       </span>
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {formatShortDate(meeting.meetingScheduled)}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                       {getProjectName(meeting)}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {getProjectUrl(meeting) ? (
                                                            <a
                                                                 href={formatUrl(getProjectUrl(meeting))}
                                                                 target="_blank"
                                                                 rel="noopener noreferrer"
                                                                 className="text-blue-600 hover:underline flex items-center">
                                                                 {getProjectUrl(meeting)}
                                                                 <ExternalLink
                                                                      size={12}
                                                                      className="ml-1"
                                                                 />
                                                            </a>
                                                       ) : (
                                                            <span className="text-gray-400">-</span>
                                                       )}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                       {meeting.meetingTypeId ? (
                                                            <span className="font-medium text-blue-600">
                                                                 {typeof meeting.meetingTypeId === 'object'
                                                                      ? meeting.meetingTypeId.name
                                                                      : meeting.meetingTypeId}
                                                            </span>
                                                       ) : (
                                                            <span className="text-gray-400">-</span>
                                                       )}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {typeof meeting.creator === 'object' ? meeting.creator.fullName : meeting.creator}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <div className="flex flex-wrap gap-1">
                                                            {meeting.toMeet.slice(0, 2).map((participant, index) => (
                                                                 <span
                                                                      key={index}
                                                                      className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                                                      {typeof participant === 'object' ? participant.fullName : participant}
                                                                 </span>
                                                            ))}
                                                            {meeting.toMeet.length > 2 && (
                                                                 <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                                                      <button onClick={() => handleMeetingClick(meeting)}>
                                                                           +{meeting.toMeet.length - 2} more
                                                                      </button>
                                                                 </span>
                                                            )}
                                                       </div>
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <div className="flex justify-start space-x-2">
                                                            {/* Only show Join button if meeting is not DONE or CANCELLED */}
                                                            {canJoinMeeting(meeting.status) && (
                                                                 <button
                                                                      onClick={(e) => {
                                                                           e.stopPropagation()
                                                                           handleJoinMeeting(meeting.meetingURL)
                                                                      }}
                                                                      className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded text-xs transition-colors flex items-center">
                                                                      <ExternalLink
                                                                           size={12}
                                                                           className="mr-1"
                                                                      />
                                                                      Join
                                                                 </button>
                                                            )}
                                                            <button
                                                                 onClick={() => handleMeetingClick(meeting)}
                                                                 className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs transition-colors">
                                                                 Details
                                                            </button>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ))
                                   )}
                              </tbody>
                         </table>
                    </div>

                    {/* Pagination - Always show if there are meetings or multiple pages */}
                    {(meetings.length > 0 || (paginationInfo && paginationInfo.totalPages > 1)) && (
                         <div className="px-4 py-4 bg-gray-50 border-t border-gray-200 sm:px-6">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0">
                                   <div>
                                        <p className="text-sm text-gray-700">
                                             {paginationInfo ? (
                                                  <>
                                                       Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                                                       <span className="font-medium">
                                                            {Math.min(currentPage * itemsPerPage, paginationInfo.totalItems)}
                                                       </span>{' '}
                                                       of <span className="font-medium">{paginationInfo.totalItems}</span> meetings
                                                  </>
                                             ) : (
                                                  `Showing ${meetings.length} meetings`
                                             )}
                                        </p>
                                   </div>

                                   {/* Shadcn Pagination */}
                                   {paginationInfo && paginationInfo.totalPages > 1 && (
                                        <Pagination>
                                             <PaginationContent>
                                                  {paginationInfo.hasPrevPage && (
                                                       <PaginationItem>
                                                            <PaginationPrevious
                                                                 href="#"
                                                                 onClick={(e) => {
                                                                      e.preventDefault()
                                                                      handlePageChange(currentPage - 1)
                                                                 }}
                                                            />
                                                       </PaginationItem>
                                                  )}

                                                  {/* Show page numbers */}
                                                  {getPageNumbers().map((pageNumber, idx) => {
                                                       if (pageNumber === 'ellipsis') {
                                                            return (
                                                                 <PaginationItem key={`ellipsis-${idx}`}>
                                                                      <PaginationEllipsis />
                                                                 </PaginationItem>
                                                            )
                                                       }

                                                       return (
                                                            <PaginationItem key={pageNumber}>
                                                                 <PaginationLink
                                                                      href="#"
                                                                      isActive={pageNumber === currentPage}
                                                                      onClick={(e) => {
                                                                           e.preventDefault()
                                                                           handlePageChange(pageNumber)
                                                                      }}>
                                                                      {pageNumber}
                                                                 </PaginationLink>
                                                            </PaginationItem>
                                                       )
                                                  })}

                                                  {paginationInfo.hasNextPage && (
                                                       <PaginationItem>
                                                            <PaginationNext
                                                                 href="#"
                                                                 onClick={(e) => {
                                                                      e.preventDefault()
                                                                      handlePageChange(currentPage + 1)
                                                                 }}
                                                            />
                                                       </PaginationItem>
                                                  )}
                                             </PaginationContent>
                                        </Pagination>
                                   )}
                              </div>
                         </div>
                    )}
               </div>

               {/* Create Meeting Panel - Only render when needed */}
               {showCreateMeeting && (
                    <div className="fixed top-0 right-0 h-full w-full md:w-[500px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out translate-x-0">
                         <div className="flex flex-col h-full">
                              <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <Calendar
                                             size={20}
                                             className="mr-2"
                                        />
                                        {isRescheduling ? 'Reschedule Meeting' : 'Create New Meeting'}
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowCreateMeeting(false)
                                             setIsRescheduling(false)
                                             setFormData({
                                                  projectId: '',
                                                  meetingURL: '',
                                                  meetingScheduled: '',
                                                  meetingTypeId: '',
                                                  toMeet: []
                                             })
                                             setAvailableUsers([])
                                             setMeetingToReschedule(null)
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   {formError && <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md">{formError}</div>}
                                   <form
                                        onSubmit={handleCreateMeeting}
                                        className="space-y-6">
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="projectId"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Select Project <span className="text-red-500">*</span>
                                             </label>
                                             <select
                                                  id="projectId"
                                                  name="projectId"
                                                  value={formData.projectId || ''}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                                  disabled={isRescheduling}>
                                                  <option value="">Select a project</option>
                                                  {projects.map((project) => (
                                                       <option
                                                            key={project._id}
                                                            value={project._id}>
                                                            {project.name} ({project.websiteUrl})
                                                       </option>
                                                  ))}
                                             </select>
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="meetingURL"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Meeting URL <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="url"
                                                  id="meetingURL"
                                                  name="meetingURL"
                                                  value={formData.meetingURL}
                                                  onChange={handleInputChange}
                                                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="meetingScheduled"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Meeting Date & Time <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="datetime-local"
                                                  id="meetingScheduled"
                                                  name="meetingScheduled"
                                                  value={formData.meetingScheduled}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                             <p className="text-xs text-gray-500">Meeting time must be in the future</p>
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="meetingTypeId"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Meeting Type <span className="text-red-500">*</span>
                                             </label>
                                             <select
                                                  id="meetingTypeId"
                                                  name="meetingTypeId"
                                                  value={formData.meetingTypeId}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                                  disabled={isRescheduling}>
                                                  <option value="">Select a meeting type</option>
                                                  {availableMeetingTypes.map((type) => (
                                                       <option
                                                            key={type._id}
                                                            value={type._id}>
                                                            {type.name}
                                                       </option>
                                                  ))}
                                             </select>
                                        </div>

                                        <div className="space-y-2">
                                             <label className="text-sm font-medium text-gray-700 flex items-center">
                                                  <Users
                                                       size={16}
                                                       className="mr-1"
                                                  />
                                                  Participants <span className="text-red-500">*</span>
                                             </label>
                                             <div className="border rounded-md p-3 max-h-60 overflow-y-auto">
                                                  {loadingUsers ? (
                                                       <p className="text-gray-500 text-sm">Loading users...</p>
                                                  ) : availableUsers.length === 0 ? (
                                                       <p className="text-gray-500 text-sm">Select a project to see available users</p>
                                                  ) : (
                                                       <div className="space-y-2">
                                                            {availableUsers.map((user) => (
                                                                 <div
                                                                      key={user._id}
                                                                      className="flex items-center">
                                                                      <input
                                                                           type="checkbox"
                                                                           id={`user-${user._id}`}
                                                                           checked={formData.toMeet.includes(user._id)}
                                                                           onChange={() => handleUserSelection(user._id)}
                                                                           className="mr-2 h-4 w-4 rounded text-blue-600"
                                                                           disabled={isRescheduling}
                                                                      />
                                                                      <label
                                                                           htmlFor={`user-${user._id}`}
                                                                           className="text-sm">
                                                                           {user.fullName}
                                                                      </label>
                                                                 </div>
                                                            ))}
                                                       </div>
                                                  )}
                                             </div>
                                             <p className="text-xs text-gray-500">Selected: {formData.toMeet.length} participants</p>
                                        </div>
                                   </form>
                              </div>
                              <div className="border-t p-4 flex justify-between bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowCreateMeeting(false)
                                             setIsRescheduling(false)
                                             setFormData({
                                                  projectId: '',
                                                  meetingURL: '',
                                                  meetingScheduled: '',
                                                  meetingTypeId: '',
                                                  toMeet: []
                                             })
                                             setAvailableUsers([]) // Clear the available users
                                             setMeetingToReschedule(null)
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        className="flex items-center text-sm px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-300"
                                        onClick={handleCreateMeeting}
                                        disabled={isSubmitting}>
                                        {isSubmitting ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                  {isRescheduling ? 'Rescheduling...' : 'Creating...'}
                                             </>
                                        ) : (
                                             <>
                                                  <Check className="h-4 w-4 mr-2" />
                                                  {isRescheduling ? 'Reschedule Meeting' : 'Create Meeting'}
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Update the overlay to also be conditional */}
               {showCreateMeeting && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                         onClick={() => setShowCreateMeeting(false)}></div>
               )}

               {/* Meeting Details Modal - Added backdrop blur */}
               {selectedMeeting && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                         <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative">
                              <button
                                   className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                   onClick={handleCloseDetails}>
                                   ×
                              </button>

                              <h3 className="text-xl font-semibold text-gray-900 mb-6">Meeting Details</h3>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Status:</span>
                                        <span
                                             className={`inline-block px-2 py-1 rounded text-xs font-semibold uppercase ${getStatusColor(selectedMeeting.status)} self-start`}>
                                             {selectedMeeting.status}
                                        </span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Scheduled:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedMeeting.meetingScheduled)}</span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Project:</span>
                                        <span className="text-sm text-gray-800 font-medium">{getProjectName(selectedMeeting)}</span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Project URL:</span>
                                        {getProjectUrl(selectedMeeting) ? (
                                             <a
                                                  href={formatUrl(getProjectUrl(selectedMeeting))}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-sm text-blue-500 hover:underline break-all flex items-center">
                                                  {getProjectUrl(selectedMeeting)}
                                                  <ExternalLink
                                                       size={12}
                                                       className="ml-1 flex-shrink-0"
                                                  />
                                             </a>
                                        ) : (
                                             <span className="text-sm text-gray-400">-</span>
                                        )}
                                   </div>

                                   {selectedMeeting.meetingTypeId && (
                                        <div className="flex flex-col">
                                             <span className="text-xs text-gray-500 mb-1">Meeting Type:</span>
                                             <span className="text-sm text-gray-800">
                                                  {typeof selectedMeeting.meetingTypeId === 'object'
                                                       ? selectedMeeting.meetingTypeId.name
                                                       : selectedMeeting.meetingTypeId}
                                             </span>
                                        </div>
                                   )}

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Meeting ID:</span>
                                        <span className="text-sm text-gray-800 break-all">{selectedMeeting._id}</span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Creator:</span>
                                        <span className="text-sm text-gray-800">
                                             {typeof selectedMeeting.creator === 'object'
                                                  ? selectedMeeting.creator.fullName
                                                  : selectedMeeting.creator}
                                        </span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Created:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedMeeting.createdAt)}</span>
                                   </div>

                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Last Updated:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedMeeting.updatedAt)}</span>
                                   </div>

                                   <div className="flex flex-col col-span-full">
                                        <span className="text-xs text-gray-500 mb-1">Meeting URL:</span>
                                        <a
                                             href={selectedMeeting.meetingURL}
                                             target="_blank"
                                             rel="noopener noreferrer"
                                             className="text-sm text-blue-500 hover:underline break-all">
                                             {selectedMeeting.meetingURL}
                                        </a>
                                   </div>

                                   <div className="flex flex-col col-span-full">
                                        <span className="text-xs text-gray-500 mb-1">Participants:</span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                             {selectedMeeting.toMeet.map((participant, index) => (
                                                  <div
                                                       key={index}
                                                       className="bg-gray-100 px-2 py-1 rounded text-xs text-gray-600">
                                                       {typeof participant === 'object' ? participant.fullName : participant}
                                                  </div>
                                             ))}
                                        </div>
                                   </div>
                              </div>

                              <div className="flex flex-wrap gap-3 justify-end mt-4">
                                   {/* Join Meeting button - only show for meetings that are not cancelled or done */}
                                   {canJoinMeeting(selectedMeeting.status) && (
                                        <button
                                             className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={() => handleJoinMeeting(selectedMeeting.meetingURL)}>
                                             <ExternalLink size={16} />
                                             <span>Join Meeting</span>
                                        </button>
                                   )}

                                   {/* Show reschedule button only for meetings that can be modified */}
                                   {canModifyMeeting(selectedMeeting.status) && (
                                        <button
                                             className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={handleOpenRescheduleModal}
                                             disabled={loadingAction !== null}>
                                             {loadingAction === 'reschedule' ? (
                                                  <>
                                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>Processing...</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <Calendar size={16} />
                                                       <span>Reschedule</span>
                                                  </>
                                             )}
                                        </button>
                                   )}

                                   {/* Cancel button only for meetings that can be modified */}
                                   {canModifyMeeting(selectedMeeting.status) && (
                                        <button
                                             className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={() => handleCancelMeeting(selectedMeeting._id)}
                                             disabled={loadingAction !== null}>
                                             {loadingAction === 'cancel' ? (
                                                  <>
                                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>Processing...</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <X size={16} />
                                                       <span>Cancel Meeting</span>
                                                  </>
                                             )}
                                        </button>
                                   )}

                                   {/* Mark as Done button only for scheduled and rescheduled meetings */}
                                   {(selectedMeeting.status === 'SCHEDULED' || selectedMeeting.status === 'RESCHEDULED') && (
                                        <button
                                             className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={() => handleMarkAsDone(selectedMeeting._id)}
                                             disabled={loadingAction !== null}>
                                             {loadingAction === 'done' ? (
                                                  <>
                                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>Processing...</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <Check size={16} />
                                                       <span>Mark as Done</span>
                                                  </>
                                             )}
                                        </button>
                                   )}
                              </div>
                         </div>
                    </div>
               )}
          </div>
     )
}

export default MeetingList
