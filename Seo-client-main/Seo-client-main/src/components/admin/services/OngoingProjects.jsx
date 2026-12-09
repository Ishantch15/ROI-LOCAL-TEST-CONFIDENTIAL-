'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import toast from 'react-hot-toast'
import { Calendar, Globe, MoreVertical, BarChart, FileText, ClipboardList, Eye } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const OngoingProjects = () => {
     const { user, api } = useAuth()
     const [projects, setProjects] = useState([])
     const [loading, setLoading] = useState(false)
     const navigate = useNavigate()

     useEffect(() => {
          const fetchProjects = async () => {
               setLoading(true)
               try {
                    // Since all roles use the same endpoint, we can simplify this
                    const endpoint = '/api/v1/admin/projects/ongoing'

                    const response = await api.get(endpoint)

                    if (response.data && response.data.data) {
                         // Since all roles use the same data structure, we can simplify this
                         setProjects(response.data.data || [])
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch projects')
               } finally {
                    setLoading(false)
               }
          }

          if (user) {
               fetchProjects()
          }
     }, [user, api])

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

     // Handle view details
     const handleViewDetails = (projectId) => {
          navigate(`/project-details/${projectId}`)
     }

     // Get the title based on user role
     const getCardTitle = () => {
          const titles = {
               admin: 'All Ongoing Projects',
               manager: 'Ongoing Projects',
               'team-lead': 'Team Projects',
               executive: 'Strategic Initiatives',
               default: 'My Projects'
          }
          return user?.role && titles[user.role] ? titles[user.role] : titles.default
     }

     // Render cards for projects
     const renderProjectCards = () => {
          if (projects.length === 0) {
               return <div className="text-center py-8 text-gray-500">No ongoing projects found</div>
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
                                        {/* Project name and options */}
                                        <div className="flex justify-between items-start mb-4">
                                             <h3 className="font-semibold text-lg">{project.name}</h3>
                                             <DropdownMenu>
                                                  <DropdownMenuTrigger asChild>
                                                       <button className="p-1 rounded-full hover:bg-gray-100">
                                                            <MoreVertical className="h-5 w-5 text-gray-500" />
                                                       </button>
                                                  </DropdownMenuTrigger>
                                                  <DropdownMenuContent align="end">
                                                       <DropdownMenuItem onClick={() => navigate(`/project-details/${project._id}/analytics`)}>
                                                            <BarChart className="mr-2 h-4 w-4" />
                                                            <span className="cursor-pointer">Analytics</span>
                                                       </DropdownMenuItem>
                                                       <DropdownMenuItem onClick={() => navigate(`/project-details/${project._id}/google-business`)}>
                                                            <ClipboardList className="mr-2 h-4 w-4" />
                                                            <span className="cursor-pointer">Activities</span>
                                                       </DropdownMenuItem>
                                                       <DropdownMenuItem onClick={() => navigate(`/project-details/${project._id}/activity-reports`)}>
                                                            <FileText className="mr-2 h-4 w-4" />
                                                            <span className="cursor-pointer">Reports</span>
                                                       </DropdownMenuItem>
                                                  </DropdownMenuContent>
                                             </DropdownMenu>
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

                                        {/* Status and view button */}
                                        <div className="flex justify-between items-center mt-4">
                                             <span className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(project.status)}`}>
                                                  {formatStatus(project.status)}
                                             </span>
                                             <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="flex items-center"
                                                  onClick={() => handleViewDetails(project._id)}>
                                                  <Eye className="mr-1 h-4 w-4" />
                                                  View Details
                                             </Button>
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>
                    ))}
               </div>
          )
     }

     return (
          <div className="w-full mb-6">
               <Card className="rounded-2xl">
                    <CardHeader>
                         <CardTitle>{getCardTitle()}</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {loading ? (
                              <div className="flex justify-center py-8">
                                   <div className="animate-pulse text-gray-500">Loading projects...</div>
                              </div>
                         ) : (
                              renderProjectCards()
                         )}
                    </CardContent>
               </Card>
          </div>
     )
}

export default OngoingProjects
