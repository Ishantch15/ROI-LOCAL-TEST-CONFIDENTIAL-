import { useNavigate, useParams } from 'react-router-dom'
import { SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import {
     Bot,
     ChartNoAxesCombined,
     Logs,
     ClipboardMinus,
     BookOpenCheck,
     LayoutDashboard,
     Building2,
     EthernetPort,
     Kanban,
     FileText,
     GitPullRequest,
     Settings,
     Lightbulb
} from 'lucide-react'
import { NavUser } from '@/components/Navuser'
import { TeamSwitcher } from '@/components/TeamSwitcher'
import { useAuth } from '@/context/AuthContext'
import { ProjectSwitcher } from '@/pages/projectDetails/ProjectsSwitcher'

const ProjectDetailsSidebar = () => {
     const navigate = useNavigate()
     const { projectId } = useParams()
     const { user, logout } = useAuth()

     // Common team data for all roles
     const teamsData = {
          teams: [
               {
                    name: 'Project Team',
                    logo: Bot,
                    plan: 'Standard'
               }
          ]
     }

     // Base navigation items for regular users (Team Members, Team Leads)
     const baseNavigationItems = [
          {
               title: 'Dashboard',
               url: `/dashboard`,
               icon: LayoutDashboard,
               id: 'project-analytics'
          },
          {
               title: 'Analytics',
               url: `/project-details/${projectId}/analytics`,
               icon: ChartNoAxesCombined,
               id: 'project-analytics'
          },
          {
               title: 'Console',
               url: `/project-details/${projectId}/console`,
               icon: EthernetPort,
               id: 'project-console'
          },
          {
               title: 'Google Business',
               url: `/project-details/${projectId}/google-business`,
               icon: Building2,
               id: 'project-google-business'
          },
          {
               title: 'Activity Reports',
               url: `/project-details/${projectId}/activity-reports`,
               icon: ClipboardMinus,
               id: 'project-reports'
          },
          {
               title: 'On-Page',
               url: `/project-details/${projectId}/on-page`,
               icon: BookOpenCheck,
               id: 'project-onpage'
          },
          {
               title: 'Raise Request',
               url: `/project-details/${projectId}/raise-request`,
               icon: GitPullRequest,
               id: 'project-raise-request'
          },
          {
               title: 'Logs',
               url: `/project-details/${projectId}/logs`,
               icon: Logs,
               id: 'project-logs'
          },
          {
               title: 'Keyword',
               url: `/project-details/${projectId}/keywords`,
               icon: BookOpenCheck,
               id: 'project-keywords'
          },
          {
               title: 'Documents',
               url: `/project-details/${projectId}/documents`,
               icon: FileText, // Add this import at top
               id: 'project-documents'
          },
          {
               title: 'Project Settings',
               url: `/project-details/${projectId}/project-settings`,
               icon: Settings,
               id: 'project-settings'
          },
          {
               title: 'Content Suggestion',
               url: `/project-details/${projectId}/content-suggestion`,
               icon: Lightbulb,
               id: 'project-content-suggestion'
          }
     ]

     // Executive-only navigation items
     const executiveNavigationItems = [
          {
               title: 'Executive Dashboard',
               url: `/admin/dashboard/projects`,
               icon: LayoutDashboard,
               id: 'executive-dashboard'
          },

          {
               title: 'Rejection Logs',
               url: `/project-details/${projectId}/rejection-logs`,
               icon: Kanban,
               id: 'project-rejection-logs'
          },
          {
               title: 'Raise Request',
               url: `/project-details/${projectId}/raise-request`,
               icon: GitPullRequest,
               id: 'project-raise-request'
          },
          {
               title: 'Documents',
               url: `/project-details/${projectId}/documents`,
               icon: FileText, // Add this import at top
               id: 'project-documents'
          },
          {
               title: 'Project Settings',
               url: `/project-details/${projectId}/project-settings`,
               icon: Settings,
               id: 'project-settings'
          },
          {
               title: 'Content Suggestion',
               url: `/project-details/${projectId}/content-suggestion`,
               icon: Lightbulb,
               id: 'project-content-suggestion'
          }
     ]

     // Get navigation items based on user role
     const getNavigationItems = () => {
          if (user?.role === 'executive') {
               return executiveNavigationItems
          }

          // For team-lead and team-member, use base items + rejection logs for team lead
          const items = [...baseNavigationItems]
          if (user?.role === 'team-lead') {
               items.push({
                    title: 'Rejection Logs',
                    url: `/project-details/${projectId}/rejection-logs`,
                    icon: Kanban,
                    id: 'project-rejection-logs'
               })
          }

          return items
     }

     const navigationItems = getNavigationItems()

     const handleNavigation = (url) => {
          navigate(url)
     }

     const CustomNavigation = ({ items }) => {
          return (
               <SidebarMenu>
                    {items.map((item) => (
                         <SidebarMenuItem key={item.id}>
                              <SidebarMenuButton
                                   tooltip={item.title}
                                   onClick={() => handleNavigation(item.url)}>
                                   {item.icon && <item.icon />}
                                   <span>{item.title}</span>
                              </SidebarMenuButton>
                         </SidebarMenuItem>
                    ))}
               </SidebarMenu>
          )
     }

     // Don't render sidebar if projectId is not available
     if (!projectId) {
          return null
     }

     return (
          <>
               <SidebarHeader>
                    <TeamSwitcher teams={teamsData.teams} />
                    <ProjectSwitcher teams={teamsData.teams} />
               </SidebarHeader>
               <SidebarContent>
                    <CustomNavigation items={navigationItems} />
               </SidebarContent>
               <SidebarFooter>
                    <NavUser
                         user={user}
                         onLogout={logout}
                    />
               </SidebarFooter>
          </>
     )
}

export default ProjectDetailsSidebar
