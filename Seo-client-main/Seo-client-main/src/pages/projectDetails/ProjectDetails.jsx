'use client'
import { useState, useEffect } from 'react'
import { useParams, Outlet } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
     Loader2,
     AlertCircle,
     RefreshCw,
     Building2,
     Calendar,
     Users,
     Target,
     Hash,
     User,
     MapPin,
     TrendingUp,
     ChevronUp,
     ChevronDown,
     Globe,
     X
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
// Updated Helper function to safely render values including arrays
const safeRender = (value) => {
     if (value === null || value === undefined) {
          return 'N/A'
     }

     if (Array.isArray(value)) {
          if (value.length === 0) {
               return 'N/A'
          }
          // Join array elements with commas for display
          return value.join(', ')
     }
     if (typeof value === 'object') {
          // If it's an object, extract meaningful information
          if (value.user && typeof value.user === 'object') {
               return value.user.fullName || value.user.name || value.user.email || value.user.id || 'Unknown User'
          }
          if (value.fullName) {
               return value.fullName
          }
          if (value.name) {
               return value.name
          }
          if (value.title) {
               return value.title
          }
          // If it's a date object
          if (value instanceof Date) {
               return value.toLocaleDateString()
          }
          // For other objects, convert to JSON string as fallback
          return JSON.stringify(value)
     }
     return String(value)
}
// Helper function to get array count for keyword count display
const getArrayCount = (value) => {
     if (Array.isArray(value)) {
          return value.length
     }
     return 0
}
// Updated helper function to extract user information from the new API structure
const extractUserInfo = (data) => {
     if (!data) return 'N/A'
     if (typeof data === 'string') return data
     if (typeof data === 'object') {
          // Handle new API structure with nested user objects
          if (data.user && typeof data.user === 'object') {
               return data.user.fullName || data.user.name || data.user.email || data.user.username || 'Unknown User'
          }
          // Handle direct user info
          if (data.fullName) return data.fullName
          if (data.name) return data.name
          if (data.email) return data.email
          if (data.username) return data.username
     }
     return 'N/A'
}
export default function ProjectDetailsPage() {
     const { projectId } = useParams()
     const [projectData, setProjectData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [showDetailsCards, setShowDetailsCards] = useState(false)
     const [showKeywordsModal, setShowKeywordsModal] = useState(false)

     const { api } = useAuth()

     const fetchProjectData = async () => {
          if (!projectId) {
               setError('Project ID is required')
               setLoading(false)
               return
          }
          try {
               setLoading(true)
               setError(null)
               // Updated API endpoint to use short-details
               const response = await api.get(`/api/v1/projects/${projectId}/short-details`)
               const data = response.data.data || response.data
               // Structure the data for the header cards with safe rendering and new API structure
               const structuredData = {
                    projectName: safeRender(data.name || data.projectName),
                    websiteUrl: safeRender(data.websiteUrl),
                    targetLocation: safeRender(data.targetLocations),
                    // Store keywords as array instead of joined string
                    targetKeywords: data.targetKeywords?.map((kw) => kw.name) || [],
                    trackedKeywords: safeRender(data.targetKeywords.map((kw) => kw.name)),
                    startDate: data.subscription?.createdAt ? new Date(data.subscription.createdAt).toLocaleDateString() : 'N/A',
                    teamLead: extractUserInfo(data.teamLead),
                    executive: extractUserInfo(data.executive),
                    manager: extractUserInfo(data.manager),
                    keywordCount: getArrayCount(data.targetKeywords)
               }
               setProjectData(structuredData)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch project data')
          } finally {
               setLoading(false)
          }
     }
     useEffect(() => {
          fetchProjectData()
     }, [api, projectId])
     useEffect(() => {
          if (showKeywordsModal) {
               document.body.style.overflow = 'hidden'
          } else {
               document.body.style.overflow = 'unset'
          }
          // Cleanup when component unmounts
          return () => {
               document.body.style.overflow = 'unset'
          }
     }, [showKeywordsModal])

     // Toggle function for showing/hiding detail cards
     const toggleDetailsCards = () => {
          setShowDetailsCards(!showDetailsCards)
     }

     // Toggle keywords modal
     const toggleKeywordsModal = () => {
          setShowKeywordsModal(!showKeywordsModal)
     }
     // Check if projectId is missing
     if (!projectId) {
          return (
               <div className="min-h-full bg-gray-50 w-full">
                    <div className="w-full p-6">
                         <div className="flex items-center justify-center h-64">
                              <Card className="shadow-xl border-0">
                                   <CardContent className="p-8 text-center">
                                        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Project ID Required</h3>
                                        <p className="text-gray-600">Please provide a valid project ID to continue.</p>
                                   </CardContent>
                              </Card>
                         </div>
                    </div>
               </div>
          )
     }
     if (loading) {
          return (
               <div className="min-h-full bg-gray-50 w-full">
                    <div className="w-full p-6">
                         <div className="flex items-center justify-center h-64">
                              <Card className="shadow-xl border-0">
                                   <CardContent className="p-8 text-center">
                                        <Loader2 className="h-16 w-16 text-blue-600 animate-spin mx-auto mb-4" />
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Project</h3>
                                        <p className="text-gray-600">Please wait while we fetch your project details...</p>
                                   </CardContent>
                              </Card>
                         </div>
                    </div>
               </div>
          )
     }
     // Error state
     if (error) {
          return (
               <div className="min-h-full bg-gray-50 w-full">
                    <div className="w-full p-6">
                         <div className="flex items-center justify-center h-64">
                              <Card className="shadow-xl border-0">
                                   <CardContent className="p-8 text-center space-y-4">
                                        <AlertCircle className="h-16 w-16 text-red-500 mx-auto" />
                                        <div>
                                             <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Project</h3>
                                             <p className="text-gray-600 mb-6">{error}</p>
                                        </div>
                                        <button
                                             onClick={fetchProjectData}
                                             className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg">
                                             <RefreshCw className="h-4 w-4 mr-2" />
                                             Retry
                                        </button>
                                   </CardContent>
                              </Card>
                         </div>
                    </div>
               </div>
          )
     }
     return (
          <>
               <div className="min-h-full bg-gray-50 rounded-2xl w-full">
                    <div className="w-full p-5">
                         {/* Header */}
                         <div className="mb-5">
                              <div className="flex items-center justify-between">
                                   <div>
                                        <h1 className="text-2xl font-bold text-gray-900">Project Overview</h1>
                                        <p className="text-sm text-gray-600 mt-0.5">Comprehensive project information</p>
                                   </div>
                                   <Badge
                                        variant="outline"
                                        className="bg-green-50 text-green-700 border-green-200 px-3 py-1 text-xs">
                                        Active Project
                                   </Badge>
                              </div>
                         </div>

                         <Card className="shadow-lg border-0 mb-5 overflow-visible relative">
                              <div className="bg-gradient-to-r from-orange-400 to-rose-500 rounded-xl py-4 px-5 text-white">
                                   <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                             <div className="bg-white/20 p-2.5 rounded-lg">
                                                  <Building2 className="h-5 w-5" />
                                             </div>
                                             <div>
                                                  <h2 className="text-xl font-bold">{projectData.projectName}</h2>
                                                  <p className="text-white text-sm">Project Details & Configuration</p>
                                             </div>
                                        </div>
                                        <div className="text-right">
                                             <div className="flex items-center space-x-1 mb-1">
                                                  <Globe className="h-4 w-4 text-white" />
                                                  <p className="text-white text-base">Website URL</p>
                                             </div>
                                             <p className="font-mono text-sm bg-white/10 px-2 py-1 rounded">{projectData.websiteUrl}</p>
                                        </div>
                                   </div>
                              </div>

                              {/* Centered Toggle Button */}
                              <button
                                   onClick={toggleDetailsCards}
                                   className="absolute left-1/2 transform -translate-x-1/2 -bottom-5 flex items-center justify-center w-10 h-10 bg-white border-4 border-amber-600 rounded-full shadow-lg hover:bg-gray-50 hover:border-amber-600 transition-all duration-200 group z-10"
                                   title={showDetailsCards ? 'Hide Details' : 'Show Details'}>
                                   {showDetailsCards ? (
                                        <ChevronUp className="h-5 w-5 text-orange-600 group-hover:scale-110 transition-transform" />
                                   ) : (
                                        <ChevronDown className="h-5 w-5 text-orange-600 group-hover:scale-110 transition-transform" />
                                   )}
                              </button>
                         </Card>

                         {/* Information Cards Grid */}
                         <div
                              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                                   showDetailsCards ? 'max-h-screen opacity-100 mb-5' : 'max-h-0 opacity-0 mb-0'
                              }`}>
                              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                   {/* Team Members Card */}
                                   <Card className="shadow-lg border-0 hover:shadow-xl transition-shadow duration-300">
                                        <CardContent className="p-4">
                                             <div className="flex items-center justify-between mb-3">
                                                  <div className="flex items-center">
                                                       <div className="bg-green-100 p-2 rounded-lg mr-2.5">
                                                            <Users className="h-4 w-4 text-green-600" />
                                                       </div>
                                                       <h3 className="font-semibold text-sm text-gray-900">Team Members</h3>
                                                  </div>
                                             </div>
                                             <div className="space-y-2.5">
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <User className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Manager</span>
                                                       </div>
                                                       <span className="text-sm font-semibold text-gray-900 truncate ml-2">
                                                            {projectData.manager} / Zeeshan
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <User className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Team Lead</span>
                                                       </div>
                                                       <span className="text-sm font-semibold text-gray-900 truncate ml-2">
                                                            {projectData.teamLead}
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <User className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Executive</span>
                                                       </div>
                                                       <span className="text-sm font-semibold text-gray-900 truncate ml-2">
                                                            {projectData.executive}
                                                       </span>
                                                  </div>
                                             </div>
                                        </CardContent>
                                   </Card>

                                   {/* Project Details Card - Updated with Keywords Popup */}
                                   <Card className="shadow-lg border-0 hover:shadow-xl transition-shadow duration-300">
                                        <CardContent className="p-4">
                                             <div className="flex items-center justify-between mb-3">
                                                  <div className="flex items-center">
                                                       <div className="bg-blue-100 p-2 rounded-lg mr-2.5">
                                                            <Target className="h-4 w-4 text-blue-600" />
                                                       </div>
                                                       <h3 className="font-semibold text-sm text-gray-900">Project Details</h3>
                                                  </div>
                                             </div>
                                             <div className="space-y-2.5">
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <MapPin className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Target Location</span>
                                                       </div>
                                                       <span className="text-sm font-semibold text-gray-900 truncate ml-2">
                                                            {projectData.targetLocation}
                                                       </span>
                                                  </div>
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <Hash className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600 ">Target Keyword</span>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            <span className="text-sm font-semibold text-gray-900 truncate ml-2">
                                                                 {projectData.targetKeywords.length > 0 ? projectData.targetKeywords[0] : 'N/A'}
                                                            </span>
                                                            {projectData.targetKeywords.length > 1 && (
                                                                 <button
                                                                      onClick={toggleKeywordsModal}
                                                                      className="bg-amber-200 hover:bg-amber-300 text-black text-xs px-1 py-1 rounded-2xl transition-colors cursor-pointer">
                                                                      ...
                                                                 </button>
                                                            )}
                                                       </div>
                                                  </div>
                                             </div>
                                        </CardContent>
                                   </Card>

                                   {/* Timeline & Metrics Card */}
                                   <Card className="shadow-lg border-0 hover:shadow-xl transition-shadow duration-300">
                                        <CardContent className="p-4">
                                             <div className="flex items-center justify-between mb-3">
                                                  <div className="flex items-center">
                                                       <div className="bg-purple-100 p-2 rounded-lg mr-2.5">
                                                            <TrendingUp className="h-4 w-4 text-purple-600" />
                                                       </div>
                                                       <h3 className="font-semibold text-sm text-gray-900">Timeline & Metrics</h3>
                                                  </div>
                                             </div>
                                             <div className="space-y-2.5">
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <Calendar className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Start Date</span>
                                                       </div>
                                                       <span className="text-sm font-semibold text-gray-900">{projectData.startDate}</span>
                                                  </div>
                                                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg">
                                                       <div className="flex items-center">
                                                            <Hash className="h-3.5 w-3.5 text-gray-500 mr-2" />
                                                            <span className="text-xs font-medium text-gray-600">Keywords</span>
                                                       </div>
                                                       <Badge
                                                            variant="secondary"
                                                            className="bg-purple-100 text-purple-800 text-xs px-2 py-1">
                                                            {projectData.keywordCount}
                                                       </Badge>
                                                  </div>
                                             </div>
                                        </CardContent>
                                   </Card>
                              </div>
                         </div>

                         {/* Children/Nested Routes */}
                         <div className="mt-5 w-full">
                              <Outlet />
                         </div>
                    </div>
               </div>

               {/* Keywords Modal - OUTSIDE Container */}
               <div
                    className={`fixed inset-0 z-[9999] transition-all duration-300 ease-out ${
                         showKeywordsModal ? 'bg-black/70 backdrop-blur-sm pointer-events-auto' : 'bg-black/0 backdrop-blur-none pointer-events-none'
                    }`}
                    onClick={toggleKeywordsModal}>
                    {/* Modal Content - Slides from Bottom */}
                    <div
                         className={`fixed right-0 bottom-0 rounded-tl-2xl bg-white shadow-2xl transform transition-all duration-300 ease-out -translate-x-6 z-[10000] ${
                              showKeywordsModal ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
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
                              onClick={toggleKeywordsModal}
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
                                             {projectData.targetKeywords.length} Total{' '}
                                             {projectData.targetKeywords.length === 1 ? 'Keyword' : 'Keywords'}
                                        </p>
                                   </div>
                              </div>
                         </div>

                         {/* Modal Body - Scrollable */}
                         <div
                              className="overflow-y-auto px-6 py-6"
                              style={{ maxHeight: 'calc(97vh - 80px)' }}>
                              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                   {projectData.targetKeywords.map((keyword, index) => (
                                        <div
                                             key={index}
                                             className="bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-lg border border-slate-200 transition-all shadow-sm hover:shadow-md">
                                             <div className="flex items-center space-x-2">
                                                  <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded">
                                                       #{index + 1}
                                                  </span>
                                                  <span className="text-sm font-medium text-gray-900 truncate">{keyword}</span>
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         </div>
                    </div>
               </div>
          </>
     )
}
