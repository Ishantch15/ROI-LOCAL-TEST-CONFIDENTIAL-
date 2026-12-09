import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronsUpDown, Link } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { SidebarMenuButton } from '@/components/ui/sidebar'
import { useAuth } from '@/context/AuthContext'
export const ProjectSwitcher = ({ teams }) => {
     const [projects, setProjects] = useState([])
     const [selectedProject, setSelectedProject] = useState(null)
     const { api, user } = useAuth()
     const navigate = useNavigate()
     const { projectId } = useParams()
     // Function to extract domain from URL
     const extractDomain = (url) => {
          try {
               const domain = new URL(url.startsWith('http') ? url : `https://${url}`).hostname
               return domain.replace('www.', '')
          } catch {
               return url
          }
     }
     // Get API endpoint based on user role
     const getAPIEndpoint = () => {
          if (!user || !user.role) return '/api/v1/projects'
          switch (user.role) {
               case 'admin':
               case 'manager':
               case 'team-lead':
               case 'executive':
                    // Role-based users see their assigned projects - fetch ALL with high limit
                    return '/api/v1/admin/projects/assigned?page=1&limit=1000'
               default:
                    // Regular users see their own projects
                    return '/api/v1/projects'
          }
     }
     // Extract projects from API response based on user role
     const extractProjectsFromResponse = (responseData) => {
          if (!responseData) return []
          // For admin/assigned projects API response
          if (responseData.projects) {
               return responseData.projects || []
          }
          // For regular user projects API response
          if (responseData.ongoingProjects) {
               return responseData.ongoingProjects || []
          }
          // Fallback
          return responseData.data || responseData || []
     }
     useEffect(() => {
          const fetchProjects = async () => {
               try {
                    const endpoint = getAPIEndpoint()
                    const response = await api.get(endpoint)
                    let availableProjects = []

                    if (user.role === 'admin' || user.role === 'manager' || user.role === 'team-lead' || user.role === 'executive') {
                         // For role-based users, extract from assigned projects API
                         availableProjects = extractProjectsFromResponse(response.data.data)
                    } else {
                         // For regular users, extract ongoing projects
                         availableProjects = response.data.data.ongoingProjects || []
                    }

                    setProjects(availableProjects)
               } catch (error) {
                    throw new Error(error)
               }
          }

          if (user && user.role) {
               fetchProjects()
          }
     }, [api, user])

     // Separate useEffect to handle project selection when projectId or projects change
     useEffect(() => {
          if (projects.length > 0) {
               if (projectId) {
                    // Find the project that matches the current URL projectId
                    const currentProject = projects.find((project) => project._id === projectId)
                    if (currentProject) {
                         setSelectedProject(currentProject)
                    } else {
                         // If projectId doesn't match any available project, set first as default
                         setSelectedProject(projects[0])
                    }
               } else {
                    // If no projectId in URL, set first project as default
                    setSelectedProject(projects[0])
               }
          } else {
               setSelectedProject(null)
          }
     }, [projectId, projects])
     const handleProjectSelect = (project) => {
          setSelectedProject(project)
          // Navigate to the selected project's details page
          // Use different routes based on user role
          if (user.role === 'executive') {
               navigate(`/project-details/${project._id}/executive-activities`)
          } else {
               navigate(`/project-details/${project._id}`)
          }
     }
     // Fallback to team data if no projects
     const displayItem = selectedProject || (teams && teams[0])

     return (
          <DropdownMenu>
               <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                         size="lg"
                         className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                         <div className="flex aspect-square size-8 items-center justify-center border border-black/50 rounded-lg bg-sidebar-primary-foreground text-sidebar-foreground">
                              <Link className="size-4" />
                         </div>
                         <div className="grid flex-1 text-left text-sm leading-tight">
                              <span className="truncate font-semibold">
                                   {selectedProject ? extractDomain(selectedProject.websiteUrl) : displayItem ? displayItem.name : 'Select Project'}
                              </span>
                         </div>
                         <ChevronsUpDown className="ml-auto" />
                    </SidebarMenuButton>
               </DropdownMenuTrigger>
               <DropdownMenuContent
                    className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                    side="right"
                    align="start"
                    sideOffset={4}>
                    {projects.length > 0 ? (
                         projects.map((project) => (
                              <DropdownMenuItem
                                   key={project._id}
                                   className={`gap-2 p-2 cursor-pointer ${selectedProject?._id === project._id ? 'bg-sidebar-accent' : ''}`}
                                   onClick={() => handleProjectSelect(project)}>
                                   <div className="flex size-6 items-center justify-center rounded-sm border">
                                        <Link className="size-4 shrink-0" />
                                   </div>
                                   <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{extractDomain(project.websiteUrl)}</span>
                                   </div>
                              </DropdownMenuItem>
                         ))
                    ) : (
                         <DropdownMenuItem className="gap-2 p-2">
                              <div className="grid flex-1 text-left text-sm leading-tight">
                                   <span className="truncate text-sm">
                                        {user?.role === 'admin' ||
                                        user?.role === 'manager' ||
                                        user?.role === 'team-lead' ||
                                        user?.role === 'executive'
                                             ? 'No assigned projects'
                                             : 'No ongoing projects'}
                                   </span>
                              </div>
                         </DropdownMenuItem>
                    )}
               </DropdownMenuContent>
          </DropdownMenu>
     )
}
