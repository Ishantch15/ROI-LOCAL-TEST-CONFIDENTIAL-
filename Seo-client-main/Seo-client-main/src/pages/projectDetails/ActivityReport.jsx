'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogOverlay,
     AlertDialogPortal
} from '@/components/ui/alert-dialog'

import {
     CalendarIcon,
     RefreshCw,
     CheckCircle2,
     BarChart3,
     Calendar,
     Globe,
     ChevronRight,
     ExternalLink,
     ChevronLeft,
     AlertCircle,
     ChevronUp,
     Check,
     X,
     Clock,
     Lock,
     Send
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const Activities = () => {
     const [monthlyActivity, setMonthlyActivity] = useState(null)
     const [activitiesDetails, setActivitiesDetails] = useState({})
     const [loading, setLoading] = useState(true)
     const [loadingDetails, setLoadingDetails] = useState(false)
     // eslint-disable-next-line no-unused-vars
     const [expandedActivities, setExpandedActivities] = useState({})
     // eslint-disable-next-line no-unused-vars
     const [expandedKeywords, setExpandedKeywords] = useState({})
     const [pagination, setPagination] = useState(null)
     const [currentPage, setCurrentPage] = useState(1)
     const [showScrollTop, setShowScrollTop] = useState(false)
     const [error, setError] = useState(null)
     const [processingApproval, setProcessingApproval] = useState({})
     const [sendingWeeklyReport, setSendingWeeklyReport] = useState(false)

     // Modal state for completed activities
     const [activitiesModal, setActivitiesModal] = useState({
          isOpen: false,
          serviceItem: null,
          activities: []
     })

     // Approval dialog state
     const [approvalDialog, setApprovalDialog] = useState({
          isOpen: false,
          activityId: null
     })

     // Rejection dialog state
     const [rejectionDialog, setRejectionDialog] = useState({
          isOpen: false,
          activityId: null,
          rejectionNote: ''
     })

     const formatTraffic = (traffic) => {
          if (traffic >= 1000000) {
               return `${(traffic / 1000000).toFixed(1)}M`
          } else if (traffic >= 1000) {
               return `${(traffic / 1000).toFixed(1)}K`
          }
          return traffic.toString()
     }

     // Weekly report dialog state
     const [weeklyReportDialog, setWeeklyReportDialog] = useState({
          isOpen: false,
          monthlyReportId: null
     })

     // Get auth context and API instance
     const { api, user } = useAuth()
     const { projectId } = useParams()

     // Color palette for rotating service item cards
     const cardColorPalette = [
          {
               gradient: 'from-orange-50 to-orange-100',
               text: 'text-orange-900',
               progress: 'bg-orange-500',
               border: 'border-orange-200',
               badge: 'bg-orange-100 text-orange-800 border-orange-200'
          },
          {
               gradient: 'from-teal-50 to-teal-100',
               text: 'text-teal-900',
               progress: 'bg-teal-500',
               border: 'border-teal-200',
               badge: 'bg-teal-100 text-teal-800 border-teal-200'
          },
          {
               gradient: 'from-rose-50 to-rose-100',
               text: 'text-rose-900',
               progress: 'bg-rose-500',
               border: 'border-rose-200',
               badge: 'bg-rose-100 text-rose-800 border-rose-200'
          },
          {
               gradient: 'from-blue-50 to-blue-100',
               text: 'text-blue-900',
               progress: 'bg-blue-500',
               border: 'border-blue-200',
               badge: 'bg-blue-100 text-blue-800 border-blue-200'
          },
          {
               gradient: 'from-violet-50 to-violet-100',
               text: 'text-violet-900',
               progress: 'bg-violet-500',
               border: 'border-violet-200',
               badge: 'bg-violet-100 text-violet-800 border-violet-200'
          },
          {
               gradient: 'from-emerald-50 to-emerald-100',
               text: 'text-emerald-900',
               progress: 'bg-emerald-500',
               border: 'border-emerald-200',
               badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
          }
     ]

     // Helper function to ensure URL has protocol
     const ensureProtocol = (url) => {
          if (!url) return ''
          if (url.startsWith('http://') || url.startsWith('https://')) {
               return url
          }
          return `https://${url}`
     }

     // Check if user is team lead
     const isTeamLead = () => {
          return user?.role?.toLowerCase() === 'team-lead' || user?.role?.toLowerCase() === 'teamlead' || user?.role?.toLowerCase() === 'team_lead'
     }

     // Check if user is executive
     const isExecutive = () => {
          return user?.role?.toLowerCase() === 'executive'
     }

     // Open activities modal
     const openActivitiesModal = (serviceItem) => {
          setActivitiesModal({
               isOpen: true,
               serviceItem: serviceItem,
               activities: serviceItem.relatedActivities || []
          })
     }

     // Close activities modal
     const closeActivitiesModal = () => {
          setActivitiesModal({
               isOpen: false,
               serviceItem: null,
               activities: []
          })
     }

     // Handle weekly report sending initiation
     const handleSendWeeklyReport = (monthlyReportId) => {
          setWeeklyReportDialog({
               isOpen: true,
               monthlyReportId
          })
     }

     // Process the actual weekly report sending after dialog confirmation
     const processSendWeeklyReport = async () => {
          const { monthlyReportId } = weeklyReportDialog
          setSendingWeeklyReport(true)

          const loadingToast = toast.loading('Sending weekly report...')

          try {
               const response = await api.post(`/api/v1/admin/weekly-report/${projectId}/${monthlyReportId}/send`)

               if (response.data.success) {
                    toast.success('Weekly report sent successfully!', { id: loadingToast })
               } else {
                    toast.error(response.data.message || 'Failed to send weekly report', { id: loadingToast })
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Error sending weekly report', { id: loadingToast })
          } finally {
               setSendingWeeklyReport(false)
               setWeeklyReportDialog({ isOpen: false, monthlyReportId: null })
          }
     }

     // Handle activity approval initiation
     const handleApproveActivity = async (activityId) => {
          setApprovalDialog({
               isOpen: true,
               activityId
          })
     }

     // Process the actual approval after dialog confirmation
     const processApproval = async () => {
          const { activityId } = approvalDialog
          setProcessingApproval((prev) => ({ ...prev, [activityId]: 'approving' }))

          const loadingToast = toast.loading('Approving activity...')

          try {
               const response = await api.put(`/api/v1/monthly-activities/activities/${projectId}/${activityId}/status`, {
                    status: 'Approved',
                    approvedBy: user._id
               })

               if (response.data.success) {
                    // Update the local state to reflect the approval
                    setActivitiesDetails((prev) => {
                         const updated = { ...prev }
                         if (updated[monthlyActivity._id]?.serviceItems) {
                              updated[monthlyActivity._id].serviceItems = updated[monthlyActivity._id].serviceItems.map((item) => ({
                                   ...item,
                                   relatedActivities: item.relatedActivities?.map((activity) =>
                                        activity._id === activityId
                                             ? { ...activity, TLApproveStatus: 'Approved', approvedBy: user._id, approvedAt: new Date() }
                                             : activity
                                   )
                              }))
                         }
                         return updated
                    })

                    // Update modal state if open
                    if (activitiesModal.isOpen) {
                         setActivitiesModal((prev) => ({
                              ...prev,
                              activities: prev.activities.map((activity) =>
                                   activity._id === activityId
                                        ? { ...activity, TLApproveStatus: 'Approved', approvedBy: user._id, approvedAt: new Date() }
                                        : activity
                              )
                         }))
                    }

                    toast.success('Activity approved successfully!', { id: loadingToast })
               } else {
                    toast.error(response.data.message || 'Failed to approve activity', { id: loadingToast })
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Error approving activity', { id: loadingToast })
          } finally {
               setProcessingApproval((prev) => ({ ...prev, [activityId]: null }))
               setApprovalDialog({ isOpen: false, activityId: null })
          }
     }

     // Handle activity rejection initiation
     const handleRejectActivity = async (activityId) => {
          setRejectionDialog({
               isOpen: true,
               activityId,
               rejectionNote: ''
          })
     }

     // Process the actual rejection after dialog confirmation
     const processRejection = async () => {
          const { activityId } = rejectionDialog
          setProcessingApproval((prev) => ({ ...prev, [activityId]: 'rejecting' }))

          const loadingToast = toast.loading('Rejecting activity...')

          try {
               const response = await api.put(`/api/v1/monthly-activities/activities/${projectId}/${activityId}/status`, {
                    status: 'Rejected',
                    rejectedBy: user._id,
                    rejectionNote: rejectionDialog.rejectionNote
               })

               if (response.data.success) {
                    // Update the local state to reflect the rejection
                    setActivitiesDetails((prev) => {
                         const updated = { ...prev }
                         if (updated[monthlyActivity._id]?.serviceItems) {
                              updated[monthlyActivity._id].serviceItems = updated[monthlyActivity._id].serviceItems.map((item) => ({
                                   ...item,
                                   relatedActivities: item.relatedActivities?.map((activity) =>
                                        activity._id === activityId
                                             ? { ...activity, TLApproveStatus: 'Rejected', rejectedBy: user._id, rejectedAt: new Date() }
                                             : activity
                                   )
                              }))
                         }
                         return updated
                    })

                    // Update modal state if open
                    if (activitiesModal.isOpen) {
                         setActivitiesModal((prev) => ({
                              ...prev,
                              activities: prev.activities.map((activity) =>
                                   activity._id === activityId
                                        ? { ...activity, TLApproveStatus: 'Rejected', rejectedBy: user._id, rejectedAt: new Date() }
                                        : activity
                              )
                         }))
                    }

                    toast.success('Activity rejected successfully!', { id: loadingToast })
               } else {
                    toast.error(response.data.message || 'Failed to reject activity', { id: loadingToast })
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Error rejecting activity', { id: loadingToast })
          } finally {
               setProcessingApproval((prev) => ({ ...prev, [activityId]: null }))
               setRejectionDialog({ isOpen: false, activityId: null, rejectionNote: '' }) // ADD rejectionNote
          }
     }

     // Handle activity edit
     // eslint-disable-next-line no-unused-vars
     const handleEditActivity = (activity) => {
          // Navigate to edit activity page or open edit modal
          // This will depend on your routing setup
          // Example: navigate(`/activities/edit/${activity._id}`)
     }

     // Format date helper
     const formatDate = (dateString) => {
          if (!dateString) return 'N/A'
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     // Fetch monthly reports
     const fetchMonthlyReports = async (page = 1) => {
          if (!projectId) {
               setError('No project selected. Please select a project first.')
               toast.error('No project selected. Please select a project first.')
               setLoading(false)
               return
          }

          setLoading(true)
          setError(null)

          try {
               const response = await api.get(`/api/v1/monthly-activities/${projectId}`, {
                    params: { page, sort: '-periodStart' }
               })

               const data = response.data

               if (data.success) {
                    const activity = data.data.monthlyActivity
                    const paginationData = data.data.pagination

                    setMonthlyActivity(activity)
                    setPagination(paginationData)
                    setCurrentPage(paginationData.currentPage)

                    if (activity) {
                         await fetchAllActivityDetails(activity)
                    }

                    // Show success toast only when manually refreshing (not on initial load)
                    if (page === currentPage && currentPage > 0) {
                         toast.success('Activities refreshed successfully!')
                    }
               } else {
                    const errorMessage = data.message || 'Failed to fetch monthly reports'
                    setError(errorMessage)
                    toast.error(errorMessage)
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || 'An error occurred while fetching monthly reports'
               setError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setLoading(false)
          }
     }

     // Fetch detailed activity data for a specific monthly activity
     const fetchActivityDetails = async (monthlyActivityId) => {
          try {
               const response = await api.get(`/api/v1/activities/${projectId}/${monthlyActivityId}`)
               const data = response.data

               if (data.success) {
                    return data.data
               } else {
                    return null
               }
          } catch {
               return null
          }
     }

     // Fetch activity details for the monthly activity
     const fetchAllActivityDetails = async (activity) => {
          setLoadingDetails(true)
          const detailsMap = {}

          try {
               const details = await fetchActivityDetails(activity._id)
               if (details) {
                    detailsMap[activity._id] = details
               }
               setActivitiesDetails(detailsMap)
          } catch (err) {
               throw new Error(err)
          } finally {
               setLoadingDetails(false)
          }
     }

     // Handle pagination
     const handlePreviousPage = () => {
          if (pagination && pagination.hasPrevious) {
               fetchMonthlyReports(pagination.previousPage)
          }
     }

     const handleNextPage = () => {
          if (pagination && pagination.hasNext) {
               fetchMonthlyReports(pagination.nextPage)
          }
     }

     // Scroll to top
     const scrollToTop = () => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
     }

     // Handle scroll event
     useEffect(() => {
          const handleScroll = () => {
               setShowScrollTop(window.pageYOffset > 300)
          }

          window.addEventListener('scroll', handleScroll)
          return () => window.removeEventListener('scroll', handleScroll)
     }, [])

     // Lock body scroll when modal is open
     useEffect(() => {
          if (activitiesModal.isOpen) {
               document.body.style.overflow = 'hidden'
          } else {
               document.body.style.overflow = 'unset'
          }

          return () => {
               document.body.style.overflow = 'unset'
          }
     }, [activitiesModal.isOpen])

     // Initial fetch
     useEffect(() => {
          if (projectId && user) {
               fetchMonthlyReports(1)
          } else if (!user) {
               setError('Authentication required. Please log in to view activities.')
               setLoading(false)
          } else {
               setError('No project selected. Please select a project first.')
               setLoading(false)
          }
     }, [projectId, user])

     // Toggle related activities (keeping for backward compatibility, but not used in grid view)
     // const toggleRelatedActivities = (serviceItemId) => {
     //      setExpandedActivities((prev) => ({
     //           ...prev,
     //           [serviceItemId]: !prev[serviceItemId]
     //      }))
     // }

     // Check if activity can be edited
     const canEditActivity = (activity) => {
          if (isTeamLead()) return false // Team leads can't edit activities
          if (!isExecutive()) return false // Only executives can edit
          return activity.TLApproveStatus !== 'Approved' // Can't edit if approved
     }

     // Calculate completion percentage
     const calculateCompletionPercentage = (activity) => {
          if (activity.totalSelectedItems === 0) return 0
          return Math.round((activity.totalCompleteditems / activity.totalSelectedItems) * 100)
     }

     // Calculate stats from single activity
     const totalSelectedItems = monthlyActivity?.totalSelectedItems || 0
     const totalCompletedItems = monthlyActivity?.totalCompleteditems || 0
     const completionPercentage = monthlyActivity ? calculateCompletionPercentage(monthlyActivity) : 0

     if (!projectId) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                         <p className="text-red-600 text-lg font-semibold">Invalid Project</p>
                         <p className="text-gray-600 mt-2">No project ID found in the URL.</p>
                    </div>
               </div>
          )
     }

     if (!user) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                         <p className="text-red-600 text-lg font-semibold">Authentication Required</p>
                         <p className="text-gray-600 mt-2">Please log in to view activities.</p>
                    </div>
               </div>
          )
     }

     if (loading && !monthlyActivity) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
                         <p className="text-slate-600">Loading activities...</p>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                         <h3 className="text-xl font-semibold text-slate-900 mb-2">Error Loading Activities</h3>
                         <p className="text-slate-600 mb-4">{error}</p>
                         <button
                              onClick={() => fetchMonthlyReports(currentPage)}
                              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                              Retry
                         </button>
                    </div>
               </div>
          )
     }

     return (
          <div className="min-h-screen bg-gray-50">
               <div className="container mx-auto p-2 space-y-8">
                    {/* Header Section */}
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
                         <div className="flex items-center gap-4">
                              <div className="space-y-2">
                                   <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
                                        Monthly Activities
                                   </h1>
                                   <p className="text-slate-600 text-lg">View project activities and progress</p>
                              </div>

                              {/* Refresh button moved here */}
                              <TooltipProvider>
                                   <Tooltip>
                                        <TooltipTrigger asChild>
                                             <Button
                                                  variant="outline"
                                                  size="icon"
                                                  onClick={() => fetchMonthlyReports(currentPage)}
                                                  disabled={loading || !projectId}
                                                  className="border-slate-200 hover:border-slate-300 hover:bg-slate-50">
                                                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                             </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                             <p>Refresh Current Report</p>
                                        </TooltipContent>
                                   </Tooltip>
                              </TooltipProvider>
                         </div>

                         <div className="flex items-center gap-3">
                              {/* Project Info */}
                              {monthlyActivity && activitiesDetails[monthlyActivity._id] && (
                                   <div className="flex items-center gap-3">
                                        {pagination && pagination.totalPages > 1 && (
                                             <TooltipProvider>
                                                  <>
                                                       <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                 <Button
                                                                      variant="outline"
                                                                      size="icon"
                                                                      onClick={handlePreviousPage}
                                                                      disabled={!pagination.hasPrevious || loading}
                                                                      className={`${!pagination.hasPrevious ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                                      <ChevronLeft className="h-4 w-4" />
                                                                 </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                 <p>Previous Month Report</p>
                                                            </TooltipContent>
                                                       </Tooltip>

                                                       <div className="bg-slate-50 px-3 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700">
                                                            {pagination.currentPage}/{pagination.totalPages}
                                                       </div>

                                                       <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                 <Button
                                                                      variant="outline"
                                                                      size="icon"
                                                                      onClick={handleNextPage}
                                                                      disabled={!pagination.hasNext || loading}
                                                                      className={`${!pagination.hasNext ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                                      <ChevronRight className="h-4 w-4" />
                                                                 </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                 <p>Next Month Report</p>
                                                            </TooltipContent>
                                                       </Tooltip>
                                                  </>
                                             </TooltipProvider>
                                        )}
                                        {/* Website URL and Date */}
                                        <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-3">
                                             <div className="flex flex-col gap-2">
                                                  <div className="flex items-center gap-2">
                                                       <Globe className="h-4 w-4 text-slate-700" />
                                                       <span className="text-lg font-semibold text-slate-900">
                                                            {activitiesDetails[monthlyActivity._id]?.project?.websiteUrl || 'N/A'}
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                       <Calendar className="h-4 w-4 text-slate-600" />
                                                       <span className="text-sm text-slate-600">
                                                            {formatDate(monthlyActivity.periodStart)} - {formatDate(monthlyActivity.periodEnd)}
                                                       </span>
                                                  </div>
                                             </div>
                                        </div>

                                        {/* Send Weekly Report Button */}
                                        {isTeamLead() && monthlyActivity && (
                                             <TooltipProvider>
                                                  <Tooltip>
                                                       <TooltipTrigger asChild>
                                                            <Button
                                                                 variant="outline"
                                                                 size="sm"
                                                                 onClick={() => handleSendWeeklyReport(monthlyActivity._id)}
                                                                 disabled={sendingWeeklyReport}
                                                                 className="border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300">
                                                                 <Send className="h-4 w-4 mr-2" />
                                                                 Send Weekly Report
                                                            </Button>
                                                       </TooltipTrigger>
                                                       <TooltipContent>
                                                            <p>Send weekly activity report</p>
                                                       </TooltipContent>
                                                  </Tooltip>
                                             </TooltipProvider>
                                        )}
                                   </div>
                              )}
                         </div>
                    </div>

                    {/* Stats Overview - Always Visible */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-100 to-blue-200 text-white">
                              <CardContent className="p-6">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-blue-900 text-sm font-medium">Total Activities</p>
                                             <p className="text-3xl text-blue-900 font-bold">{totalSelectedItems}</p>
                                        </div>
                                        <BarChart3 className="h-8 w-8 text-blue-900" />
                                   </div>
                              </CardContent>
                         </Card>

                         <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-100 to-emerald-200 text-white">
                              <CardContent className="p-6">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-emerald-900 text-sm font-medium">Completed Activities</p>
                                             <p className="text-3xl text-emerald-900 font-bold">{totalCompletedItems}</p>
                                        </div>
                                        <CheckCircle2 className="h-8 w-8 text-emerald-900" />
                                   </div>
                              </CardContent>
                         </Card>

                         <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-100 to-violet-200 text-white">
                              <CardContent className="p-6">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-violet-900 text-sm font-medium">Completion %</p>
                                             <p className="text-3xl text-violet-900 font-bold">{completionPercentage}%</p>
                                        </div>
                                        <div className="relative h-12 w-12">
                                             <svg
                                                  className="w-full h-full transform -rotate-90"
                                                  viewBox="0 0 42 42">
                                                  <circle
                                                       cx="21"
                                                       cy="21"
                                                       r="15.915"
                                                       fill="none"
                                                       stroke="rgba(255, 255, 255, 0.2)"
                                                       strokeWidth="3"
                                                  />
                                                  <circle
                                                       cx="21"
                                                       cy="21"
                                                       r="15.915"
                                                       fill="none"
                                                       stroke="white"
                                                       strokeWidth="3"
                                                       strokeLinecap="round"
                                                       strokeDasharray={`${completionPercentage} ${100 - completionPercentage}`}
                                                       className="transition-all duration-500 ease-out"
                                                  />
                                             </svg>
                                             <div className="absolute inset-0 flex items-center justify-center">
                                                  <span className="text-xs font-bold text-violet-900">{completionPercentage}%</span>
                                             </div>
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>
                    </div>

                    {/* No Monthly Reports Empty State */}
                    {!monthlyActivity && !loading && (
                         <Card className="border-0 shadow-lg">
                              <CardContent className="p-12">
                                   <div className="text-center">
                                        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                             <CalendarIcon className="h-12 w-12 text-slate-400" />
                                        </div>
                                        <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Monthly Reports</h3>
                                        <p className="text-slate-600 mb-6 max-w-md mx-auto">
                                             There are no monthly activity reports for this project yet.
                                        </p>
                                   </div>
                              </CardContent>
                         </Card>
                    )}

                    {/* Monthly Activity Details */}
                    {monthlyActivity && activitiesDetails[monthlyActivity._id] && (
                         <div>
                              <Card className="border-0 shadow-lg">
                                   <CardContent className="p-6">
                                        <div className="space-y-6">
                                             {/* Project Details Section */}
                                             <div className="flex flex-col lg:flex-row gap-6">
                                                  {/* Competitor Websites */}
                                                  {activitiesDetails[monthlyActivity._id]?.project?.competitorWebsites &&
                                                       activitiesDetails[monthlyActivity._id].project.competitorWebsites.length > 0 && (
                                                            <div className="lg:w-[100%] bg-gradient-to-r from-amber-50 to-amber-50 p-4 rounded-lg border border-slate-200 self-start">
                                                                 <h4 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                                                      <Globe className="h-5 w-5" />
                                                                      Competitors
                                                                 </h4>
                                                                 <div className="flex flex-wrap gap-2">
                                                                      {activitiesDetails[monthlyActivity._id].project.competitorWebsites.map(
                                                                           (competitor, index) => (
                                                                                <a
                                                                                     key={index}
                                                                                     href={ensureProtocol(competitor)}
                                                                                     target="_blank"
                                                                                     rel="noopener noreferrer"
                                                                                     className="group">
                                                                                     <Badge
                                                                                          variant="outline"
                                                                                          className="bg-white hover:bg-blue-50 hover:border-blue-300 transition-colors cursor-pointer flex items-center gap-1">
                                                                                          {competitor}
                                                                                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                                     </Badge>
                                                                                </a>
                                                                           )
                                                                      )}
                                                                 </div>
                                                            </div>
                                                       )}
                                             </div>

                                             {/* Loading Details */}
                                             {loadingDetails && !activitiesDetails[monthlyActivity._id] && (
                                                  <div className="flex items-center justify-center py-8">
                                                       <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mr-3"></div>
                                                       <span className="text-slate-600">Loading activity details...</span>
                                                  </div>
                                             )}

                                             {/* Service Items - GRID LAYOUT */}
                                             {activitiesDetails[monthlyActivity._id]?.serviceItems &&
                                                  activitiesDetails[monthlyActivity._id].serviceItems.length > 0 && (
                                                       <div className="space-y-4">
                                                            <h4 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                                                 <BarChart3 className="h-5 w-5" />
                                                                 Service Items (
                                                                 {
                                                                      activitiesDetails[monthlyActivity._id].serviceItems.filter(
                                                                           (item) => item && item.item
                                                                      ).length
                                                                 }
                                                                 )
                                                            </h4>

                                                            {/* Grid Layout - 4 columns on large screens */}
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                                                 {activitiesDetails[monthlyActivity._id].serviceItems
                                                                      .filter((serviceItem) => serviceItem && serviceItem.item)
                                                                      .map((serviceItem, index) => {
                                                                           // Calculate actual completed count excluding rejected activities
                                                                           const actualCompletedCount = serviceItem.relatedActivities
                                                                                ? serviceItem.relatedActivities.filter(
                                                                                       (activity) => activity.TLApproveStatus !== 'Rejected'
                                                                                  ).length
                                                                                : serviceItem.completedQuantity || 0

                                                                           const itemCompletion =
                                                                                serviceItem.selectedQuantity > 0
                                                                                     ? Math.round(
                                                                                            (actualCompletedCount / serviceItem.selectedQuantity) *
                                                                                                 100
                                                                                       )
                                                                                     : 0
                                                                           const hasRelatedActivities =
                                                                                serviceItem.relatedActivities &&
                                                                                serviceItem.relatedActivities.length > 0

                                                                           // Get rotating color based on index
                                                                           const cardColor = cardColorPalette[index % cardColorPalette.length]

                                                                           return (
                                                                                <div
                                                                                     key={serviceItem._id}
                                                                                     className={`bg-gradient-to-br ${cardColor.gradient} border ${cardColor.border} rounded-lg hover:shadow-lg transition-all flex flex-col h-full`}>
                                                                                     {/* Card Content */}
                                                                                     <div className="p-4 flex-1 flex flex-col">
                                                                                          {/* Service Item Header */}
                                                                                          <div className="flex-1">
                                                                                               <h5
                                                                                                    className={`font-semibold ${cardColor.text} mb-2 text-base`}>
                                                                                                    {serviceItem.item?.name || 'N/A'}
                                                                                               </h5>
                                                                                               <p
                                                                                                    className={`text-sm ${cardColor.text} opacity-75 mb-4 line-clamp-2`}>
                                                                                                    {serviceItem.item?.description ||
                                                                                                         'No description available'}
                                                                                               </p>

                                                                                               {/* Completion Stats */}
                                                                                               <div className="space-y-3">
                                                                                                    <div className="flex items-center justify-between text-sm">
                                                                                                         <span className={cardColor.text}>
                                                                                                              <span className="font-semibold">
                                                                                                                   {actualCompletedCount}
                                                                                                              </span>
                                                                                                              {' / '}
                                                                                                              <span className="font-semibold">
                                                                                                                   {serviceItem.selectedQuantity || 0}
                                                                                                              </span>
                                                                                                         </span>
                                                                                                         <Badge
                                                                                                              variant="outline"
                                                                                                              className={
                                                                                                                   itemCompletion === 100
                                                                                                                        ? 'bg-green-100 text-green-800 border-green-200'
                                                                                                                        : cardColor.badge
                                                                                                              }>
                                                                                                              {itemCompletion}%
                                                                                                         </Badge>
                                                                                                    </div>

                                                                                                    {/* Progress Bar */}
                                                                                                    <div className="w-full bg-white/50 rounded-full h-2">
                                                                                                         <div
                                                                                                              className={`${cardColor.progress} h-2 rounded-full transition-all duration-300`}
                                                                                                              style={{
                                                                                                                   width: `${itemCompletion}%`
                                                                                                              }}></div>
                                                                                                    </div>
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>

                                                                                     {/* Card Footer - Button for Completed Activities */}
                                                                                     {hasRelatedActivities && (
                                                                                          <div
                                                                                               className={`border-t ${cardColor.border} p-3 bg-white/30`}>
                                                                                               <Button
                                                                                                    variant="ghost"
                                                                                                    size="sm"
                                                                                                    onClick={() => openActivitiesModal(serviceItem)}
                                                                                                    className={`w-full flex items-center justify-center gap-2 ${cardColor.text} hover:bg-white/50`}>
                                                                                                    <CheckCircle2 className="h-4 w-4" />
                                                                                                    <span className="font-medium text-sm">
                                                                                                         View Completed Activities (
                                                                                                         {serviceItem.relatedActivities.length})
                                                                                                    </span>
                                                                                               </Button>
                                                                                          </div>
                                                                                     )}
                                                                                </div>
                                                                           )
                                                                      })}
                                                            </div>
                                                       </div>
                                                  )}
                                        </div>
                                   </CardContent>
                              </Card>
                         </div>
                    )}

                    {/* Scroll to Top Button */}
                    {showScrollTop && (
                         <button
                              onClick={scrollToTop}
                              className="fixed bottom-8 right-8 bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 z-40"
                              title="Scroll to top">
                              <ChevronUp className="w-6 h-6" />
                         </button>
                    )}

                    {/* Weekly Report Dialog */}
                    <AlertDialog
                         open={weeklyReportDialog.isOpen}
                         onOpenChange={(open) => {
                              if (!open) {
                                   setWeeklyReportDialog({ isOpen: false, monthlyReportId: null })
                              }
                         }}>
                         <AlertDialogPortal>
                              <AlertDialogOverlay className="fixed inset-0 backdrop-blur-sm bg-black/50 z-50" />
                              <AlertDialogContent className="sm:max-w-lg z-[10002]">
                                   <AlertDialogHeader>
                                        <AlertDialogTitle className="flex items-center gap-2">
                                             <Send className="h-5 w-5 text-blue-600" />
                                             Send Weekly Report
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                             Are you sure you want to send the weekly report for this monthly activity? This will notify the relevant
                                             stakeholders about the current progress.
                                        </AlertDialogDescription>
                                   </AlertDialogHeader>

                                   <AlertDialogFooter>
                                        <AlertDialogCancel
                                             onClick={() => setWeeklyReportDialog({ isOpen: false, monthlyReportId: null })}
                                             disabled={sendingWeeklyReport}>
                                             Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                             onClick={processSendWeeklyReport}
                                             disabled={sendingWeeklyReport}
                                             className="bg-blue-600 hover:bg-blue-700 focus:ring-blue-600">
                                             {sendingWeeklyReport ? (
                                                  <>
                                                       <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                       Sending...
                                                  </>
                                             ) : (
                                                  <>
                                                       <Send className="h-4 w-4 mr-2" />
                                                       Send Report
                                                  </>
                                             )}
                                        </AlertDialogAction>
                                   </AlertDialogFooter>
                              </AlertDialogContent>
                         </AlertDialogPortal>
                    </AlertDialog>

                    <AlertDialog
                         open={approvalDialog.isOpen}
                         onOpenChange={(open) => {
                              if (!open) {
                                   setApprovalDialog({ isOpen: false, activityId: null })
                              }
                         }}>
                         <AlertDialogPortal>
                              <AlertDialogOverlay className="fixed inset-0 backdrop-blur-sm bg-black/70 data-[state=open]:animate-in data-[state=closed]:animate-out z-[10001]" />
                              <AlertDialogContent className="sm:max-w-lg z-[10002] bg-white">
                                   <AlertDialogHeader>
                                        <AlertDialogTitle className="flex items-center gap-2">
                                             <CheckCircle2 className="h-5 w-5 text-green-600" />
                                             Approve Activity
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                             Are you sure you want to approve this activity? This action will mark the activity as approved and it
                                             cannot be edited afterward.
                                        </AlertDialogDescription>
                                   </AlertDialogHeader>

                                   <AlertDialogFooter>
                                        <AlertDialogCancel
                                             onClick={() => setApprovalDialog({ isOpen: false, activityId: null })}
                                             disabled={processingApproval[approvalDialog.activityId] === 'approving'}>
                                             Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                             onClick={processApproval}
                                             disabled={processingApproval[approvalDialog.activityId] === 'approving'}
                                             className="bg-green-600 hover:bg-green-700 focus:ring-green-600">
                                             {processingApproval[approvalDialog.activityId] === 'approving' ? (
                                                  <>
                                                       <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                       Approving...
                                                  </>
                                             ) : (
                                                  <>
                                                       <Check className="h-4 w-4 mr-2" />
                                                       Approve Activity
                                                  </>
                                             )}
                                        </AlertDialogAction>
                                   </AlertDialogFooter>
                              </AlertDialogContent>
                         </AlertDialogPortal>
                    </AlertDialog>

                    {/* Rejection Dialog */}
                    {/* Rejection Dialog */}
                    <AlertDialog
                         open={rejectionDialog.isOpen}
                         onOpenChange={(open) => {
                              if (!open) {
                                   setRejectionDialog({ isOpen: false, activityId: null, rejectionNote: '' })
                              }
                         }}>
                         <AlertDialogPortal>
                              <AlertDialogOverlay className="fixed inset-0 backdrop-blur-sm bg-black/70 data-[state=open]:animate-in data-[state=closed]:animate-out z-[10001]" />
                              <AlertDialogContent className="sm:max-w-lg z-[10002] bg-white">
                                   <AlertDialogHeader>
                                        <AlertDialogTitle className="flex items-center gap-2">
                                             <X className="h-5 w-5 text-red-600" />
                                             Reject Activity
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                             Are you sure you want to reject this activity? Please provide a reason for rejection.
                                        </AlertDialogDescription>
                                   </AlertDialogHeader>

                                   {/* ADD THIS TEXTAREA */}
                                   <div className="py-4">
                                        <label
                                             htmlFor="rejectionNote"
                                             className="block text-sm font-medium text-slate-700 mb-2">
                                             Rejection Reason <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                             id="rejectionNote"
                                             rows={4}
                                             className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                             placeholder="Enter reason for rejection..."
                                             value={rejectionDialog.rejectionNote}
                                             onChange={(e) => setRejectionDialog((prev) => ({ ...prev, rejectionNote: e.target.value }))}
                                        />
                                   </div>

                                   <AlertDialogFooter>
                                        <AlertDialogCancel
                                             onClick={() => setRejectionDialog({ isOpen: false, activityId: null, rejectionNote: '' })}
                                             disabled={processingApproval[rejectionDialog.activityId] === 'rejecting'}>
                                             Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                             onClick={processRejection}
                                             disabled={
                                                  processingApproval[rejectionDialog.activityId] === 'rejecting' ||
                                                  !rejectionDialog.rejectionNote.trim()
                                             }
                                             className="bg-red-600 hover:bg-red-700 focus:ring-red-600">
                                             {processingApproval[rejectionDialog.activityId] === 'rejecting' ? (
                                                  <>
                                                       <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                       Rejecting...
                                                  </>
                                             ) : (
                                                  <>
                                                       <X className="h-4 w-4 mr-2" />
                                                       Reject Activity
                                                  </>
                                             )}
                                        </AlertDialogAction>
                                   </AlertDialogFooter>
                              </AlertDialogContent>
                         </AlertDialogPortal>
                    </AlertDialog>
                    {/* Empty State for Activities */}
                    {monthlyActivity &&
                         activitiesDetails[monthlyActivity._id] &&
                         (!activitiesDetails[monthlyActivity._id].serviceItems ||
                              activitiesDetails[monthlyActivity._id].serviceItems.length === 0) && (
                              <Card className="border-0 shadow-lg">
                                   <CardContent className="p-12">
                                        <div className="text-center">
                                             <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                                  <BarChart3 className="h-12 w-12 text-slate-400" />
                                             </div>
                                             <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Service Items</h3>
                                             <p className="text-slate-600 mb-6 max-w-md mx-auto">
                                                  This monthly report doesn&apos;t have any service items to display.
                                             </p>
                                        </div>
                                   </CardContent>
                              </Card>
                         )}
               </div>

               {/* Completed Activities Modal - Outside Container */}
               <div
                    className={`fixed inset-0 z-[9999] transition-all duration-300 ease-out ${
                         activitiesModal.isOpen
                              ? 'bg-black/70 backdrop-blur-sm pointer-events-auto'
                              : 'bg-black/0 backdrop-blur-none pointer-events-none'
                    }`}
                    onClick={closeActivitiesModal}>
                    {/* Modal Content - Slides from Bottom */}
                    <div
                         className={`fixed right-0 bottom-0 rounded-tl-2xl bg-white shadow-2xl transform transition-all duration-300 ease-out -translate-x-6 z-[10000] ${
                              activitiesModal.isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                         }`}
                         style={{
                              maxHeight: '100vh',
                              minHeight: '80vh',
                              height: '97vh',
                              width: '92%',
                              maxWidth: '1430px'
                         }}
                         onClick={(e) => e.stopPropagation()}>
                         {/* Close Button - Left Edge */}
                         <button
                              onClick={closeActivitiesModal}
                              className="absolute top-4 cursor-pointer -left-9 bg-amber-500 transition-all duration-200 p-3 rounded-l-full shadow-lg hover:shadow-xl z-[10001] group">
                              <X className="w-5 h-5 text-white group-hover:ring-2 group-hover:ring-white/70 group-hover:rounded-full transition-all duration-200" />
                         </button>
                         {/* Modal Header */}
                         <div className="sticky top-0 bg-white rounded-tl-2xl border-b border-slate-200 px-6 py-4 z-[10001]">
                              <div className="flex items-center justify-between">
                                   <div>
                                        <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                             <CheckCircle2 className="h-6 w-6 text-blue-600" />
                                             {activitiesModal.serviceItem?.item?.name || 'Completed Activities'}
                                        </h3>
                                        <p className="text-sm text-slate-600 mt-1">
                                             {activitiesModal.activities.length} Completed{' '}
                                             {activitiesModal.activities.length === 1 ? 'Activity' : 'Activities'}
                                        </p>
                                   </div>
                              </div>
                         </div>

                         {/* Modal Body - Scrollable */}
                         <div
                              className="overflow-y-auto px-6 py-6"
                              style={{ maxHeight: 'calc(97vh - 80px)' }}>
                              <div className="space-y-4">
                                   {activitiesModal.activities.map((relatedActivity) => {
                                        const isApproved = relatedActivity.TLApproveStatus === 'Approved'
                                        const isRejected = relatedActivity.TLApproveStatus === 'Rejected'
                                        const isPending = relatedActivity.TLApproveStatus === 'Pending' || !relatedActivity.TLApproveStatus
                                        // eslint-disable-next-line no-unused-vars
                                        const canEdit = canEditActivity(relatedActivity)
                                        const isProcessing = processingApproval[relatedActivity._id]

                                        return (
                                             <div
                                                  key={relatedActivity._id}
                                                  className="p-4 rounded-lg border bg-white hover:shadow-sm transition-all">
                                                  {/* Single Line Layout - All Details in One Row */}
                                                  <div className="flex items-center gap-3 flex-wrap">
                                                       {/* Status Badge */}
                                                       {isApproved && (
                                                            <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-200 flex-shrink-0">
                                                                 <CheckCircle2 className="h-3 w-3 mr-1" />
                                                                 Approved
                                                            </Badge>
                                                       )}
                                                       {isRejected && (
                                                            <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-200 flex-shrink-0">
                                                                 <X className="h-3 w-3 mr-1" />
                                                                 Rejected
                                                            </Badge>
                                                       )}
                                                       {isPending && (
                                                            <Badge className="bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200 flex-shrink-0">
                                                                 <Clock className="h-3 w-3 mr-1" />
                                                                 Pending
                                                            </Badge>
                                                       )}

                                                       {/* Separator */}
                                                       <span className="text-slate-300">|</span>

                                                       {/* Keyword */}
                                                       <div className="flex items-center gap-2">
                                                            <span className="text-sm font-medium text-slate-700">Keyword:</span>
                                                            <Badge
                                                                 variant="outline"
                                                                 className="bg-white">
                                                                 {relatedActivity.targetKeyword || relatedActivity.keyword || 'N/A'}
                                                            </Badge>
                                                       </div>

                                                       {/* Separator */}
                                                       <span className="text-slate-300">|</span>

                                                       {/* ADD THIS - Website */}
                                                       {relatedActivity.website && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Website:</span>
                                                                      <code className="text-xs bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-800">
                                                                           {relatedActivity.website}
                                                                      </code>
                                                                 </div>
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* Spam Score */}
                                                       {relatedActivity.spamScore !== undefined && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Spam:</span>
                                                                      <span className="text-sm font-semibold text-slate-900">
                                                                           {relatedActivity.spamScore}%
                                                                      </span>
                                                                 </div>
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* ADD THIS - Traffic */}
                                                       {relatedActivity.traffic !== undefined && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Traffic:</span>
                                                                      <span className="text-sm font-semibold text-slate-900">
                                                                           {formatTraffic(relatedActivity.traffic)}
                                                                      </span>
                                                                 </div>
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* Backlink */}
                                                       {relatedActivity.backlink && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Backlink:</span>
                                                                      <code className="text-xs bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-800">
                                                                           {relatedActivity.backlink}
                                                                      </code>
                                                                 </div>
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* Submitted Date */}
                                                       <div className="flex items-center gap-1.5">
                                                            <span className="text-sm font-medium text-slate-700">Submitted:</span>
                                                            <span className="text-sm text-slate-600">{formatDate(relatedActivity.createdAt)}</span>
                                                       </div>

                                                       {/* ADD THIS - Target URL */}
                                                       {relatedActivity.targetURL && (
                                                            <>
                                                                 <span className="text-slate-300">|</span>
                                                                 <a
                                                                      href={ensureProtocol(relatedActivity.targetURL)}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1">
                                                                      <span>Target URL</span>
                                                                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                                                 </a>
                                                            </>
                                                       )}

                                                       {/* Live URL - Keep if needed */}
                                                       {relatedActivity.liveUrl && (
                                                            <>
                                                                 <span className="text-slate-300">|</span>
                                                                 <a
                                                                      href={ensureProtocol(relatedActivity.liveUrl)}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1">
                                                                      <span>Live URL</span>
                                                                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                                                 </a>
                                                            </>
                                                       )}

                                                       {/* Article URL - Keep if needed */}
                                                       {relatedActivity.articleUrl && (
                                                            <>
                                                                 <span className="text-slate-300">|</span>
                                                                 <a
                                                                      href={ensureProtocol(relatedActivity.articleUrl)}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1">
                                                                      <span>Article URL</span>
                                                                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                                                 </a>
                                                            </>
                                                       )}

                                                       {/* Action Buttons - Only for TL and Pending Activities */}
                                                       {isTeamLead() && isPending && (
                                                            <>
                                                                 {/* Separator */}
                                                                 <span className="text-slate-300">|</span>

                                                                 <div className="flex items-center gap-2 ml-auto">
                                                                      <TooltipProvider>
                                                                           <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                     <Button
                                                                                          size="sm"
                                                                                          variant="outline"
                                                                                          onClick={() => handleApproveActivity(relatedActivity._id)}
                                                                                          disabled={isProcessing === 'approving'}
                                                                                          className="h-8 px-3 border-green-200 bg-green-50 hover:bg-green-100 text-green-700">
                                                                                          {isProcessing === 'approving' ? (
                                                                                               <RefreshCw className="h-4 w-4 animate-spin" />
                                                                                          ) : (
                                                                                               <>
                                                                                                    <Check className="h-4 w-4 mr-1" />
                                                                                                    <span className="text-xs font-medium">
                                                                                                         Accept
                                                                                                    </span>
                                                                                               </>
                                                                                          )}
                                                                                     </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>
                                                                                     <p>Accept Activity</p>
                                                                                </TooltipContent>
                                                                           </Tooltip>
                                                                      </TooltipProvider>

                                                                      <TooltipProvider>
                                                                           <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                     <Button
                                                                                          size="sm"
                                                                                          variant="outline"
                                                                                          onClick={() => handleRejectActivity(relatedActivity._id)}
                                                                                          disabled={isProcessing === 'rejecting'}
                                                                                          className="h-8 px-3 border-red-200 bg-red-50 hover:bg-red-100 text-red-700">
                                                                                          {isProcessing === 'rejecting' ? (
                                                                                               <RefreshCw className="h-4 w-4 animate-spin" />
                                                                                          ) : (
                                                                                               <>
                                                                                                    <X className="h-4 w-4 mr-1" />
                                                                                                    <span className="text-xs font-medium">
                                                                                                         Reject
                                                                                                    </span>
                                                                                               </>
                                                                                          )}
                                                                                     </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>
                                                                                     <p>Reject Activity</p>
                                                                                </TooltipContent>
                                                                           </Tooltip>
                                                                      </TooltipProvider>
                                                                 </div>
                                                            </>
                                                       )}

                                                       {/* Lock Icon for Approved/Rejected Activities */}
                                                       {(isApproved || isRejected) && (
                                                            <>
                                                                 {/* Separator */}
                                                                 <span className="text-slate-300">|</span>
                                                                 <TooltipProvider>
                                                                      <Tooltip>
                                                                           <TooltipTrigger asChild>
                                                                                <div className="flex items-center gap-1.5 text-slate-400">
                                                                                     <Lock className="h-4 w-4" />
                                                                                     <span className="text-xs font-medium">Locked</span>
                                                                                </div>
                                                                           </TooltipTrigger>
                                                                           <TooltipContent>
                                                                                <p>Cannot be edited</p>
                                                                           </TooltipContent>
                                                                      </Tooltip>
                                                                 </TooltipProvider>
                                                            </>
                                                       )}
                                                  </div>
                                                  {/* ADD THIS SECTION - Rejection Note Display */}
                                                  {isRejected && relatedActivity.rejectionNote && (
                                                       <div className="mt-3 pt-3 border-t border-red-100">
                                                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                                                 <div className="flex items-start gap-2">
                                                                      <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                                                      <div className="flex-1">
                                                                           <p className="text-xs font-semibold text-red-800 mb-1">
                                                                                Rejection Reason:
                                                                           </p>
                                                                           <p className="text-sm text-red-700">{relatedActivity.rejectionNote}</p>
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                       </div>
                                                  )}
                                             </div>
                                        )
                                   })}
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default Activities
