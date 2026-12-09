import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { AlertTriangle, Loader2, Send } from 'lucide-react'
import toast from 'react-hot-toast'

const SEOActivitiesManager = () => {
     const { projectId } = useParams()
     const { api, user } = useAuth()
     const [projectData, setProjectData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [updating, setUpdating] = useState(null)
     const [sendingReport, setSendingReport] = useState(false)
     const [showConfirm, setShowConfirm] = useState(false)
     const [selectedActivity, setSelectedActivity] = useState(null)

     // Check if user has permission to update activities - Only Team Lead can update
     const canUpdateActivities = user?.role === 'team-lead'

     // Fetch default activities
     useEffect(() => {
          fetchActivities()
     }, [])

     const fetchActivities = async () => {
          if (!projectId) {
               setLoading(false)
               return
          }

          try {
               setLoading(true)
               const response = await api.get(`/api/v1/default-activities/${projectId}`)

               if (response.data?.success) {
                    setProjectData(response.data.data)
               } else {
                    toast.error('Failed to load activities')
               }
          } catch {
               toast.error('Failed to load activities. Please try again.')
          } finally {
               setLoading(false)
          }
     }

     //   // Separate function to refetch without loading state (for after updates)
     //   const refetchActivities = async () => {
     //     if (!projectId) return;

     //     try {

     //       const response = await api.get(`/api/v1/default-activities/${projectId}`);

     //       if (response.data?.success) {
     //         setProjectData(response.data.data);

     //       }
     //     } catch (error) {
     //      throw new Error(error)
     //     }
     //   };

     // Handle toggle click
     const handleToggleClick = (activity, categoryIndex, subCategoryIndex, activityIndex) => {
          setSelectedActivity({
               activity,
               categoryIndex,
               subCategoryIndex,
               activityIndex
          })
          setShowConfirm(true)
     }

     // Send weekly report
     const handleSendWeeklyReport = async () => {
          if (!projectId) {
               toast.error('Project ID not found')
               return
          }

          try {
               setSendingReport(true)

               const response = await api.post(`/api/v1/default-activities/${projectId}/send-report`)

               if (response.data?.success) {
                    toast.success(response.data.message || 'Weekly report sent successfully!')
               } else {
                    toast.error(response.data?.message || 'Failed to send weekly report')
               }
          } finally {
               setSendingReport(false)
          }
     }

     // Confirm and update activity status
     const confirmToggle = async () => {
          if (!selectedActivity || !projectId) return

          const { activity, categoryIndex, subCategoryIndex, activityIndex } = selectedActivity
          const newStatus = !activity.completed

          try {
               setUpdating(activity.activityId)

               const requestData = {
                    activityId: activity.activityId,
                    completed: newStatus
               }

               // Using PUT method for update
               const response = await api.put(`/api/v1/default-activities/${projectId}`, requestData)

               if (response.data?.success) {
                    // ✅ Immediately update local state for instant UI feedback
                    setProjectData((prevData) => {
                         const newData = { ...prevData }
                         newData.defaultActivities[categoryIndex].subCategories[subCategoryIndex].activities[activityIndex].completed = newStatus
                         return newData
                    })

                    // Clear updating state immediately for instant button feedback
                    setUpdating(null)
                    setShowConfirm(false)
                    setSelectedActivity(null)

                    // Show success message
                    toast.success(`Activity ${newStatus ? 'completed' : 'marked as incomplete'} successfully!`)
               } else {
                    toast.error(response.data?.message || 'Unknown error occurred')
               }
          } catch {
               // Show specific error message from API
               //   const errorMessage = error.response?.data?.message || error.message || 'Failed to update activity';
          } finally {
               // Ensure states are always cleared, even if there's an error

               setUpdating(null)
               setShowConfirm(false)
               setSelectedActivity(null)
          }
     }

     // Cancel confirmation
     const cancelToggle = () => {
          setShowConfirm(false)
          setSelectedActivity(null)
     }

     // Get importance badge color
     const getImportanceBadgeColor = (importance) => {
          switch (importance?.toLowerCase()) {
               case 'high':
                    return 'bg-red-100 text-red-800 border-red-200'
               case 'medium':
                    return 'bg-yellow-100 text-yellow-800 border-yellow-200'
               case 'low':
                    return 'bg-green-100 text-green-800 border-green-200'
               default:
                    return 'bg-gray-100 text-gray-800 border-gray-200'
          }
     }

     if (loading) {
          return (
               <div className="flex items-center justify-center min-h-96">
                    <div className="text-center">
                         <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                         <p className="text-gray-600">Loading SEO activities...</p>
                    </div>
               </div>
          )
     }

     if (!projectId) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-500">Project ID not found in URL. Please check the URL and try again.</p>
               </div>
          )
     }

     if (!projectData) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-500">Failed to load activities. Please try again.</p>
                    <button
                         onClick={fetchActivities}
                         className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                         Retry
                    </button>
               </div>
          )
     }

     return (
          <div className="max-w-full mx-auto p-6 bg-white">
               {/* Header */}
               <div className="mb-8">
                    <div className={`flex items-center mb-4 ${user?.role === 'team-lead' ? 'justify-between' : 'justify-start'}`}>
                         <div>
                              <h1 className="text-3xl font-bold text-gray-900 mb-2">{projectData.projectName} Activities</h1>
                              <p className="text-gray-600">
                                   {canUpdateActivities
                                        ? 'Manage and track your SEO activities. Click the toggle buttons to mark activities as complete.'
                                        : 'View your SEO activities and their current status.'}
                              </p>
                         </div>

                         {/* Send Weekly Report Button - Only visible to Team Lead */}
                         {user?.role === 'team-lead' && (
                              <button
                                   onClick={handleSendWeeklyReport}
                                   disabled={sendingReport}
                                   className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                                        sendingReport
                                             ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                             : 'bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                                   }`}>
                                   {sendingReport ? (
                                        <>
                                             <Loader2 className="w-4 h-4 animate-spin" />
                                             <span>Sending...</span>
                                        </>
                                   ) : (
                                        <>
                                             <Send className="w-4 h-4" />
                                             <span>Send Weekly Report</span>
                                        </>
                                   )}
                              </button>
                         )}
                    </div>
               </div>

               {/* Activities */}
               <div className="space-y-8">
                    {projectData.defaultActivities.map((category, categoryIndex) => (
                         <div
                              key={category.categoryId}
                              className="border rounded-lg p-6 bg-gray-50">
                              {/* Category Header */}
                              <div className="mb-6">
                                   <h2 className="text-2xl font-semibold text-gray-900 mb-2">{category.categoryName}</h2>
                                   <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                                        {category.serviceName}
                                   </span>
                              </div>

                              {/* Subcategories */}
                              <div className="space-y-6">
                                   {category.subCategories.map((subCategory, subCategoryIndex) => (
                                        <div
                                             key={subCategory.subCategoryId}
                                             className="bg-white rounded-lg p-5 border">
                                             {/* Subcategory Header */}
                                             <h3 className="text-xl font-medium text-gray-800 mb-4 pb-2 border-b">{subCategory.subCategoryName}</h3>

                                             {/* Activities */}
                                             <div className="space-y-3">
                                                  {subCategory.activities.map((activity, activityIndex) => (
                                                       <div
                                                            key={activity.activityId}
                                                            className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${
                                                                 activity.completed
                                                                      ? 'bg-green-50 border-green-200'
                                                                      : 'bg-white border-gray-200 hover:border-gray-300'
                                                            }`}>
                                                            <div className="flex items-center space-x-4 flex-1">
                                                                 {/* Activity Name */}
                                                                 <span
                                                                      className={`text-lg font-medium flex-1 ${
                                                                           activity.completed ? 'text-green-800' : 'text-gray-900'
                                                                      }`}>
                                                                      {activity.activityName}
                                                                 </span>

                                                                 {/* Completed Badge */}
                                                                 {activity.completed && (
                                                                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full border border-green-200">
                                                                           Completed
                                                                      </span>
                                                                 )}
                                                            </div>

                                                            <div className="flex items-center space-x-4">
                                                                 {/* Importance Badge */}
                                                                 <span
                                                                      className={`px-3 py-1 text-sm font-medium rounded-full border ${getImportanceBadgeColor(activity.importance)}`}>
                                                                      {activity.importance}
                                                                 </span>

                                                                 {/* Toggle Switch - Only show for authorized users and incomplete activities */}
                                                                 {canUpdateActivities && !activity.completed && (
                                                                      <button
                                                                           onClick={() =>
                                                                                handleToggleClick(
                                                                                     activity,
                                                                                     categoryIndex,
                                                                                     subCategoryIndex,
                                                                                     activityIndex
                                                                                )
                                                                           }
                                                                           disabled={updating === activity.activityId}
                                                                           className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                                                                updating === activity.activityId
                                                                                     ? 'cursor-not-allowed opacity-50'
                                                                                     : 'cursor-pointer'
                                                                           } bg-gray-300`}>
                                                                           {updating === activity.activityId ? (
                                                                                <Loader2 className="w-4 h-4 animate-spin text-white mx-auto" />
                                                                           ) : (
                                                                                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 translate-x-1" />
                                                                           )}
                                                                      </button>
                                                                 )}
                                                            </div>
                                                       </div>
                                                  ))}
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         </div>
                    ))}
               </div>

               {/* Confirmation Modal */}
               {showConfirm && selectedActivity && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                         <div className="bg-white rounded-lg p-6 max-w-md w-mx shadow-xl">
                              <div className="flex items-center space-x-3 mb-4">
                                   <AlertTriangle className="w-6 h-6 text-amber-500" />
                                   <h3 className="text-lg font-semibold text-gray-900">Confirm Action</h3>
                              </div>

                              <p className="text-gray-600 mb-6">
                                   Are you sure you want to {selectedActivity.activity.completed ? 'mark as incomplete' : 'mark as complete'} this
                                   activity?
                                   <span className="block mt-2 font-medium text-red-600">This action is irreversible.</span>
                              </p>

                              <div className="flex space-x-3 justify-end">
                                   <button
                                        onClick={cancelToggle}
                                        disabled={updating === selectedActivity?.activity?.activityId}
                                        className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        Cancel
                                   </button>
                                   <button
                                        onClick={confirmToggle}
                                        disabled={updating === selectedActivity?.activity?.activityId}
                                        className={`px-4 py-2 rounded transition-colors flex items-center space-x-2 ${
                                             updating === selectedActivity?.activity?.activityId
                                                  ? 'bg-blue-400 text-white cursor-not-allowed'
                                                  : 'bg-blue-500 text-white hover:bg-blue-600'
                                        }`}>
                                        {updating === selectedActivity?.activity?.activityId ? (
                                             <>
                                                  <Loader2 className="w-4 h-4 animate-spin" />
                                                  <span>Updating...</span>
                                             </>
                                        ) : (
                                             <span>Confirm</span>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}
          </div>
     )
}

export default SEOActivitiesManager
