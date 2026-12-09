'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
// import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
     CalendarIcon,
     PlusCircle,
     RefreshCw,
     CheckCircle2,
     BarChart3,
     Calendar,
     Globe,
     ChevronRight,
     Plus,
     X,
     Check,
     FileText,
     ExternalLink,
     ChevronLeft,
     Edit3,
     Clock,
     Lock,
     Hash,
     Copy
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'

const ActivitiesE = () => {
     const [monthlyActivity, setMonthlyActivity] = useState(null)
     const [activitiesDetails, setActivitiesDetails] = useState({})
     const [loading, setLoading] = useState(true)
     const [loadingDetails, setLoadingDetails] = useState(false)
     const [creating, setCreating] = useState(false)
     // eslint-disable-next-line no-unused-vars
     const [expandedActivities, setExpandedActivities] = useState({})
     const [submittingActivity, setSubmittingActivity] = useState(false)
     const [showSubmitPanel, setShowSubmitPanel] = useState(false)
     const [selectedServiceItem, setSelectedServiceItem] = useState(null)
     const [selectedActivityId, setSelectedActivityId] = useState(null)
     const [formError, setFormError] = useState('')
     // eslint-disable-next-line no-unused-vars
     const [expandedKeywords, setExpandedKeywords] = useState({})
     const [pagination, setPagination] = useState(null)
     const [currentPage, setCurrentPage] = useState(1)
     const [copiedUrl, setCopiedUrl] = useState(null)

     const [isUpdateMode, setIsUpdateMode] = useState(false)
     const [currentUpdateActivity, setCurrentUpdateActivity] = useState(null)

     // New state for target keywords
     const [targetKeywords, setTargetKeywords] = useState([])
     const [loadingKeywords, setLoadingKeywords] = useState(false)

     // Modal state for completed activities
     const [activitiesModal, setActivitiesModal] = useState({
          isOpen: false,
          serviceItem: null,
          activities: []
     })

     // New state for keywords modal
     const [keywordsModal, setKeywordsModal] = useState({
          isOpen: false,
          keywords: [],
          loading: false
     })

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

     const [activityForm, setActivityForm] = useState({
          website: '',
          targetKeyword: '',
          targetURL: '',
          backlink: '',
          spamScore: '',
          traffic: ''
     })

     const { projectId } = useParams()
     const { api } = useAuth()

     const ensureProtocol = (url) => {
          if (!url) return ''
          if (url.startsWith('http://') || url.startsWith('https://')) {
               return url
          }
          return `https://${url}`
     }

     const copyToClipboard = (text) => {
          navigator.clipboard
               .writeText(text)
               .then(() => {
                    setCopiedUrl(text)
                    setTimeout(() => {
                         setCopiedUrl(null)
                    }, 2000)
               })
               .catch(() => {
                    toast.error('Failed to copy URL')
               })
     }

     // const toggleKeywordsExpansion = (activityId) => {
     //      setExpandedKeywords((prev) => ({
     //           ...prev,
     //           [activityId]: !prev[activityId]
     //      }))
     // }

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

     // New function to fetch and open keywords modal
     const openKeywordsModal = async () => {
          if (!projectId) return

          setKeywordsModal({
               isOpen: true,
               keywords: [],
               loading: true
          })

          try {
               const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)

               if (response.data.success && response.data.data && response.data.data.targetKeywords) {
                    setKeywordsModal({
                         isOpen: true,
                         keywords: response.data.data.targetKeywords,
                         loading: false
                    })
               } else {
                    toast.error('Failed to fetch target keywords')
                    setKeywordsModal({
                         isOpen: true,
                         keywords: [],
                         loading: false
                    })
               }
          } catch {
               toast.error('Error loading target keywords')
               setKeywordsModal({
                    isOpen: true,
                    keywords: [],
                    loading: false
               })
          }
     }

     // Close keywords modal
     const closeKeywordsModal = () => {
          setKeywordsModal({
               isOpen: false,
               keywords: [],
               loading: false
          })
     }

     // New function to fetch target keywords
     const fetchTargetKeywords = async () => {
          if (!projectId) return

          setLoadingKeywords(true)
          try {
               const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)

               if (response.data.success && response.data.data && response.data.data.targetKeywords) {
                    setTargetKeywords(response.data.data.targetKeywords)
               } else {
                    toast.error('Failed to fetch target keywords')
                    setTargetKeywords([])
               }
          } catch {
               // eslint-disable-next-line no-undef
               toast.error('Error loading target keywords')
               setTargetKeywords([])
          } finally {
               setLoadingKeywords(false)
          }
     }

     useEffect(() => {
          if (showSubmitPanel) {
               document.body.style.overflow = 'hidden'
               // Fetch target keywords when panel opens
               fetchTargetKeywords()
          } else {
               document.body.style.overflow = 'auto'
          }

          return () => {
               document.body.style.overflow = 'auto'
          }
     }, [showSubmitPanel, projectId])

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

     // Lock body scroll when keywords modal is open
     useEffect(() => {
          if (keywordsModal.isOpen) {
               document.body.style.overflow = 'hidden'
          } else {
               document.body.style.overflow = 'unset'
          }

          return () => {
               document.body.style.overflow = 'unset'
          }
     }, [keywordsModal.isOpen])

     // const toggleRelatedActivities = (serviceItemId) => {
     //      setExpandedActivities((prev) => ({
     //           ...prev,
     //           [serviceItemId]: !prev[serviceItemId]
     //      }))
     // }

     const openSubmitPanel = (serviceItem, activityId) => {
          setIsUpdateMode(false)
          setCurrentUpdateActivity(null)
          setSelectedServiceItem(serviceItem)
          setSelectedActivityId(activityId)
          setShowSubmitPanel(true)
          setFormError('')
          setActivityForm({
               website: '',
               targetKeyword: '',
               targetURL: '',
               backlink: '',
               spamScore: '',
               traffic: ''
          })
     }

     const openUpdatePanel = (serviceItem, activityId, existingActivity) => {
          closeActivitiesModal()
          setIsUpdateMode(true)
          setCurrentUpdateActivity(existingActivity)
          setSelectedServiceItem(serviceItem)
          setSelectedActivityId(activityId)
          setShowSubmitPanel(true)
          setFormError('')

          setActivityForm({
               website: existingActivity.website || '',
               targetKeyword: existingActivity.targetKeyword || '',
               targetURL: existingActivity.targetURL || '',
               backlink: existingActivity.backlink || '',
               spamScore: existingActivity.spamScore?.toString() || '',
               traffic: existingActivity.traffic?.toString() || ''
          })
     }

     const closeSubmitPanel = () => {
          setShowSubmitPanel(false)
          setSelectedServiceItem(null)
          setSelectedActivityId(null)
          setIsUpdateMode(false)
          setCurrentUpdateActivity(null)
          setFormError('')
          setActivityForm({
               website: '',
               targetKeyword: '',
               targetURL: '',
               backlink: '',
               spamScore: '',
               traffic: ''
          })
          setTargetKeywords([])
     }

     const handleFormChange = (field, value) => {
          setActivityForm((prev) => ({
               ...prev,
               [field]: value
          }))

          if (formError) {
               setFormError('')
          }
     }

     const submitActivity = async (e) => {
          e.preventDefault()

          // Trim all form values and check for validation
          const trimmedForm = {
               website: activityForm.website?.trim(),
               targetKeyword: activityForm.targetKeyword?.trim(),
               targetURL: activityForm.targetURL?.trim(),
               backlink: activityForm.backlink?.trim(),
               spamScore: activityForm.spamScore?.trim(),
               traffic: activityForm.traffic?.trim()
          }

          if (
               !trimmedForm.website ||
               !trimmedForm.targetKeyword ||
               !trimmedForm.targetURL ||
               !trimmedForm.backlink ||
               !trimmedForm.spamScore ||
               !trimmedForm.traffic
          ) {
               setFormError('Please fill in all required fields')
               return
          }

          if (!selectedActivityId || !selectedServiceItem) {
               setFormError('Invalid service item or activity selected')
               return
          }

          if (isUpdateMode && !currentUpdateActivity) {
               setFormError('Invalid activity selected for update')
               return
          }

          setSubmittingActivity(true)

          try {
               const payload = {
                    serviceItemId: selectedServiceItem.item._id,
                    website: trimmedForm.website,
                    targetKeyword: trimmedForm.targetKeyword,
                    targetURL: trimmedForm.targetURL,
                    backlink: trimmedForm.backlink,
                    spamScore: trimmedForm.spamScore,
                    traffic: trimmedForm.traffic
               }

               let response

               if (isUpdateMode) {
                    response = await api.put(`/api/v1/monthly-activities/activities/${projectId}/${currentUpdateActivity._id}`, payload)
               } else {
                    response = await api.post(`/api/v1/activities/${projectId}/${selectedActivityId}`, payload)
               }

               if (response.data.success) {
                    toast.success(response.data.message || `Activity ${isUpdateMode ? 'updated' : 'submitted'} successfully`)
                    closeSubmitPanel()
                    fetchMonthlyReports(currentPage)
               } else {
                    throw new Error(response.data.message || `Failed to ${isUpdateMode ? 'update' : 'submit'} activity`)
               }
          } catch (err) {
               const errorMessage =
                    err.response?.data?.message || err.message || `An error occurred while ${isUpdateMode ? 'updating' : 'submitting'} activity`
               setFormError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setSubmittingActivity(false)
          }
     }

     const fetchActivityDetails = async (monthlyActivityId) => {
          try {
               const response = await api.get(`/api/v1/activities/${projectId}/${monthlyActivityId}`)

               if (response.data.success) {
                    return response.data.data
               } else {
                    return null
               }
          } catch {
               return null
          }
     }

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

     const fetchMonthlyReports = async (page = 1) => {
          if (!projectId) {
               toast.error('No project selected. Please select a project first.')
               setLoading(false)
               return
          }

          setLoading(true)

          try {
               const response = await api.get(`/api/v1/monthly-activities/${projectId}?page=${page}&sort=-periodStart`)

               if (response.data.success) {
                    const activity = response.data.data.monthlyActivity
                    const paginationData = response.data.data.pagination

                    setMonthlyActivity(activity)
                    setPagination(paginationData)
                    setCurrentPage(paginationData.currentPage)

                    if (activity) {
                         await fetchAllActivityDetails(activity)
                    }
               } else {
                    toast.error(response.data.message || 'Failed to fetch monthly reports')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'An error occurred while fetching monthly reports')
          } finally {
               setLoading(false)
          }
     }

     const createMonthlyReport = async () => {
          if (!projectId) {
               toast.error('No project selected. Please select a project first.')
               return
          }

          setCreating(true)

          try {
               const response = await api.post(`/api/v1/monthly-activities/${projectId}`)

               if (response.data.success) {
                    toast.success(response.data.message || 'Monthly report created successfully')
                    fetchMonthlyReports(1)
               } else {
                    toast.error(response.data.message || 'Failed to create monthly report')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'Cannot create next monthly report until current period ends')
          } finally {
               setCreating(false)
          }
     }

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

     useEffect(() => {
          if (projectId) {
               fetchMonthlyReports(1)
          } else {
               toast.error('No project selected. Please select a project first.')
               setLoading(false)
          }
     }, [projectId])

     const formatDate = (dateString) => {
          if (!dateString) return 'N/A'
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     const getStatusColor = (status) => {
          switch (status?.toLowerCase()) {
               case 'completed':
                    return 'bg-green-100 text-green-800 border-green-200'
               case 'in_progress':
               case 'ongoing':
                    return 'bg-blue-100 text-blue-800 border-blue-200'
               case 'trialing':
                    return 'bg-purple-100 text-purple-800 border-purple-200'
               case 'pending':
                    return 'bg-yellow-100 text-yellow-800 border-yellow-200'
               default:
                    return 'bg-gray-100 text-gray-800 border-gray-200'
          }
     }

     // const getApprovalStatusColor = (status) => {
     //      switch (status?.toLowerCase()) {
     //           case 'approved':
     //                return 'bg-green-100 text-green-800 border-green-200'
     //           case 'pending':
     //                return 'bg-yellow-100 text-yellow-800 border-yellow-200'
     //           case 'rejected':
     //                return 'bg-red-100 text-red-800 border-red-200'
     //           default:
     //                return 'bg-gray-100 text-gray-800 border-gray-200'
     //      }
     // }

     const calculateCompletionPercentage = (activity) => {
          if (activity.totalSelectedItems === 0) return 0
          return Math.round((activity.totalCompleteditems / activity.totalSelectedItems) * 100)
     }

     const formatTraffic = (traffic) => {
          if (traffic >= 1000000) {
               return `${(traffic / 1000000).toFixed(1)}M`
          } else if (traffic >= 1000) {
               return `${(traffic / 1000).toFixed(1)}K`
          }
          return traffic.toString()
     }

     const totalSelectedItems = monthlyActivity?.totalSelectedItems || 0
     const totalCompletedItems = monthlyActivity?.totalCompleteditems || 0
     const completionPercentage = monthlyActivity ? calculateCompletionPercentage(monthlyActivity) : 0

     const isPeriodEnded = (periodEnd) => {
          if (!periodEnd) return false
          const currentDate = new Date()
          const endDate = new Date(periodEnd)
          endDate.setHours(23, 59, 59, 999)
          return currentDate > endDate
     }

     return (
          <div className="relative">
               <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
                    <div className="container mx-auto p-6 space-y-8">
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
                                   <div className="flex items-center gap-2">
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
                                   </div>
                                   {(!monthlyActivity && !loading && projectId) ||
                                   (monthlyActivity && isPeriodEnded(monthlyActivity.periodEnd) && !loading && projectId && currentPage === 1) ? (
                                        <Button
                                             onClick={createMonthlyReport}
                                             disabled={creating}
                                             className="bg-orange-500 hover:bg-orange-600 shadow-lg">
                                             <PlusCircle className="h-4 w-4 mr-2" />
                                             {creating ? 'Creating...' : 'Create Monthly Report'}
                                        </Button>
                                   ) : null}
                                   {monthlyActivity && activitiesDetails[monthlyActivity._id] && (
                                        <div className="flex items-center gap-3">
                                             <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-3">
                                                  <div className="flex flex-col gap-2">
                                                       <div className="flex items-center gap-2">
                                                            <Globe className="h-4 w-4 text-slate-700" />
                                                            <span className="text-lg font-semibold text-slate-900">
                                                                 {activitiesDetails[monthlyActivity._id]?.project?.websiteUrl || 'Monthly Report'}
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
                                        </div>
                                   )}
                              </div>
                         </div>

                         {!projectId ? (
                              <Card className="border-0 shadow-lg">
                                   <CardContent className="p-12">
                                        <div className="text-center">
                                             <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                                  <CalendarIcon className="h-12 w-12 text-slate-400" />
                                             </div>
                                             <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Project Selected</h3>
                                             <p className="text-slate-600 mb-6 max-w-md mx-auto">
                                                  Please select a project to view monthly activity reports.
                                             </p>
                                        </div>
                                   </CardContent>
                              </Card>
                         ) : (
                              <>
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

                                   {loading ? (
                                        <div className="space-y-6">
                                             {[1, 2].map((i) => (
                                                  <Card
                                                       key={i}
                                                       className="border-0 shadow-lg">
                                                       <CardHeader>
                                                            <Skeleton className="h-6 w-1/3" />
                                                       </CardHeader>
                                                       <CardContent>
                                                            <div className="space-y-4">
                                                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                      <Skeleton className="h-16" />
                                                                      <Skeleton className="h-16" />
                                                                 </div>
                                                                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                                      <Skeleton className="h-20" />
                                                                      <Skeleton className="h-20" />
                                                                      <Skeleton className="h-20" />
                                                                 </div>
                                                            </div>
                                                       </CardContent>
                                                  </Card>
                                             ))}
                                        </div>
                                   ) : !monthlyActivity ? (
                                        <Card className="border-0 shadow-lg">
                                             <CardContent className="p-12">
                                                  <div className="text-center">
                                                       <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                                            <CalendarIcon className="h-12 w-12 text-slate-400" />
                                                       </div>
                                                       <h3 className="text-2xl font-semibold text-slate-900 mb-2">No Monthly Reports</h3>
                                                       <p className="text-slate-600 mb-6 max-w-md mx-auto">
                                                            There are no monthly activity reports for this project yet. Create your first report to
                                                            get started.
                                                       </p>
                                                  </div>
                                             </CardContent>
                                        </Card>
                                   ) : (
                                        <div className="space-y-6">
                                             <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm">
                                                  <CardContent className="p-6">
                                                       <div className="space-y-6">
                                                            <div className="flex items-center justify-between">
                                                                 <div className="flex items-center gap-3">
                                                                      <h3 className="text-xl font-semibold text-slate-900">
                                                                           Month {monthlyActivity.monthNumber} Report
                                                                      </h3>
                                                                      <Badge
                                                                           variant="outline"
                                                                           className={getStatusColor(monthlyActivity.status)}>
                                                                           {monthlyActivity.status.replace('_', ' ')}
                                                                      </Badge>
                                                                 </div>
                                                                 <div className="flex items-center gap-3">
                                                                      {/* View Keywords Button */}
                                                                      <TooltipProvider>
                                                                           <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                     <Button
                                                                                          variant="outline"
                                                                                          size="sm"
                                                                                          onClick={openKeywordsModal}
                                                                                          className="border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700">
                                                                                          <Hash className="h-4 w-4 mr-2" />
                                                                                          View Keywords
                                                                                     </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>
                                                                                     <p>View All Target Keywords</p>
                                                                                </TooltipContent>
                                                                           </Tooltip>
                                                                      </TooltipProvider>
                                                                      <div className="text-sm text-slate-600">
                                                                           Created: {formatDate(monthlyActivity.createdAt)}
                                                                      </div>
                                                                 </div>
                                                            </div>

                                                            {activitiesDetails[monthlyActivity._id]?.project?.wantTrial && (
                                                                 <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200">
                                                                      <h4 className="text-lg font-semibold text-indigo-900 mb-3">
                                                                           Trial Information
                                                                      </h4>
                                                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                                                           <div>
                                                                                <p className="font-medium text-indigo-700">Trial Period</p>
                                                                                <p className="text-indigo-900">
                                                                                     {activitiesDetails[monthlyActivity._id].project.trialDays} days
                                                                                </p>
                                                                           </div>
                                                                           <div>
                                                                                <p className="font-medium text-indigo-700">Start Date</p>
                                                                                <p className="text-indigo-900">
                                                                                     {formatDate(
                                                                                          activitiesDetails[monthlyActivity._id].project
                                                                                               .trialStartDate
                                                                                     )}
                                                                                </p>
                                                                           </div>
                                                                           <div>
                                                                                <p className="font-medium text-indigo-700">End Date</p>
                                                                                <p className="text-indigo-900">
                                                                                     {formatDate(
                                                                                          activitiesDetails[monthlyActivity._id].project.trialEndDate
                                                                                     )}
                                                                                </p>
                                                                           </div>
                                                                      </div>
                                                                 </div>
                                                            )}

                                                            {loadingDetails && !activitiesDetails[monthlyActivity._id] && (
                                                                 <div className="flex items-center justify-center py-8">
                                                                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mr-3"></div>
                                                                      <span className="text-slate-600">Loading activity details...</span>
                                                                 </div>
                                                            )}

                                                            {activitiesDetails[monthlyActivity._id]?.serviceItems && (
                                                                 <div className="space-y-4">
                                                                      <h4 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                                                           <BarChart3 className="h-5 w-5" />
                                                                           Service Items ({activitiesDetails[monthlyActivity._id].serviceItems.length}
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
                                                                                                      (actualCompletedCount /
                                                                                                           serviceItem.selectedQuantity) *
                                                                                                           100
                                                                                                 )
                                                                                               : 0

                                                                                     const canSubmitActivity =
                                                                                          serviceItem.completedQuantity < serviceItem.selectedQuantity
                                                                                     const hasRelatedActivities =
                                                                                          serviceItem.relatedActivities &&
                                                                                          serviceItem.relatedActivities.length > 0

                                                                                     // Get rotating color based on index
                                                                                     const cardColor =
                                                                                          cardColorPalette[index % cardColorPalette.length]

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
                                                                                                                             {serviceItem.selectedQuantity ||
                                                                                                                                  0}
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

                                                                                               {/* Card Footer - Buttons */}
                                                                                               {(canSubmitActivity || hasRelatedActivities) && (
                                                                                                    <div
                                                                                                         className={`border-t ${cardColor.border} p-3 bg-white/30 space-y-2`}>
                                                                                                         {canSubmitActivity && (
                                                                                                              <Button
                                                                                                                   variant="ghost"
                                                                                                                   size="sm"
                                                                                                                   onClick={() =>
                                                                                                                        openSubmitPanel(
                                                                                                                             serviceItem,
                                                                                                                             monthlyActivity._id
                                                                                                                        )
                                                                                                                   }
                                                                                                                   className={`w-full flex items-center justify-center gap-2 ${cardColor.text} hover:bg-white/50`}>
                                                                                                                   <Plus className="h-4 w-4" />
                                                                                                                   <span className="font-medium text-sm">
                                                                                                                        Submit Activity
                                                                                                                   </span>
                                                                                                              </Button>
                                                                                                         )}

                                                                                                         {hasRelatedActivities && (
                                                                                                              <Button
                                                                                                                   variant="ghost"
                                                                                                                   size="sm"
                                                                                                                   onClick={() =>
                                                                                                                        openActivitiesModal(
                                                                                                                             serviceItem
                                                                                                                        )
                                                                                                                   }
                                                                                                                   className={`w-full flex items-center justify-center gap-2 ${cardColor.text} hover:bg-white/50`}>
                                                                                                                   <CheckCircle2 className="h-4 w-4" />
                                                                                                                   <span className="font-medium text-sm">
                                                                                                                        View Completed Activities (
                                                                                                                        {
                                                                                                                             serviceItem
                                                                                                                                  .relatedActivities
                                                                                                                                  .length
                                                                                                                        }
                                                                                                                        )
                                                                                                                   </span>
                                                                                                              </Button>
                                                                                                         )}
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
                              </>
                         )}
                    </div>
               </div>

               {/* Submit/Update Activity Side Panel */}
               <div
                    className={`fixed top-0 right-0 h-full z-[10002] w-full md:w-[500px] bg-white shadow-xl  transform transition-transform duration-300 ease-in-out ${
                         showSubmitPanel ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div
                              className={`p-6 border-b flex items-center justify-between text-white ${
                                   isUpdateMode ? 'bg-orange-500' : 'bg-orange-500'
                              }`}>
                              <h3 className="font-medium text-lg flex items-center">
                                   {isUpdateMode ? (
                                        <>
                                             <Edit3
                                                  size={20}
                                                  className="mr-2"
                                             />
                                             Update Activity
                                        </>
                                   ) : (
                                        <>
                                             <FileText
                                                  size={20}
                                                  className="mr-2"
                                             />
                                             Submit New Activity
                                        </>
                                   )}
                              </h3>
                              <button
                                   onClick={closeSubmitPanel}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>

                         <div className="p-6 flex-1 overflow-y-auto">
                              {formError && <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md">{formError}</div>}

                              {selectedServiceItem && (
                                   <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <h4 className="font-semibold text-slate-900 mb-1">{selectedServiceItem.item.name}</h4>
                                        <p className="text-sm text-slate-600">{selectedServiceItem.item.description}</p>
                                        <div className="mt-2 text-sm text-slate-600">
                                             Progress: {selectedServiceItem.completedQuantity} / {selectedServiceItem.selectedQuantity} completed
                                        </div>
                                        {isUpdateMode && currentUpdateActivity && (
                                             <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                                                  <p className="text-xs text-blue-700 font-medium">
                                                       Updating activity for: {currentUpdateActivity.website}
                                                  </p>
                                             </div>
                                        )}
                                   </div>
                              )}

                              <form
                                   onSubmit={submitActivity}
                                   className="space-y-6">
                                   <div className="space-y-2">
                                        <Label
                                             htmlFor="website"
                                             className="block text-sm font-medium text-gray-700">
                                             Website URL <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                             id="website"
                                             name="website"
                                             type="url"
                                             placeholder="https://example.com"
                                             value={activityForm.website}
                                             onChange={(e) => handleFormChange('website', e.target.value)}
                                             className="w-full border rounded-md p-2"
                                             required
                                        />
                                   </div>

                                   {/* Target Keyword Dropdown */}
                                   <div className="space-y-2">
                                        <Label
                                             htmlFor="targetKeyword"
                                             className="block text-sm font-medium text-gray-700">
                                             Select Target Keyword <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                             value={activityForm.targetKeyword}
                                             onValueChange={(value) => handleFormChange('targetKeyword', value)}
                                             disabled={loadingKeywords}
                                             required>
                                             <SelectTrigger className="w-full">
                                                  <SelectValue placeholder={loadingKeywords ? 'Loading keywords...' : 'Select a target keyword'} />
                                             </SelectTrigger>
                                             <SelectContent
                                                  className="z-[10003]"
                                                  position="popper"
                                                  sideOffset={5}>
                                                  {loadingKeywords ? (
                                                       <SelectItem
                                                            value="loading"
                                                            disabled>
                                                            Loading keywords...
                                                       </SelectItem>
                                                  ) : targetKeywords.length > 0 ? (
                                                       targetKeywords.map((keyword, index) => (
                                                            <SelectItem
                                                                 key={index}
                                                                 value={keyword.name}>
                                                                 {keyword.name}
                                                            </SelectItem>
                                                       ))
                                                  ) : (
                                                       <SelectItem
                                                            value="no-keywords"
                                                            disabled>
                                                            No target keywords (Please ask your TL to add keywords)
                                                       </SelectItem>
                                                  )}
                                             </SelectContent>
                                        </Select>
                                   </div>

                                   <div className="space-y-2">
                                        <Label
                                             htmlFor="targetURL"
                                             className="block text-sm font-medium text-gray-700">
                                             Target URL <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                             id="targetURL"
                                             name="targetURL"
                                             type="url"
                                             placeholder="https://example.com"
                                             value={activityForm.targetURL}
                                             onChange={(e) => handleFormChange('targetURL', e.target.value)}
                                             className="w-full border rounded-md p-2"
                                             required
                                        />
                                   </div>

                                   <div className="space-y-2">
                                        <Label
                                             htmlFor="backlink"
                                             className="block text-sm font-medium text-gray-700">
                                             Backlink <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                             id="backlink"
                                             name="backlink"
                                             value={activityForm.backlink}
                                             placeholder="https://example.com"
                                             onChange={(e) => handleFormChange('backlink', e.target.value)}
                                             className="w-full border rounded-md p-2"
                                             required
                                        />
                                   </div>

                                   <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                             <Label
                                                  htmlFor="spamScore"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Spam Score <span className="text-red-500">*</span>
                                             </Label>
                                             <Input
                                                  id="spamScore"
                                                  name="spamScore"
                                                  type="number"
                                                  placeholder="19"
                                                  value={activityForm.spamScore}
                                                  onChange={(e) => handleFormChange('spamScore', e.target.value)}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <Label
                                                  htmlFor="traffic"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Traffic <span className="text-red-500">*</span>
                                             </Label>
                                             <Input
                                                  id="traffic"
                                                  name="traffic"
                                                  type="number"
                                                  placeholder="357000"
                                                  value={activityForm.traffic}
                                                  onChange={(e) => handleFormChange('traffic', e.target.value)}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                        </div>
                                   </div>
                              </form>
                         </div>

                         <div className="border-t p-4 flex justify-between bg-gray-50">
                              <button
                                   className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                   onClick={closeSubmitPanel}>
                                   Cancel
                              </button>
                              <button
                                   className={`flex items-center text-sm px-4 py-2 text-white rounded-md disabled:opacity-50 ${
                                        isUpdateMode
                                             ? 'bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300'
                                             : 'bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300'
                                   }`}
                                   onClick={submitActivity}
                                   disabled={submittingActivity || loadingKeywords}>
                                   {submittingActivity ? (
                                        <>
                                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                             {isUpdateMode ? 'Updating...' : 'Submitting...'}
                                        </>
                                   ) : (
                                        <>
                                             {isUpdateMode ? <Edit3 className="h-4 w-4 mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                                             {isUpdateMode ? 'Update Activity' : 'Submit Activity'}
                                        </>
                                   )}
                              </button>
                         </div>
                    </div>
               </div>

               {showSubmitPanel && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                         onClick={closeSubmitPanel}></div>
               )}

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

                                                       {/* Website */}
                                                       <div className="flex items-center gap-1.5">
                                                            <span className="text-sm font-medium text-slate-700">Website:</span>
                                                            <code className="text-xs bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-800">
                                                                 {relatedActivity.website}
                                                            </code>
                                                       </div>

                                                       {/* Separator */}
                                                       <span className="text-slate-300">|</span>

                                                       {/* Spam Score */}
                                                       {relatedActivity.spamScore !== undefined && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Spam:</span>
                                                                      <span className="text-sm font-semibold text-slate-900">
                                                                           {relatedActivity.spamScore}%
                                                                      </span>
                                                                 </div>
                                                                 {/* Separator */}
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* Traffic */}
                                                       {relatedActivity.traffic !== undefined && (
                                                            <>
                                                                 <div className="flex items-center gap-1.5">
                                                                      <span className="text-sm font-medium text-slate-700">Traffic:</span>
                                                                      <span className="text-sm font-semibold text-slate-900">
                                                                           {formatTraffic(relatedActivity.traffic)}
                                                                      </span>
                                                                 </div>
                                                                 {/* Separator */}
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
                                                                 {/* Separator */}
                                                                 <span className="text-slate-300">|</span>
                                                            </>
                                                       )}

                                                       {/* Submitted Date */}
                                                       <div className="flex items-center gap-1.5">
                                                            <span className="text-sm font-medium text-slate-700">Submitted:</span>
                                                            <span className="text-sm text-slate-600">{formatDate(relatedActivity.createdAt)}</span>
                                                       </div>

                                                       {/* Target URL */}
                                                       {relatedActivity.targetURL && (
                                                            <>
                                                                 {/* Separator */}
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

                                                       {/* Action Buttons - Only for Rejected Activities */}
                                                       {isRejected && (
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
                                                                                          onClick={() =>
                                                                                               openUpdatePanel(
                                                                                                    activitiesModal.serviceItem,
                                                                                                    monthlyActivity._id,
                                                                                                    relatedActivity
                                                                                               )
                                                                                          }
                                                                                          className="h-8 px-3 border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700">
                                                                                          <Edit3 className="h-4 w-4 mr-1" />
                                                                                          <span className="text-xs font-medium">Update Activity</span>
                                                                                     </Button>
                                                                                </TooltipTrigger>
                                                                                <TooltipContent>
                                                                                     <p>Update Rejected Activity</p>
                                                                                </TooltipContent>
                                                                           </Tooltip>
                                                                      </TooltipProvider>
                                                                 </div>
                                                            </>
                                                       )}

                                                       {/* Lock Icon for Approved/Pending Activities */}
                                                       {(isApproved || isPending) && (
                                                            <>
                                                                 {/* Separator */}
                                                                 <span className="text-slate-300">|</span>
                                                                 <TooltipProvider>
                                                                      <Tooltip>
                                                                           <TooltipTrigger asChild>
                                                                                <div className="flex items-center gap-1.5 text-slate-400">
                                                                                     <Lock className="h-4 w-4" />
                                                                                     <span className="text-xs font-medium">
                                                                                          {isApproved ? 'Locked' : 'Pending Approval'}
                                                                                     </span>
                                                                                </div>
                                                                           </TooltipTrigger>
                                                                           <TooltipContent>
                                                                                <p>
                                                                                     {isApproved
                                                                                          ? 'Cannot be edited (Approved)'
                                                                                          : 'Waiting for Team Lead approval'}
                                                                                </p>
                                                                           </TooltipContent>
                                                                      </Tooltip>
                                                                 </TooltipProvider>
                                                            </>
                                                       )}
                                                  </div>
                                             </div>
                                        )
                                   })}
                              </div>
                         </div>
                    </div>
               </div>

               {/* Keywords Modal - Outside Container */}
               <div
                    className={`fixed inset-0 z-[9999] transition-all duration-300 ease-out ${
                         keywordsModal.isOpen
                              ? 'bg-black/70 backdrop-blur-sm pointer-events-auto'
                              : 'bg-black/0 backdrop-blur-none pointer-events-none'
                    }`}
                    onClick={closeKeywordsModal}>
                    {/* Modal Content - Slides from Bottom */}
                    <div
                         className={`fixed right-0 bottom-0 rounded-tl-2xl bg-white shadow-2xl transform transition-all duration-300 ease-out -translate-x-6 z-[10000] ${
                              keywordsModal.isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                         }`}
                         style={{
                              maxHeight: '100vh',
                              minHeight: '80vh',
                              height: '85vh',
                              width: '85%',
                              maxWidth: '1430px'
                         }}
                         onClick={(e) => e.stopPropagation()}>
                         {/* Close Button - Left Edge */}
                         <button
                              onClick={closeKeywordsModal}
                              className="absolute top-4 cursor-pointer -left-9 bg-amber-500 transition-all duration-200 p-3 rounded-l-full shadow-lg hover:shadow-xl z-[10001] group">
                              <X className="w-5 h-5 text-white group-hover:ring-2 group-hover:ring-white/70 group-hover:rounded-full transition-all duration-200" />
                         </button>

                         {/* Modal Header */}
                         <div className="sticky top-0 bg-white rounded-tl-2xl border-b border-slate-200 px-6 py-4 z-[10001]">
                              <div className="flex items-center justify-between">
                                   <div>
                                        <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                             <Hash className="h-6 w-6 text-blue-600" />
                                             All Target Keywords
                                        </h3>
                                        <p className="text-sm text-slate-600 mt-1">
                                             {keywordsModal.keywords.length} Total {keywordsModal.keywords.length === 1 ? 'Keyword' : 'Keywords'}
                                        </p>
                                   </div>
                              </div>
                         </div>

                         {/* Modal Body - Scrollable */}
                         <div
                              className="overflow-y-auto px-6 py-6"
                              style={{ maxHeight: 'calc(85vh - 80px)' }}>
                              {keywordsModal.loading ? (
                                   <div className="flex items-center justify-center py-12">
                                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                                        <span className="ml-4 text-slate-600">Loading keywords...</span>
                                   </div>
                              ) : keywordsModal.keywords.length === 0 ? (
                                   <div className="text-center py-12">
                                        <Hash className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Keywords Found</h3>
                                        <p className="text-slate-600">There are no target keywords for this project yet.</p>
                                   </div>
                              ) : (
                                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {keywordsModal.keywords.map((keyword, index) => (
                                             <div
                                                  key={index}
                                                  className="p-4 rounded-lg border border-slate-200 bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-md transition-all">
                                                  <div className="flex items-center gap-3 flex-wrap">
                                                       {/* Keyword Name */}
                                                       <div className="flex items-center gap-1.5">
                                                            <Hash className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                                            <span className="text-sm font-medium text-slate-700">Keyword:</span>
                                                            <Badge
                                                                 variant="outline"
                                                                 className="bg-white">
                                                                 {keyword.name}
                                                            </Badge>
                                                       </div>

                                                       {/* Separator */}
                                                       <span className="text-slate-300">|</span>

                                                       {/* URL */}
                                                       <div className="flex items-center gap-1.5">
                                                            <Globe className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                                            <span className="text-sm font-medium text-slate-700">URL:</span>
                                                            {keyword.url ? (
                                                                 <div className="flex items-center gap-2">
                                                                      <a
                                                                           href={ensureProtocol(keyword.url)}
                                                                           target="_blank"
                                                                           rel="noopener noreferrer"
                                                                           className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1">
                                                                           <span className="truncate max-w-[200px]">{keyword.url}</span>
                                                                           <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                                                      </a>
                                                                      {copiedUrl === keyword.url ? (
                                                                           <span className="text-xs text-green-600 font-medium">Copied!</span>
                                                                      ) : (
                                                                           <button
                                                                                onClick={() => copyToClipboard(keyword.url)}
                                                                                className="p-1 hover:bg-blue-100 rounded transition-colors"
                                                                                title="Copy URL">
                                                                                <Copy className="h-3.5 w-3.5 text-blue-600" />
                                                                           </button>
                                                                      )}
                                                                 </div>
                                                            ) : (
                                                                 <span className="text-sm text-slate-400 italic">N/A</span>
                                                            )}
                                                       </div>
                                                  </div>
                                             </div>
                                        ))}
                                   </div>
                              )}
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default ActivitiesE
