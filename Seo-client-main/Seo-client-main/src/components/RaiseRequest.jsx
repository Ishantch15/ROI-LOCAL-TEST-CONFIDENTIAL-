'use client'
import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, X, Check, Search, ExternalLink, Plus, FileText, Bell } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const RaiseRequestList = ({ projectId }) => {
     const [requests, setRequests] = useState([])
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [debugInfo, setDebugInfo] = useState(null)
     const [selectedRequest, setSelectedRequest] = useState(null)
     const [activeTab, setActiveTab] = useState('ALL')

     // Project selection for Create Request form
     const [projects, setProjects] = useState([])

     // Table controls
     const [showCreateRequest, setShowCreateRequest] = useState(false)
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')
     const [searchTerm, setSearchTerm] = useState('')
     const [formData, setFormData] = useState({
          projectId: '',
          raiseRequestTypeId: '',
          description: '',
          deadline: '',
          recipientId: ''
     })
     const [availableUsers, setAvailableUsers] = useState([])
     const [availableRequestTypes, setAvailableRequestTypes] = useState([])
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [loadingRequestTypes, setLoadingRequestTypes] = useState(false)

     const [formError, setFormError] = useState('')
     const [loadingUsers, setLoadingUsers] = useState(false)
     const [loadingAction, setLoadingAction] = useState(null)

     // Reply form states
     const [showReplyForm, setShowReplyForm] = useState(false)
     const [replyMessage, setReplyMessage] = useState('')
     const [replyingToRequest, setReplyingToRequest] = useState(null)

     // Self-close form states
     const [showSelfCloseForm, setShowSelfCloseForm] = useState(false)
     const [selfCloseReason, setSelfCloseReason] = useState('')
     const [selfClosingRequest, setSelfClosingRequest] = useState(null)

     // ─── NEW: Reminder Popup States ───────────────────────────────────────────
     const [showReminderPopup, setShowReminderPopup] = useState(false)
     const [createdRequestId, setCreatedRequestId] = useState(null)
     const [reminderInput, setReminderInput] = useState('')
     const [reminderList, setReminderList] = useState([]) // [{ days: 1, status: 'created' | 'loading' | 'error' }]

     // ──────────────────────────────────────────────────────────────────────────

     const { api, user } = useAuth()

     useEffect(() => {
          const fetchRequestTypes = async () => {
               try {
                    setLoadingRequestTypes(true)
                    const response = await api.get('/api/v1/raiseRequest/types')
                    if (response.data.success) {
                         setAvailableRequestTypes(response.data.data.raiseRequestTypes)
                    } else {
                         toast.error(response.data.message || 'Failed to fetch request types')
                    }
               } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to fetch request types')
               } finally {
                    setLoadingRequestTypes(false)
               }
          }
          if (user) fetchRequestTypes()
     }, [user, api])

     useEffect(() => {
          const fetchProjects = async () => {
               try {
                    const response = await api.get('/api/v1/projects/assosiated')
                    if (response.data.success) {
                         setProjects(response.data.data.projects)
                    } else {
                         toast.error(response.data.message || 'Failed to fetch projects')
                    }
               } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to fetch projects')
               }
          }
          if (user) fetchProjects()
     }, [user, api])

     useEffect(() => {
          const fetchProjectRequests = async () => {
               if (!projectId) {
                    setError('Project ID is required')
                    setLoading(false)
                    return
               }
               try {
                    setLoading(true)
                    const response = await api.get(`/api/v1/projects/${projectId}/requests`)
                    if (response.data.success) {
                         setRequests(response.data.data || [])
                         setError(null)
                    } else {
                         setError(response.data.message || 'Failed to fetch requests')
                         toast.error(response.data.message || 'Failed to fetch requests')
                    }
               } catch (err) {
                    if (err.response && err.response.status !== 404) {
                         setError(err.message || 'An error occurred while fetching requests')
                         toast.error(err.response?.data?.message || 'Failed to fetch requests')
                         if (err.response && !err.response.headers?.['content-type']?.includes('application/json')) {
                              const text = err.response.data
                              const preview = typeof text === 'string' ? text.substring(0, 100) : 'Non-text response'
                              setDebugInfo({ contentType: err.response.headers?.['content-type'], responsePreview: preview })
                         }
                    }
               } finally {
                    setLoading(false)
               }
          }
          if (user && projectId) {
               fetchProjectRequests()
               setSelectedRequest(null)
               setSelectedRows([])
               setSelectAll(false)
          } else if (!projectId) {
               setError('Project ID is required')
               setLoading(false)
          } else {
               setError('You must be logged in to view requests')
               setLoading(false)
          }
     }, [api, user, projectId])

     useEffect(() => {
          if (projectId) {
               setFormData((prevData) => ({ ...prevData, projectId: projectId }))
          }
     }, [projectId])

     useEffect(() => {
          if (formData.projectId) {
               const fetchProjectUsers = async () => {
                    try {
                         setLoadingUsers(true)
                         const response = await api.get(`/api/v1/projects/${formData.projectId}/associate-user`)
                         if (response.data.success) {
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

     const validateDeadline = (dateString) => {
          const deadline = new Date(dateString)
          const now = new Date()
          if (deadline <= now) return 'Deadline must be in the future'
          return null
     }

     const handleCreateRequest = async (e) => {
          e.preventDefault()
          const effectiveProjectId = formData.projectId || projectId
          if (!effectiveProjectId || !formData.raiseRequestTypeId || !formData.description || !formData.deadline || !formData.recipientId) {
               setFormError('Please fill in all required fields')
               return
          }
          const timeError = validateDeadline(formData.deadline)
          if (timeError) {
               setFormError(timeError)
               return
          }
          try {
               setIsSubmitting(true)
               setFormError('')
               const response = await api.post(`/api/v1/projects/${effectiveProjectId}/requests`, {
                    recipient: formData.recipientId,
                    raiseRequestTypeId: formData.raiseRequestTypeId,
                    description: formData.description,
                    deadline: formData.deadline
               })
               if (response.data.success) {
                    toast.success(response.data.message || 'Request created successfully!')
                    refreshAllRequests()

                    // ─── NEW: Save requestId and open Reminder Popup ──────────────
                    const newRequestId = response.data.data?._id || response.data.data?.id
                    setCreatedRequestId(newRequestId)
                    setReminderList([])
                    setReminderInput('')
                    setShowCreateRequest(false)
                    setAvailableUsers([])
                    setFormData({ projectId: '', raiseRequestTypeId: '', description: '', deadline: '', recipientId: '' })
                    setShowReminderPopup(true)
                    // ─────────────────────────────────────────────────────────────
               } else {
                    throw new Error(response.data.message || 'Failed to create request')
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while processing the request'
               setFormError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setIsSubmitting(false)
          }
     }

     const refreshAllRequests = async () => {
          if (!projectId) {
               toast.error('Project ID is required')
               return
          }
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/projects/${projectId}/requests`)
               if (response.data.success) {
                    setRequests(response.data.data || [])
                    setError(null)
               } else {
                    toast.error(response.data.message || 'Failed to refresh requests')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || 'Failed to refresh requests')
          } finally {
               setLoading(false)
          }
     }

     // ─── NEW: Reminder Handlers ────────────────────────────────────────────────

     // Add reminder on + button click — calls API immediately
     const handleAddReminder = async () => {
          const days = parseInt(reminderInput)
          if (!days || days <= 0) {
               toast.error('Please enter a valid number of days')
               return
          }
          // Check for duplicate
          if (reminderList.find((r) => r.days === days)) {
               toast.error(`Reminder for ${days} day(s) already added`)
               return
          }
          // Add to list with loading status
          setReminderList((prev) => [...prev, { days, status: 'loading' }])
          setReminderInput('')
          try {
               const response = await api.post('/api/v1/reminders', {
                    requestId: createdRequestId,
                    days: days
               })
               if (response.data.success) {
                    setReminderList((prev) => prev.map((r) => (r.days === days ? { ...r, status: 'created' } : r)))
               } else {
                    throw new Error(response.data.message || 'Failed to create reminder')
               }
          } catch (err) {
               setReminderList((prev) => prev.map((r) => (r.days === days ? { ...r, status: 'error' } : r)))
               toast.error(err.response?.data?.message || `Failed to create reminder for ${days} day(s)`)
          }
     }

     // Handle Enter key in reminder input
     const handleReminderInputKeyDown = (e) => {
          if (e.key === 'Enter') handleAddReminder()
     }

     // Skip — just close popup
     const handleReminderSkip = () => {
          setShowReminderPopup(false)
          setCreatedRequestId(null)
          setReminderList([])
          setReminderInput('')
     }

     // Set Reminders — close popup (reminders already saved via + button)
     const handleSetReminders = () => {
          const successCount = reminderList.filter((r) => r.status === 'created').length
          if (successCount > 0) {
               toast.success(`${successCount} reminder(s) set successfully!`)
          }
          setShowReminderPopup(false)
          setCreatedRequestId(null)
          setReminderList([])
          setReminderInput('')
     }

     // ──────────────────────────────────────────────────────────────────────────

     const handleInputChange = (e) => {
          const { name, value } = e.target
          setFormData({ ...formData, [name]: value })
          if (formError) setFormError('')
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

     const handleRowSelect = (requestId) => {
          if (selectedRows.includes(requestId)) {
               setSelectedRows(selectedRows.filter((id) => id !== requestId))
               if (selectAll) setSelectAll(false)
          } else {
               setSelectedRows([...selectedRows, requestId])
               if (selectedRows.length + 1 === requests.length) setSelectAll(true)
          }
     }

     const handleSelectAll = () => {
          setSelectAll(!selectAll)
          if (!selectAll) {
               setSelectedRows(requests.map((request) => request._id))
          } else {
               setSelectedRows([])
          }
     }

     const handleRequestClick = (request) => setSelectedRequest(request)
     const handleCloseDetails = () => setSelectedRequest(null)

     const handleReplySubmit = async () => {
          try {
               setLoadingAction('reply')
               if (!replyMessage.trim()) {
                    toast.error('Reply message cannot be empty')
                    return
               }
               const requestId = replyingToRequest._id
               const response = await api.post(`/api/v1/requests/${requestId}/reply`, { message: replyMessage })
               if (response.data.success) {
                    const updatedRequest = response.data.data
                    setRequests(requests.map((request) => (request._id === requestId ? updatedRequest : request)))
                    if (selectedRequest && selectedRequest._id === requestId) setSelectedRequest(updatedRequest)
                    toast.success(response.data.message || 'Reply added successfully!')
                    setShowReplyForm(false)
                    setReplyMessage('')
                    setReplyingToRequest(null)
               } else {
                    throw new Error(response.data.message || 'Failed to add reply')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'An error occurred while adding the reply')
          } finally {
               setLoadingAction(null)
          }
     }

     const handleReplyRequest = (request) => {
          setReplyingToRequest(request)
          setShowReplyForm(true)
     }
     const handleReplyFromDetails = () => {
          setReplyingToRequest(selectedRequest)
          setShowReplyForm(true)
     }
     const handleSelfCloseRequest = (request) => {
          setSelfClosingRequest(request)
          setShowSelfCloseForm(true)
     }
     const handleSelfCloseFromDetails = () => {
          setSelfClosingRequest(selectedRequest)
          setShowSelfCloseForm(true)
     }

     const handleSelfCloseSubmit = async () => {
          try {
               setLoadingAction('self-close')
               if (!selfCloseReason.trim()) {
                    toast.error('Reason cannot be empty')
                    return
               }
               const requestId = selfClosingRequest._id
               const response = await api.post(`/api/v1/requests/${requestId}/self-close`, { reason: selfCloseReason })
               if (response.data.success) {
                    const updatedRequest = response.data.data
                    setRequests(requests.map((request) => (request._id === requestId ? updatedRequest : request)))
                    if (selectedRequest && selectedRequest._id === requestId) setSelectedRequest(updatedRequest)
                    toast.success(response.data.message || 'Request closed successfully!')
                    setShowSelfCloseForm(false)
                    setSelfCloseReason('')
                    setSelfClosingRequest(null)
               } else {
                    throw new Error(response.data.message || 'Failed to close request')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'An error occurred while closing the request')
          } finally {
               setLoadingAction(null)
          }
     }

     const filteredByStatus = requests.filter((request) => {
          if (activeTab === 'ALL') return true
          if (activeTab === 'CLOSED') return request.status === 'closed' || request.status === 'self_closed'
          return request.status === activeTab.toLowerCase()
     })

     const filteredRequests = filteredByStatus.filter((request) => {
          if (!searchTerm) return true
          const searchLower = searchTerm.toLowerCase()
          return (
               (request.requester && request.requester.fullName?.toLowerCase().includes(searchLower)) ||
               (request.recipient && request.recipient.fullName?.toLowerCase().includes(searchLower)) ||
               (request.raiseRequestTypeId && request.raiseRequestTypeId.name?.toLowerCase().includes(searchLower)) ||
               (request.description && request.description.toLowerCase().includes(searchLower)) ||
               (request.projectId && request.projectId.websiteUrl?.toLowerCase().includes(searchLower))
          )
     })

     const sortedRequests = [...filteredRequests].sort((a, b) => {
          if (!sortField) return 0
          let fieldA, fieldB
          if (sortField === 'requester') {
               fieldA = a.requester ? a.requester.fullName : ''
               fieldB = b.requester ? b.requester.fullName : ''
          } else if (sortField === 'recipient') {
               fieldA = a.recipient ? a.recipient.fullName : ''
               fieldB = b.recipient ? b.recipient.fullName : ''
          } else if (sortField === 'project') {
               fieldA = a.projectId ? a.projectId.websiteUrl : ''
               fieldB = b.projectId ? b.projectId.websiteUrl : ''
          } else if (sortField === 'raiseRequestType') {
               fieldA = a.raiseRequestTypeId ? a.raiseRequestTypeId.name : ''
               fieldB = b.raiseRequestTypeId ? b.raiseRequestTypeId.name : ''
          } else {
               fieldA = a[sortField]
               fieldB = b[sortField]
          }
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
               case 'open':
                    return 'bg-blue-100 text-blue-800'
               case 'closed':
                    return 'bg-green-100 text-green-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }

     const formatDate = (dateString) => {
          const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }
          return new Date(dateString).toLocaleDateString(undefined, options)
     }

     const formatShortDate = (dateString) => {
          const options = { month: 'short', day: 'numeric', year: 'numeric' }
          return new Date(dateString).toLocaleDateString(undefined, options)
     }

     const canModifyRequest = (request) => {
          if (request.status !== 'open') return false
          if (!request.recipient || !user) return false
          return request.recipient._id === user._id
     }

     const canSelfClose = (request) => {
          if (request.status !== 'open') return false
          if (!request.requester || !user) return false
          return request.requester._id === user._id
     }

     const formatRequestType = (type) => {
          if (!type) return ''
          return type
               .split('_')
               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
               .join(' ')
     }

     const renderTableSkeleton = () => (
          <div className="animate-pulse">
               <div className="h-8 bg-gray-200 rounded mb-4 w-1/4"></div>
               <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                         <div
                              key={i}
                              className="grid grid-cols-7 gap-4">
                              {[...Array(7)].map((_, j) => (
                                   <div
                                        key={j}
                                        className="h-10 bg-gray-200 rounded col-span-1"></div>
                              ))}
                         </div>
                    ))}
               </div>
          </div>
     )

     useEffect(() => {
          const isModalOpen =
               showCreateRequest ||
               showReplyForm ||
               showSelfCloseForm ||
               showReminderPopup ||
               (selectedRequest && !showReplyForm && !showSelfCloseForm)
          document.body.style.overflow = isModalOpen ? 'hidden' : 'auto'
          return () => {
               document.body.style.overflow = 'auto'
          }
     }, [showCreateRequest, showReplyForm, showSelfCloseForm, selectedRequest, showReminderPopup])

     if (loading) {
          return (
               <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
                    <div className="border-b">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                              <div className="flex items-center mb-4 sm:mb-0">
                                   <h2 className="text-2xl font-semibold mr-2">Raise Requests</h2>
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
                                   <button
                                        disabled
                                        className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white">
                                        <Plus
                                             size={16}
                                             className="mr-2"
                                        />
                                        Create Raise Request
                                   </button>
                              </div>
                         </div>
                         <div className="flex flex-wrap px-4 py-2 bg-gray-50">
                              <div className="flex flex-wrap gap-2">
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-orange-600 text-white">All</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Open</span>
                                   <span className="px-3 py-1.5 rounded-full text-sm bg-gray-100">Closed</span>
                              </div>
                         </div>
                    </div>
                    {renderTableSkeleton()}
               </div>
          )
     }

     if (error) {
          return (
               <div className="bg-red-100 border border-red-200 rounded-lg p-5 text-center text-red-700">
                    <h3 className="font-semibold mb-2">Error Loading Requests</h3>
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
                                   <h2 className="text-2xl font-semibold mr-2">Raise Requests</h2>
                                   <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{requests.length} found</div>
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
                                        <button
                                             onClick={() => {
                                                  setFormData({
                                                       projectId: '',
                                                       raiseRequestTypeId: '',
                                                       description: '',
                                                       deadline: '',
                                                       recipientId: ''
                                                  })
                                                  setShowCreateRequest(true)
                                             }}
                                             className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white">
                                             <Plus
                                                  size={16}
                                                  className="mr-2"
                                             />
                                             Create Raise Request
                                        </button>
                                   </div>
                              </div>
                         </div>
                         <div className="flex flex-wrap px-4 py-2 bg-gray-50">
                              <div className="flex flex-wrap gap-2">
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'ALL' ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => setActiveTab('ALL')}>
                                        All
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'OPEN' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => setActiveTab('OPEN')}>
                                        Open
                                   </span>
                                   <span
                                        className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${activeTab === 'CLOSED' ? 'bg-green-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                                        onClick={() => setActiveTab('CLOSED')}>
                                        Closed
                                   </span>
                              </div>
                         </div>
                    </div>

                    {/* Table */}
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
                                        {[
                                             ['status', 'Status'],
                                             ['deadline', 'Deadline'],
                                             ['project', 'Project'],
                                             ['raiseRequestType', 'Request Type'],
                                             ['requester', 'Requester'],
                                             ['recipient', 'Recipient']
                                        ].map(([field, label]) => (
                                             <th
                                                  key={field}
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                  onClick={() => handleSort(field)}>
                                                  <div className="flex items-center">
                                                       {label}
                                                       {renderSortIcon(field)}
                                                  </div>
                                             </th>
                                        ))}
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                             Actions
                                        </th>
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {sortedRequests.length === 0 ? (
                                        <tr>
                                             <td
                                                  colSpan="8"
                                                  className="px-4 py-4 text-center text-gray-500">
                                                  No {activeTab !== 'ALL' ? activeTab.toLowerCase() : ''} requests found
                                             </td>
                                        </tr>
                                   ) : (
                                        sortedRequests.map((request) => (
                                             <tr
                                                  key={request._id}
                                                  className="hover:bg-gray-50">
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <input
                                                            type="checkbox"
                                                            checked={selectedRows.includes(request._id)}
                                                            onChange={() => handleRowSelect(request._id)}
                                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                       />
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap">
                                                       <span
                                                            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(request.status)}`}>
                                                            {request.status.toUpperCase()}
                                                       </span>
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {formatShortDate(request.deadline)}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                       {request.projectId && request.projectId.websiteUrl ? (
                                                            <a
                                                                 href={request.projectId.websiteUrl}
                                                                 target="_blank"
                                                                 rel="noopener noreferrer"
                                                                 className="text-blue-600 hover:underline flex items-center">
                                                                 {request.projectId.websiteUrl}
                                                                 <ExternalLink
                                                                      size={12}
                                                                      className="ml-1"
                                                                 />
                                                            </a>
                                                       ) : (
                                                            <span className="text-gray-400">-</span>
                                                       )}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {request.raiseRequestTypeId?.name ? formatRequestType(request.raiseRequestTypeId.name) : '-'}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {request.requester?.fullName || '-'}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {request.recipient?.fullName || '-'}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-center">
                                                       <div className="flex justify-start space-x-2">
                                                            <button
                                                                 onClick={() => handleRequestClick(request)}
                                                                 className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs transition-colors">
                                                                 Details
                                                            </button>
                                                            {canModifyRequest(request) && (
                                                                 <button
                                                                      onClick={() => handleReplyRequest(request)}
                                                                      className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-xs transition-colors">
                                                                      Reply
                                                                 </button>
                                                            )}
                                                            {canSelfClose(request) && (
                                                                 <button
                                                                      onClick={() => handleSelfCloseRequest(request)}
                                                                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs transition-colors">
                                                                      Self Close
                                                                 </button>
                                                            )}
                                                       </div>
                                                  </td>
                                             </tr>
                                        ))
                                   )}
                              </tbody>
                         </table>
                    </div>

                    <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6 flex items-center justify-between">
                         <p className="text-sm text-gray-700">
                              Showing <span className="font-medium">{sortedRequests.length}</span> requests
                         </p>
                    </div>
               </div>

               {/* Create Request Panel */}
               {showCreateRequest && (
                    <div className="fixed top-0 right-0 h-full w-full md:w-[500px] bg-white shadow-xl z-50">
                         <div className="flex flex-col h-full">
                              <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <FileText
                                             size={20}
                                             className="mr-2"
                                        />
                                        Create New Raise Request
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowCreateRequest(false)
                                             setFormData({ projectId: '', raiseRequestTypeId: '', description: '', deadline: '', recipientId: '' })
                                             setAvailableUsers([])
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   {formError && <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md">{formError}</div>}
                                   <form
                                        onSubmit={handleCreateRequest}
                                        className="space-y-6">
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="projectId"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Project <span className="text-red-500">*</span>
                                             </label>
                                             {projectId ? (
                                                  <input
                                                       type="text"
                                                       id="projectId"
                                                       value={projects.find((p) => p._id === projectId)?.websiteUrl || projectId}
                                                       className="w-full border rounded-md p-2 bg-gray-100 cursor-not-allowed"
                                                       disabled
                                                       readOnly
                                                  />
                                             ) : (
                                                  <select
                                                       id="projectId"
                                                       name="projectId"
                                                       value={formData.projectId || ''}
                                                       onChange={handleInputChange}
                                                       className="w-full border rounded-md p-2"
                                                       required>
                                                       <option value="">Select a project</option>
                                                       {projects.map((project) => (
                                                            <option
                                                                 key={project._id}
                                                                 value={project._id}>
                                                                 {project.name ? `${project.name} (${project.websiteUrl})` : project.websiteUrl}
                                                            </option>
                                                       ))}
                                                  </select>
                                             )}
                                        </div>
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="raiseRequestTypeId"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Request Type <span className="text-red-500">*</span>
                                             </label>
                                             <select
                                                  id="raiseRequestTypeId"
                                                  name="raiseRequestTypeId"
                                                  value={formData.raiseRequestTypeId}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required>
                                                  <option value="">Select a request type</option>
                                                  {loadingRequestTypes ? (
                                                       <option disabled>Loading request types...</option>
                                                  ) : (
                                                       availableRequestTypes.map((type) => (
                                                            <option
                                                                 key={type._id}
                                                                 value={type._id}>
                                                                 {formatRequestType(type.name)}
                                                            </option>
                                                       ))
                                                  )}
                                             </select>
                                             {availableRequestTypes.length === 0 && !loadingRequestTypes && (
                                                  <p className="text-xs text-red-500">No request types available</p>
                                             )}
                                        </div>
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="description"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Description <span className="text-red-500">*</span>
                                             </label>
                                             <textarea
                                                  id="description"
                                                  name="description"
                                                  value={formData.description}
                                                  onChange={handleInputChange}
                                                  placeholder="Describe your request"
                                                  className="w-full border rounded-md p-2 min-h-[100px]"
                                                  required
                                             />
                                        </div>
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="deadline"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Deadline <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="date"
                                                  id="deadline"
                                                  name="deadline"
                                                  value={formData.deadline}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                             <p className="text-xs text-gray-500">Deadline must be in the future (YYYY-MM-DD format)</p>
                                        </div>
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="recipientId"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Recipient <span className="text-red-500">*</span>
                                             </label>
                                             <select
                                                  id="recipientId"
                                                  name="recipientId"
                                                  value={formData.recipientId}
                                                  onChange={handleInputChange}
                                                  className="w-full border rounded-md p-2"
                                                  required>
                                                  <option value="">Select a recipient</option>
                                                  {loadingUsers ? (
                                                       <option disabled>Loading users...</option>
                                                  ) : (
                                                       availableUsers.map((user) => (
                                                            <option
                                                                 key={user._id}
                                                                 value={user._id}>
                                                                 {user.fullName}
                                                                 {user.email ? ` (${user.email})` : ''}
                                                            </option>
                                                       ))
                                                  )}
                                             </select>
                                             {availableUsers.length === 0 && !loadingUsers && formData.projectId && (
                                                  <p className="text-xs text-red-500">No users available for this project</p>
                                             )}
                                        </div>
                                   </form>
                              </div>
                              <div className="border-t p-4 flex justify-between bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowCreateRequest(false)
                                             setFormData({ projectId: '', raiseRequestTypeId: '', description: '', deadline: '', recipientId: '' })
                                             setAvailableUsers([])
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        className="flex items-center text-sm px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-300"
                                        onClick={handleCreateRequest}
                                        disabled={isSubmitting}>
                                        {isSubmitting ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                  Creating...
                                             </>
                                        ) : (
                                             <>
                                                  <Check className="h-4 w-4 mr-2" />
                                                  Create Request
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {showCreateRequest && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                         onClick={() => setShowCreateRequest(false)}></div>
               )}

               {/* ─── NEW: Reminder Popup Modal ──────────────────────────────────────────── */}
               {showReminderPopup && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                         <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden">
                              {/* Header */}
                              <div className="bg-orange-500 px-5 py-4 flex items-center gap-2">
                                   <Bell
                                        size={18}
                                        className="text-white"
                                   />
                                   <h3 className="text-white font-semibold text-base">Create Reminders</h3>
                              </div>

                              {/* Body */}
                              <div className="p-5">
                                   <p className="text-sm font-medium text-gray-700 mb-3">Set Reminder</p>

                                   {/* Input row */}
                                   <div className="flex items-center gap-2 mb-4">
                                        <div className="flex-1 flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                             <input
                                                  type="number"
                                                  min="1"
                                                  value={reminderInput}
                                                  onChange={(e) => setReminderInput(e.target.value)}
                                                  onKeyDown={handleReminderInputKeyDown}
                                                  placeholder="e.g. 3"
                                                  className="flex-1 px-3 py-2 text-sm outline-none w-0"
                                             />
                                             <span className="px-3 py-2 text-sm text-gray-500 bg-gray-50 border-l border-gray-300">Day</span>
                                        </div>
                                        <button
                                             onClick={handleAddReminder}
                                             className="w-9 h-9 flex items-center justify-center rounded-full border-2 border-orange-400 text-orange-500 hover:bg-orange-50 transition-colors font-bold text-lg">
                                             +
                                        </button>
                                   </div>

                                   {/* Reminder list */}
                                   <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {reminderList.length === 0 && (
                                             <p className="text-xs text-gray-400 text-center py-3">No reminders added yet</p>
                                        )}
                                        {reminderList.map((reminder) => (
                                             <div
                                                  key={reminder.days}
                                                  className="flex items-center justify-between bg-orange-100 rounded-lg px-4 py-2.5">
                                                  <span className="text-sm font-medium text-orange-900">
                                                       {reminder.days} Day{reminder.days > 1 ? 's' : ''}
                                                  </span>
                                                  <span
                                                       className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                            reminder.status === 'created'
                                                                 ? 'bg-green-500 text-white'
                                                                 : reminder.status === 'loading'
                                                                   ? 'bg-gray-300 text-gray-600'
                                                                   : 'bg-red-400 text-white'
                                                       }`}>
                                                       {reminder.status === 'created' ? (
                                                            'Created'
                                                       ) : reminder.status === 'loading' ? (
                                                            <span className="flex items-center gap-1">
                                                                 <span className="w-2.5 h-2.5 border border-gray-500 border-t-transparent rounded-full animate-spin inline-block"></span>
                                                                 Saving
                                                            </span>
                                                       ) : (
                                                            'Failed'
                                                       )}
                                                  </span>
                                             </div>
                                        ))}
                                   </div>
                              </div>

                              {/* Footer */}
                              <div className="px-5 pb-5 flex items-center justify-between gap-3">
                                   <button
                                        onClick={handleReminderSkip}
                                        className="flex-1 px-4 py-2 border border-orange-400 text-orange-600 rounded-lg text-sm font-medium hover:bg-orange-50 transition-colors">
                                        Skip
                                   </button>
                                   <button
                                        onClick={handleSetReminders}
                                        disabled={reminderList.some((r) => r.status === 'loading')}
                                        className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 disabled:bg-orange-300 transition-colors">
                                        {reminderList.some((r) => r.status === 'loading') ? 'Saving...' : 'Set Reminders'}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}
               {/* ──────────────────────────────────────────────────────────────────────────── */}

               {/* Request Details Modal */}
               {selectedRequest && !showReplyForm && !showSelfCloseForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                         <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 relative">
                              <button
                                   className="absolute top-4 right-4 w-10 h-8 text-2xl flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                   onClick={handleCloseDetails}>
                                   ×
                              </button>
                              <h3 className="text-xl font-semibold text-gray-900 mb-6">Request Details</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Status:</span>
                                        <span
                                             className={`inline-block px-2 py-1 rounded text-xs font-semibold uppercase ${getStatusColor(selectedRequest.status)} self-start`}>
                                             {selectedRequest.status.toUpperCase()}
                                        </span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Deadline:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedRequest.deadline)}</span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Project:</span>
                                        <span className="text-sm text-gray-800 font-medium">{selectedRequest.projectId?.websiteUrl || '-'}</span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Request Type:</span>
                                        <span className="text-sm text-gray-800">
                                             {selectedRequest.raiseRequestTypeId?.name
                                                  ? formatRequestType(selectedRequest.raiseRequestTypeId.name)
                                                  : '-'}
                                        </span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Created:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedRequest.createdAt)}</span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Last Updated:</span>
                                        <span className="text-sm text-gray-800">{formatDate(selectedRequest.updatedAt)}</span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Requester:</span>
                                        <span className="text-sm text-gray-800">
                                             {selectedRequest.requester ? (
                                                  <>
                                                       {selectedRequest.requester.fullName}{' '}
                                                       {selectedRequest.requester.email && (
                                                            <span className="text-gray-500">({selectedRequest.requester.email})</span>
                                                       )}
                                                  </>
                                             ) : (
                                                  '-'
                                             )}
                                        </span>
                                   </div>
                                   <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 mb-1">Recipient:</span>
                                        <span className="text-sm text-gray-800">
                                             {selectedRequest.recipient ? (
                                                  <>
                                                       {selectedRequest.recipient.fullName}{' '}
                                                       {selectedRequest.recipient.email && (
                                                            <span className="text-gray-500">({selectedRequest.recipient.email})</span>
                                                       )}
                                                  </>
                                             ) : (
                                                  '-'
                                             )}
                                        </span>
                                   </div>
                                   <div className="flex flex-col col-span-full">
                                        <span className="text-xs text-gray-500 mb-1">Description:</span>
                                        <p className="text-sm text-gray-800 whitespace-pre-wrap">{selectedRequest.description}</p>
                                   </div>
                                   {selectedRequest.reply && (
                                        <div className="flex flex-col col-span-full">
                                             <span className="text-xs text-gray-500 mb-1">Reply:</span>
                                             <div className="bg-gray-50 p-3 rounded-md">
                                                  <p className="text-sm text-gray-800">{selectedRequest.reply.message}</p>
                                                  <p className="text-xs text-gray-500 mt-1">
                                                       Replied on: {formatDate(selectedRequest.reply.createdAt)}
                                                  </p>
                                             </div>
                                        </div>
                                   )}
                              </div>
                              <div className="flex flex-wrap gap-3 justify-end mt-4">
                                   {canModifyRequest(selectedRequest) && (
                                        <button
                                             className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={handleReplyFromDetails}
                                             disabled={loadingAction !== null}>
                                             {loadingAction === 'reply' ? (
                                                  <>
                                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>Processing...</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <Check size={16} />
                                                       <span>Reply & Close</span>
                                                  </>
                                             )}
                                        </button>
                                   )}
                                   {canSelfClose(selectedRequest) && (
                                        <button
                                             className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                             onClick={handleSelfCloseFromDetails}
                                             disabled={loadingAction !== null}>
                                             {loadingAction === 'self-close' ? (
                                                  <>
                                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                       <span>Processing...</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <X size={16} />
                                                       <span>Self Close</span>
                                                  </>
                                             )}
                                        </button>
                                   )}
                              </div>
                         </div>
                    </div>
               )}

               {/* Reply Form Modal */}
               {showReplyForm && replyingToRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                         <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
                              <button
                                   className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                   onClick={() => {
                                        setShowReplyForm(false)
                                        setReplyMessage('')
                                        if (!selectedRequest || selectedRequest._id !== replyingToRequest._id) setSelectedRequest(null)
                                        setReplyingToRequest(null)
                                   }}>
                                   ×
                              </button>
                              <h3 className="text-xl font-semibold text-gray-900 mb-4">Reply to Request</h3>
                              <div className="mb-4">
                                   <label
                                        htmlFor="replyMessage"
                                        className="block text-sm font-medium text-gray-700 mb-2">
                                        Your Reply <span className="text-red-500">*</span>
                                   </label>
                                   <textarea
                                        id="replyMessage"
                                        value={replyMessage}
                                        onChange={(e) => setReplyMessage(e.target.value)}
                                        placeholder="Enter your reply message"
                                        className="w-full border rounded-md p-3 min-h-[120px]"
                                        required
                                   />
                                   <p className="text-xs text-gray-500 mt-1">
                                        This reply will be sent to the requester and the request will be closed.
                                   </p>
                              </div>
                              <div className="flex justify-end gap-3">
                                   <button
                                        className="px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowReplyForm(false)
                                             setReplyMessage('')
                                             if (!selectedRequest || selectedRequest._id !== replyingToRequest._id) setSelectedRequest(null)
                                             setReplyingToRequest(null)
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:bg-orange-300"
                                        onClick={handleReplySubmit}
                                        disabled={loadingAction === 'reply' || !replyMessage.trim()}>
                                        {loadingAction === 'reply' ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block"></div>
                                                  Submitting...
                                             </>
                                        ) : (
                                             'Submit Reply'
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Self Close Form Modal */}
               {showSelfCloseForm && selfClosingRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                         <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
                              <button
                                   className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                   onClick={() => {
                                        setShowSelfCloseForm(false)
                                        setSelfCloseReason('')
                                        if (!selectedRequest || selectedRequest._id !== selfClosingRequest._id) setSelectedRequest(null)
                                        setSelfClosingRequest(null)
                                   }}>
                                   ×
                              </button>
                              <h3 className="text-xl font-semibold text-gray-900 mb-4">Close Request</h3>
                              <div className="mb-4">
                                   <label
                                        htmlFor="selfCloseReason"
                                        className="block text-sm font-medium text-gray-700 mb-2">
                                        Reason for Closing <span className="text-red-500">*</span>
                                   </label>
                                   <textarea
                                        id="selfCloseReason"
                                        value={selfCloseReason}
                                        onChange={(e) => setSelfCloseReason(e.target.value)}
                                        placeholder="Enter the reason for closing this request"
                                        className="w-full border rounded-md p-3 min-h-[120px]"
                                        required
                                   />
                                   <p className="text-xs text-gray-500 mt-1">This will close your request. Please provide a reason for closing it.</p>
                              </div>
                              <div className="flex justify-end gap-3">
                                   <button
                                        className="px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowSelfCloseForm(false)
                                             setSelfCloseReason('')
                                             if (!selectedRequest || selectedRequest._id !== selfClosingRequest._id) setSelectedRequest(null)
                                             setSelfClosingRequest(null)
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-red-300"
                                        onClick={handleSelfCloseSubmit}
                                        disabled={loadingAction === 'self-close' || !selfCloseReason.trim()}>
                                        {loadingAction === 'self-close' ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block"></div>
                                                  Closing...
                                             </>
                                        ) : (
                                             'Close Request'
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}
          </div>
     )
}

export default RaiseRequestList
