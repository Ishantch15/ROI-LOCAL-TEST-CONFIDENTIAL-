import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Calendar, User, Globe, Link2, Target, UserCheck, UserX, Clock, AlertCircle, ChevronUp, XCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const RejectionLogsPage = () => {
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

               const response = await api.get(`/api/v1/rejection-logs/${projectId}`, {
                    params: { page, limit: 10 }
               })

               if (response.data.success) {
                    // Handle different possible response structures
                    let newLogs = []
                    let newPagination = null

                    // Try to get logs from different possible paths
                    if (response.data.data?.logs) {
                         newLogs = response.data.data.logs
                         newPagination = response.data.data.pagination
                    } else if (response.data.data?.rejectionLogs) {
                         newLogs = response.data.data.rejectionLogs
                         newPagination = response.data.data.pagination
                    } else if (Array.isArray(response.data.data)) {
                         newLogs = response.data.data
                         newPagination = response.data.pagination
                    } else if (response.data.logs) {
                         newLogs = response.data.logs
                         newPagination = response.data.pagination
                    } else if (response.data.rejectionLogs) {
                         newLogs = response.data.rejectionLogs
                         newPagination = response.data.pagination
                    }

                    // Ensure newLogs is an array
                    if (!Array.isArray(newLogs)) {
                         newLogs = []
                    }

                    if (append) {
                         setLogs((prevLogs) => [...prevLogs, ...newLogs])
                    } else {
                         setLogs(newLogs)
                    }

                    if (newPagination) {
                         setPagination(newPagination)
                         setHasMoreLogs(newPagination.currentPage < newPagination.totalPages)
                    } else {
                         // If no pagination data, assume no more logs
                         setHasMoreLogs(false)
                    }
               } else {
                    setError('Failed to fetch rejection logs')
               }
          } catch (err) {
               setError(err?.response?.data?.message || 'Failed to fetch rejection logs')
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
                         <p className="text-gray-600 mt-2">Please log in to view rejection logs.</p>
                    </div>
               </div>
          )
     }

     if (loading) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
                         <p className="mt-3 text-gray-600 text-sm">Loading rejection logs...</p>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                         <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
                         <p className="text-red-600 font-semibold">Error Loading Rejection Logs</p>
                         <p className="text-gray-600 mt-1 text-sm">{error}</p>
                         <button
                              onClick={() => fetchLogs(currentPage)}
                              className="mt-3 px-3 py-1.5 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors">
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
                                   <h1 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                                        <XCircle className="w-5 h-5 text-red-600" />
                                        Rejection Logs
                                   </h1>
                                   <div className="flex items-center space-x-3 text-sm text-gray-600">
                                        <span>
                                             Project ID: <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs">{projectId}</span>
                                        </span>
                                        {pagination && (
                                             <span>
                                                  {logs.length} of {pagination.totalItems} rejections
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
                                        className="flex items-center space-x-1 px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 transition-colors">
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

                    {/* Rejection Logs List */}
                    <div className="space-y-3">
                         {logs.map((log) => (
                              <div
                                   key={log._id}
                                   className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow border-red-200">
                                   {/* Header with rejection info */}
                                   <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                                        <div className="flex items-start space-x-3 flex-1">
                                             <div className="flex-shrink-0 mt-1">
                                                  <XCircle className="w-5 h-5 text-red-600" />
                                             </div>
                                             <div className="flex-1 min-w-0">
                                                  <h3 className="text-sm font-semibold text-red-700 mb-1">
                                                       {log.serviceItem?.name || 'Activity'} Rejected
                                                  </h3>
                                                  <p className="text-sm text-gray-800 bg-red-50 p-2 rounded border border-red-100">
                                                       <span className="font-medium text-red-900">Reason: </span>
                                                       {log.rejectionNote}
                                                  </p>
                                             </div>
                                        </div>

                                        {/* Timestamp */}
                                        <div className="flex flex-col items-end space-y-1 text-xs text-gray-500 flex-shrink-0 ml-4">
                                             <div className="flex items-center space-x-1">
                                                  <Calendar className="w-3 h-3" />
                                                  <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                                             </div>
                                             <div className="flex items-center space-x-1">
                                                  <Clock className="w-3 h-3" />
                                                  <span>
                                                       {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                  </span>
                                             </div>
                                        </div>
                                   </div>

                                   {/* URLs Row - Website, Backlink, Target URL in one line */}
                                   <div className="flex items-center gap-4 mb-3 pb-3 border-b border-gray-100 flex-wrap">
                                        {/* Website */}
                                        <div className="flex items-center space-x-2">
                                             <Globe className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                             <div>
                                                  <p className="text-xs text-gray-500">Website:</p>
                                             </div>
                                             <a
                                                  href={log.website}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-sm text-blue-600 hover:underline truncate max-w-xs">
                                                  {log.website}
                                             </a>
                                        </div>

                                        <span className="text-gray-300">|</span>

                                        {/* Backlink */}
                                        <div className="flex items-center space-x-2">
                                             <Link2 className="w-4 h-4 text-purple-600 flex-shrink-0" />
                                             <div>
                                                  <p className="text-xs text-gray-500">Backlink:</p>
                                             </div>
                                             <a
                                                  href={log.backlink}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-sm text-purple-600 hover:underline truncate max-w-xs">
                                                  {log.backlink}
                                             </a>
                                        </div>

                                        <span className="text-gray-300">|</span>

                                        {/* Target URL */}
                                        <div className="flex items-center space-x-2">
                                             <Target className="w-4 h-4 text-green-600 flex-shrink-0" />
                                             <div>
                                                  <p className="text-xs text-gray-500">Target URL:</p>
                                             </div>
                                             <a
                                                  href={log.targetURL}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-sm text-green-600 hover:underline truncate max-w-xs">
                                                  {log.targetURL}
                                             </a>
                                        </div>
                                   </div>

                                   {/* Keyword and People Row - Target Keyword, Created By, Rejected By in one line */}
                                   <div className="flex items-center gap-6 text-xs">
                                        {/* Target Keyword */}
                                        <div className="flex items-center space-x-2">
                                             <Target className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                                             <div>
                                                  <span className="text-gray-500">Keyword:</span>
                                                  <span className="ml-1 font-medium text-gray-900">{log.targetKeyword}</span>
                                             </div>
                                        </div>

                                        <span className="text-gray-300">|</span>

                                        {/* Executive (Created By) */}
                                        <div className="flex items-center space-x-2">
                                             <UserCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                             <div className="flex items-center space-x-1">
                                                  <span className="text-gray-500">Created By:</span>
                                                  <span className="font-medium text-gray-900">{log.executive?.fullName || 'Unknown'}</span>
                                                  {log.executive?.email && (
                                                       <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                                                            {log.executive.email}
                                                       </span>
                                                  )}
                                             </div>
                                        </div>

                                        <span className="text-gray-300">|</span>

                                        {/* Rejected By */}
                                        <div className="flex items-center space-x-2">
                                             <UserX className="w-4 h-4 text-red-600 flex-shrink-0" />
                                             <div className="flex items-center space-x-1">
                                                  <span className="text-gray-500">Rejected By:</span>
                                                  <span className="font-medium text-gray-900">{log.rejectedBy?.fullName || 'Unknown'}</span>
                                                  {log.rejectedBy?.email && (
                                                       <span className="px-1.5 py-0.5 bg-red-100 text-red-800 rounded text-xs">
                                                            {log.rejectedBy.email}
                                                       </span>
                                                  )}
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
                                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                   <span>Loading more logs...</span>
                              </div>
                         </div>
                    )}

                    {/* No More Logs Indicator */}
                    {!hasMoreLogs && logs.length > 0 && (
                         <div className="text-center py-4">
                              <p className="text-gray-500 text-sm">No more rejection logs to load</p>
                         </div>
                    )}

                    {/* Scroll to Top Button */}
                    {showScrollTop && (
                         <button
                              onClick={scrollToTop}
                              className="fixed bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 z-50"
                              title="Scroll to top">
                              <ChevronUp className="w-4 h-4" />
                         </button>
                    )}

                    {/* Empty State */}
                    {logs.length === 0 && !loading && (
                         <div className="text-center py-12">
                              <XCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                              <h3 className="text-base font-semibold text-gray-900 mb-1">No Rejection Logs Found</h3>
                              <p className="text-gray-600 text-sm">There are no rejected activities for this project yet.</p>
                         </div>
                    )}
               </div>
          </div>
     )
}

export default RejectionLogsPage
