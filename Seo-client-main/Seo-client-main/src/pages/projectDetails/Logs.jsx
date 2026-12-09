import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Calendar, User, DollarSign, Users, Play, UserCheck, UserX, Clock, AlertCircle, ChevronUp } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const ProjectLogsPage = () => {
     const [logs, setLogs] = useState([])
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [pagination, setPagination] = useState(null)
     const [currentPage, setCurrentPage] = useState(1)
     const [loadingMore, setLoadingMore] = useState(false)
     const [hasMoreLogs, setHasMoreLogs] = useState(true)
     const [showScrollTop, setShowScrollTop] = useState(false)

     // Get auth context and API instance
     const { api, user } = useAuth()

     // Get project ID from URL parameters
     const { projectId } = useParams()

     const fetchLogs = async (page = 1, append = false) => {
          try {
               if (page === 1) {
                    setLoading(true)
               } else {
                    setLoadingMore(true)
               }
               setError(null)

               const response = await api.get(`/api/v1/projects/${projectId}/logs`, {
                    params: { page }
               })

               if (response.data.success) {
                    const newLogs = response.data.data.logs
                    const newPagination = response.data.data.pagination

                    if (append) {
                         setLogs((prevLogs) => [...prevLogs, ...newLogs])
                    } else {
                         setLogs(newLogs)
                    }

                    setPagination(newPagination)
                    setHasMoreLogs(newPagination.currentPage < newPagination.totalPages)
               } else {
                    setError('Failed to fetch logs')
               }
          } catch (err) {
               throw new Error(err)
          } finally {
               setLoading(false)
               setLoadingMore(false)
          }
     }

     // Load more logs when reaching bottom
     const loadMoreLogs = useCallback(() => {
          if (!loadingMore && hasMoreLogs && pagination) {
               const nextPage = currentPage + 1
               setCurrentPage(nextPage)
               fetchLogs(nextPage, true)
          }
     }, [loadingMore, hasMoreLogs, pagination, currentPage])

     // Scroll event handler
     const handleScroll = useCallback(() => {
          const scrollTop = window.pageYOffset || document.documentElement.scrollTop
          const scrollHeight = document.documentElement.scrollHeight
          const clientHeight = document.documentElement.clientHeight

          // Show scroll to top button when scrolled down 300px
          setShowScrollTop(scrollTop > 300)

          // Load more when near bottom (200px from bottom)
          if (scrollHeight - scrollTop - clientHeight < 200) {
               loadMoreLogs()
          }
     }, [loadMoreLogs])

     // Scroll to top function
     const scrollToTop = () => {
          window.scrollTo({
               top: 0,
               behavior: 'smooth'
          })
     }

     useEffect(() => {
          if (projectId && user) {
               fetchLogs(1)
               setCurrentPage(1)
          }
     }, [projectId, user])

     // Add scroll event listener
     useEffect(() => {
          window.addEventListener('scroll', handleScroll)
          return () => window.removeEventListener('scroll', handleScroll)
     }, [handleScroll])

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
                         <p className="text-gray-600 mt-2">Please log in to view project logs.</p>
                    </div>
               </div>
          )
     }

     const formatLogType = (type) => {
          return type
               .replace(/_/g, ' ')
               .toLowerCase()
               .replace(/\b\w/g, (l) => l.toUpperCase())
     }

     const getLogTypeIcon = (type) => {
          const iconProps = { className: 'w-3.5 h-3.5' }

          switch (type) {
               case 'PAYMENT_DONE':
                    return (
                         <DollarSign
                              {...iconProps}
                              className="w-3.5 h-3.5 text-green-600"
                         />
                    )
               case 'KICKOFF_HAPPENED':
                    return (
                         <Play
                              {...iconProps}
                              className="w-3.5 h-3.5 text-blue-600"
                         />
                    )
               case 'EXECUTIVE_ASSIGNED':
               case 'TEAM_LEAD_ASSIGNED':
               case 'MANAGER_ASSIGNED':
                    return (
                         <UserCheck
                              {...iconProps}
                              className="w-3.5 h-3.5 text-purple-600"
                         />
                    )
               case 'MEETING_CREATED':
                    return (
                         <Users
                              {...iconProps}
                              className="w-3.5 h-3.5 text-indigo-600"
                         />
                    )
               case 'MEETING_CANCELLED':
                    return (
                         <UserX
                              {...iconProps}
                              className="w-3.5 h-3.5 text-red-600"
                         />
                    )
               default:
                    return (
                         <AlertCircle
                              {...iconProps}
                              className="w-3.5 h-3.5 text-gray-600"
                         />
                    )
          }
     }

     const getLogTypeColor = (type) => {
          switch (type) {
               case 'PAYMENT_DONE':
                    return 'bg-green-50 border-green-200'
               case 'KICKOFF_HAPPENED':
                    return 'bg-blue-50 border-blue-200'
               case 'EXECUTIVE_ASSIGNED':
               case 'TEAM_LEAD_ASSIGNED':
               case 'MANAGER_ASSIGNED':
                    return 'bg-purple-50 border-purple-200'
               case 'MEETING_CREATED':
                    return 'bg-indigo-50 border-indigo-200'
               case 'MEETING_CANCELLED':
                    return 'bg-red-50 border-red-200'
               default:
                    return 'bg-gray-50 border-gray-200'
          }
     }
     const renderLogDetails = (log) => {
          const { type, details } = log

          switch (type) {
               case 'PAYMENT_DONE': {
                    // Safely extract amount - handles Decimal128 and regular numbers
                    let amount = details?.amount
                    if (amount?.$numberDecimal) {
                         amount = parseFloat(amount.$numberDecimal)
                    }
                    return amount ? <span className="text-xs text-green-600 font-medium">${amount}</span> : null
               }

               case 'MEETING_CREATED':
               case 'MEETING_CANCELLED':
                    return <span className="text-xs text-gray-500">{details?.participants?.length || 0} participants</span>

               default:
                    return null
          }
     }
     if (loading) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                         <p className="mt-3 text-gray-600 text-sm">Loading project logs...</p>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
                         <p className="text-red-600 font-semibold">Error Loading Logs</p>
                         <p className="text-gray-600 mt-1 text-sm">{error}</p>
                         <button
                              onClick={() => fetchLogs(currentPage)}
                              className="mt-3 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors">
                              Retry
                         </button>
                    </div>
               </div>
          )
     }

     return (
          <div className="min-h-screen bg-gray-50">
               <div className="container mx-auto px-4 py-4">
                    {/* Compact Header */}
                    <div className="mb-4">
                         <div className="flex items-center justify-between mb-3">
                              <div>
                                   <h1 className="text-xl font-bold text-gray-900 mb-1">Project Logs</h1>
                                   <div className="flex items-center space-x-3 text-sm text-gray-600">
                                        <span>
                                             ID: <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs">{projectId}</span>
                                        </span>
                                        {pagination && (
                                             <span>
                                                  {logs.length} of {pagination.totalItems} logs
                                             </span>
                                        )}
                                   </div>
                              </div>

                              <div className="flex items-center space-x-3">
                                   <button
                                        onClick={() => {
                                             setCurrentPage(1)
                                             setHasMoreLogs(true)
                                             fetchLogs(1)
                                        }}
                                        disabled={loading}
                                        className="flex items-center space-x-1 px-2 py-1 text-xs bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50 transition-colors">
                                        <svg
                                             className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`}
                                             fill="none"
                                             stroke="currentColor"
                                             viewBox="0 0 24 24">
                                             <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                             />
                                        </svg>
                                        <span>Refresh</span>
                                   </button>

                                   <div className="flex items-center space-x-2 text-xs text-gray-600">
                                        <User className="w-3 h-3" />
                                        <span>{user.fullName}</span>
                                        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">{user.role}</span>
                                   </div>
                              </div>
                         </div>
                    </div>

                    {/* Compact Logs List */}
                    <div className="space-y-1.5">
                         {logs.map((log) => (
                              <div
                                   key={log._id}
                                   className={`border rounded-md p-3 ${getLogTypeColor(log.type)} hover:shadow-sm transition-shadow`}>
                                   <div className="flex items-center justify-between">
                                        {/* Left section - Main content */}
                                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                                             {/* Icon */}
                                             <div className="flex-shrink-0">{getLogTypeIcon(log.type)}</div>

                                             {/* Content */}
                                             <div className="flex-1 min-w-0">
                                                  <div className="flex items-center space-x-2 mb-1">
                                                       <h3 className="text-sm font-semibold text-gray-900 truncate">{formatLogType(log.type)}</h3>
                                                       <span className="px-1.5 py-0.5 text-xs font-medium bg-white rounded text-gray-600 border flex-shrink-0">
                                                            {log.type}
                                                       </span>
                                                       {renderLogDetails(log)}
                                                  </div>
                                                  <p className="text-xs text-gray-700 line-clamp-1 mb-1">{log.message}</p>
                                             </div>
                                        </div>

                                        {/* Right section - Metadata */}
                                        <div className="flex items-center space-x-4 text-xs text-gray-500 flex-shrink-0 ml-4">
                                             <div className="flex items-center space-x-1">
                                                  <User className="w-3 h-3" />
                                                  <span className="hidden sm:inline">{log.createdBy.fullName}</span>
                                                  <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">{log.createdBy.role}</span>
                                             </div>

                                             <div className="flex items-center space-x-1">
                                                  <Calendar className="w-3 h-3" />
                                                  <span className="hidden md:inline">{log.formattedDate}</span>
                                             </div>

                                             <div className="flex items-center space-x-1">
                                                  <Clock className="w-3 h-3" />
                                                  <span>
                                                       {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                  </span>
                                             </div>
                                        </div>
                                   </div>
                              </div>
                         ))}
                    </div>

                    {/* Loading More Indicator */}
                    {loadingMore && (
                         <div className="flex justify-center py-4">
                              <div className="flex items-center space-x-2 text-gray-600 text-sm">
                                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                   <span>Loading more logs...</span>
                              </div>
                         </div>
                    )}

                    {/* No More Logs Indicator */}
                    {!hasMoreLogs && logs.length > 0 && (
                         <div className="text-center py-4">
                              <p className="text-gray-500 text-sm">No more logs to load</p>
                         </div>
                    )}

                    {/* Scroll to Top Button */}
                    {showScrollTop && (
                         <button
                              onClick={scrollToTop}
                              className="fixed bottom-6 right-6 bg-orange-600 hover:bg-orange-700 text-white p-2.5 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 z-50"
                              title="Scroll to top">
                              <ChevronUp className="w-4 h-4" />
                         </button>
                    )}

                    {/* Empty State */}
                    {logs.length === 0 && !loading && (
                         <div className="text-center py-8">
                              <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                              <h3 className="text-base font-semibold text-gray-900 mb-1">No Logs Found</h3>
                              <p className="text-gray-600 text-sm">There are no logs available for this project.</p>
                         </div>
                    )}
               </div>
          </div>
     )
}

export default ProjectLogsPage
