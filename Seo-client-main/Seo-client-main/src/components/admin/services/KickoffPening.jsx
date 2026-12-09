'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Globe, Play, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'
import toast from 'react-hot-toast'

const PendingKickoff = () => {
     const { user, api } = useAuth()
     const [projects, setProjects] = useState([])
     const [loading, setLoading] = useState(false)
     const [selectedProject, setSelectedProject] = useState(null)
     const [isDialogOpen, setIsDialogOpen] = useState(false)
     const navigate = useNavigate()
     const [kickoffLoading, setKickoffLoading] = useState(false)

     // Check if user has manager access
     const hasManagerAccess = user?.role === 'manager'
     const [shouldRender, setShouldRender] = useState(hasManagerAccess)

     useEffect(() => {
          setShouldRender(user?.role === 'manager')
     }, [user])

     useEffect(() => {
          if (shouldRender) {
               fetchProjects()
          }
     }, [user, api, shouldRender])
     const fetchProjects = async () => {
          setLoading(true)
          try {
               const endpoint = '/api/v1/admin/projects/to-kickoff'
               const response = await api.get(endpoint)

               // Ensure we're always setting an array
               if (response.data && response.data.data && Array.isArray(response.data.data)) {
                    setProjects(response.data.data)
               } else {
                    setProjects([])
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to fetch projects')
               setProjects([])
          } finally {
               setLoading(false)
          }
     }
     const handleKickoffClick = (project) => {
          setSelectedProject(project)
          setIsDialogOpen(true)
     }

     const handleViewDetails = (projectId) => {
          navigate(`/project-details/${projectId}`)
     }

     const confirmKickoff = async () => {
          setKickoffLoading(true)
          try {
               const endpoint = `/api/v1/manager/projects/${selectedProject._id}/kickoff`
               await api.post(endpoint)

               toast.success('Project has been successfully kicked off!')
               setIsDialogOpen(false)

               // Refresh the projects list
               fetchProjects()
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to kickoff project')
          } finally {
               setKickoffLoading(false)
          }
     }

     // Get status badge color based on project status
     const getStatusColor = (status) => {
          if (!status) return 'bg-gray-500'

          const statusStr = status.toString().toUpperCase()
          const statusColors = {
               TRIALING: 'bg-orange-500',
               PAST_DUE: 'bg-orange-500',
               CANCELED: 'bg-red-500',
               PENDING: 'bg-yellow-500',
               UNPAID: 'bg-green-600',
               PAUSED: 'bg-blue-500',
               ONGOING: 'bg-blue-500'
          }
          return statusColors[statusStr] || 'bg-gray-500'
     }

     // Format status for display
     const formatStatus = (status) => {
          if (!status) return 'Unknown'

          // Replace underscores with spaces and convert to title case
          return status
               .toString()
               .replace(/_/g, ' ')
               .toLowerCase()
               .replace(/\b\w/g, (char) => char.toUpperCase())
     }

     // Format date to a readable format
     const formatDate = (dateString) => {
          if (!dateString) return 'N/A'
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     // Format billing cycle
     // const formatBillingCycle = (cycle) => {
     //      if (!cycle) return 'N/A'
     //      return cycle.charAt(0) + cycle.slice(1).toLowerCase()
     // }

     // Get the title based on user role
     const getCardTitle = () => {
          return 'Projects To Kickoff'
     }
     // Render cards for projects
     const renderProjectCards = () => {
          if (projects.length == 0) {
               return <div className="text-center py-8 text-gray-500">No pending kickoff projects found</div>
          }

          return (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {projects.map((project) => (
                         <Card
                              key={project._id}
                              className="overflow-hidden border-2 shadow-md">
                              <CardContent className="p-0">
                                   {/* Status header */}
                                   <div className={`${getStatusColor(project.status)} h-2 w-full`}></div>

                                   <div className="p-4">
                                        {/* Project name */}
                                        <div className="mb-4">
                                             <h3 className="font-semibold text-lg">{project.name}</h3>
                                        </div>

                                        {/* Project details */}
                                        <div className="space-y-2 mb-4">
                                             <div className="flex items-center text-sm">
                                                  <Globe className="h-4 w-4 mr-2 text-gray-500" />
                                                  <a
                                                       href={project.websiteUrl}
                                                       target="_blank"
                                                       rel="noopener noreferrer"
                                                       className="text-blue-500 hover:underline truncate">
                                                       {project.websiteUrl?.replace(/^https?:\/\//, '') || 'N/A'}
                                                  </a>
                                             </div>
                                             {/* <div className="flex items-center text-sm">
                                                  <CircleDollarSign className="h-4 w-4 mr-2 text-gray-500" />
                                                  <span>
                                                       ${project.totalPrice || 0} / {formatBillingCycle(project.billingCycle)}
                                                  </span>
                                             </div> */}
                                             <div className="flex items-center text-sm">
                                                  <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                                                  <span>Created: {formatDate(project.createdAt)}</span>
                                             </div>
                                        </div>

                                        {/* Status and buttons */}
                                        <div className="mt-4">
                                             <div className="flex items-center mb-3">
                                                  <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(project.status)}`}>
                                                       {formatStatus(project.status)}
                                                  </span>
                                             </div>

                                             <div className="flex gap-2">
                                                  <Button
                                                       variant="default"
                                                       size="sm"
                                                       className="flex items-center bg-orange-600 rounded-full flex-1"
                                                       onClick={() => handleKickoffClick(project)}>
                                                       <Play className="mr-1 h-4 w-4" />
                                                       Set to Kickoff
                                                  </Button>
                                                  <Button
                                                       variant="outline"
                                                       size="sm"
                                                       className="flex items-center rounded-full flex-1"
                                                       onClick={() => handleViewDetails(project._id)}>
                                                       View Details
                                                  </Button>
                                             </div>
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>
                    ))}
               </div>
          )
     }

     return shouldRender ? (
          <div className="w-full mb-6">
               <Card>
                    <CardHeader>
                         <CardTitle>{getCardTitle()}</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {loading ? (
                              <div className="flex justify-center py-8">
                                   <div className="animate-pulse text-gray-500">Loading pending projects...</div>
                              </div>
                         ) : (
                              renderProjectCards()
                         )}

                         {/* Kickoff Confirmation Dialog */}
                         <Dialog
                              open={isDialogOpen}
                              onOpenChange={setIsDialogOpen}>
                              <DialogContent>
                                   <DialogHeader>
                                        <DialogTitle>Confirm Project Kickoff</DialogTitle>
                                        <DialogDescription>
                                             Are you sure you want to set <span className="font-medium">{selectedProject?.name}</span> to kickoff
                                             status?
                                        </DialogDescription>
                                   </DialogHeader>

                                   <DialogFooter className="flex justify-end space-x-2">
                                        <DialogClose asChild>
                                             <Button
                                                  variant="outline"
                                                  className="rounded-full ">
                                                  <X className="mr-1 h-4 w-4" />
                                                  Cancel
                                             </Button>
                                        </DialogClose>
                                        <Button
                                             onClick={confirmKickoff}
                                             className="bg-orange-600 rounded-full hover:bg-orange-700"
                                             disabled={kickoffLoading}>
                                             {kickoffLoading ? (
                                                  <>
                                                       <svg
                                                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24">
                                                            <circle
                                                                 className="opacity-25"
                                                                 cx="12"
                                                                 cy="12"
                                                                 r="10"
                                                                 stroke="currentColor"
                                                                 strokeWidth="4"></circle>
                                                            <path
                                                                 className="opacity-75"
                                                                 fill="currentColor"
                                                                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                       </svg>
                                                       Processing...
                                                  </>
                                             ) : (
                                                  <>
                                                       <Play className="mr-1 h-4 w-4" />
                                                       Confirm Kickoff
                                                  </>
                                             )}
                                        </Button>
                                   </DialogFooter>
                              </DialogContent>
                         </Dialog>
                    </CardContent>
               </Card>
          </div>
     ) : null
}

export default PendingKickoff
