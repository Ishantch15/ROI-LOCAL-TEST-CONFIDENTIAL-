import { useNavigate } from 'react-router-dom'
import { SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar'
import {
     Bot,
     Users,
     Settings,
     AlertTriangle,
     LayoutDashboard,
     FolderKanban,
     CalendarCheck,
     User,
     ReceiptIndianRupee,
     Building2,
     Brain,
     AppWindow,
     Link,
     GripVertical
} from 'lucide-react'
import { NavMain } from '@/components/NavMain'
import { NavUser } from '@/components/Navuser'
import { TeamSwitcher } from '@/components/TeamSwitcher'
import { useAuth } from '@/context/AuthContext'

const AdminSidebar = () => {
     const navigate = useNavigate()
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

     // Define role-specific navigation items
     const navigationByRole = {
          // Admin has access to everything
          admin: [
               {
                    title: 'Home',
                    url: '/',
                    icon: AppWindow,
                    id: 'home'
               },
               {
                    title: 'Dashboard',
                    url: '/admin/dashboard',
                    icon: LayoutDashboard,
                    id: 'users'
               },
               {
                    title: 'Projects',
                    url: '/admin/dashboard/projects',
                    icon: FolderKanban,
                    id: 'projects',

                    items: [
                         { title: 'Assigned Projects', url: '/admin/dashboard/projects' },
                         { title: 'Pending Projects', url: '/admin/dashboard/projects/pending' }
                    ]
               },
               {
                    title: 'Teams',
                    url: '/admin/dashboard/teams',
                    icon: Users,
                    id: 'invite'
               },
               {
                    title: 'Billings',
                    url: '/admin/dashboard/billings',
                    icon: ReceiptIndianRupee,
                    id: 'billings'
               },
               {
                    title: 'Users',
                    url: '/admin/dashboard/users',
                    icon: User,
                    id: 'users'
               },

               {
                    title: 'Coupons',
                    url: '/admin/dashboard/coupons',
                    icon: Building2,
                    id: 'coupons'
               },
               {
                    title: 'Services',
                    url: '/admin/dashboard/services',
                    icon: Settings,
                    id: 'services'
               },
               {
                    title: 'Pre-Configured Services',
                    url: '/admin/dashboard/preconfigure',
                    icon: Settings,
                    id: 'services'
               },
               {
                    title: 'Types',
                    url: '/admin/dashboard/types',
                    icon: GripVertical,
                    id: 'types'
               },
               {
                    title: 'Internal Links',
                    url: 'https://link.roispectrum.com/',
                    icon: Link,
                    id: 'services',
                    isExternal: true
               },
               {
                    title: 'AI Mode',
                    url: 'https://aimode.roispectrum.com/',
                    icon: Brain,
                    id: 'services',
                    isExternal: true
               }
          ],

          // Manager focuses on team, projects and reports
          manager: [
               {
                    title: 'Home',
                    url: '/',
                    icon: AppWindow,
                    id: 'home'
               },
               {
                    title: 'Dashboard',
                    url: '/admin/dashboard',
                    icon: LayoutDashboard,
                    id: 'dashboard'
               },
               {
                    title: 'Projects',
                    url: '/admin/dashboard/projects',
                    icon: FolderKanban,
                    id: 'project'
               },
               {
                    title: 'Schedule Meet',
                    url: '/admin/dashboard/schedulemeet',
                    icon: CalendarCheck,
                    id: 'team'
               },
               {
                    title: 'Teams',
                    url: '/admin/dashboard/teams',
                    icon: Users,
                    id: 'invite'
               },
               // {
               //      title: 'Raise Request',
               //      url: '/admin/dashboard/raise-request',
               //      icon: GitPullRequest,
               //      id: 'invite'
               // },
               {
                    title: 'Knowledge Base',
                    url: '/admin/dashboard/knowledge-base',
                    icon: AlertTriangle,
                    id: 'knowledgebase'
               },
               {
                    title: 'Internal Links',
                    url: 'https://link.roispectrum.com/',
                    icon: Link,
                    id: 'services',
                    isExternal: true
               },
               {
                    title: 'AI Mode',
                    url: 'https://aimode.roispectrum.com/',
                    icon: Brain,
                    id: 'services',
                    isExternal: true
               }
          ],

          // Team Lead focuses on team management and scheduling
          'team-lead': [
               {
                    title: 'Home',
                    url: '/',
                    icon: AppWindow,
                    id: 'home'
               },
               {
                    title: 'Dashboard',
                    url: '/admin/dashboard',
                    icon: LayoutDashboard,
                    id: 'team-members'
               },

               {
                    title: 'Projects',
                    url: '/admin/dashboard/projects',
                    icon: FolderKanban,
                    id: 'tasks'
               },
               {
                    title: 'Teams',
                    url: '/admin/dashboard/teams',
                    icon: Users,
                    id: 'invite'
               },
               {
                    title: 'Schedule meet',
                    url: '/admin/dashboard/schedulemeet',
                    icon: CalendarCheck,
                    id: 'schedule'
               },
               // {
               //      title: 'Raise Request',
               //      url: '/admin/dashboard/raise-request',
               //      icon: GitPullRequest,
               //      id: 'invite'
               // },
               {
                    title: 'Knowledge Base',
                    url: '/admin/dashboard/knowledge-base',
                    icon: AlertTriangle,
                    id: 'knowledgebase'
               },
               {
                    title: 'Internal Links',
                    url: 'https://link.roispectrum.com/',
                    icon: Link,
                    id: 'services',
                    isExternal: true
               },
               {
                    title: 'AI Mode',
                    url: 'https://aimode.roispectrum.com/',
                    icon: Brain,
                    id: 'services',
                    isExternal: true
               }
          ],

          // Executive focuses on high-level analytics and operations
          executive: [
               {
                    title: 'Home',
                    url: '/',
                    icon: AppWindow,
                    id: 'home'
               },
               {
                    title: 'Dashboard',
                    url: '/admin/dashboard/projects',
                    icon: LayoutDashboard,
                    id: 'tasks'
               },

               {
                    title: 'Schedule Meet',
                    url: '/admin/dashboard/schedulemeet',
                    icon: CalendarCheck,
                    id: 'executive-analytics'
               }
               // {
               //      title: 'Raise Request',
               //      url: '/admin/dashboard/raise-request',
               //      icon: GitPullRequest,
               //      id: 'operations'
               // }
          ]
     }

     // Get the navigation items based on user role or use default if role not found
     const navItems = user?.role && navigationByRole[user.role] ? navigationByRole[user.role] : navigationByRole.admin

     const handleNavigation = (url, isExternal = false) => {
          if (isExternal) {
               window.location.href = url
          } else {
               navigate(url)
          }
     }

     // Add onClick handlers to each navigation item
     const navigationItems = navItems.map((item) => ({
          ...item,
          onClick: () => handleNavigation(item.url, item.isExternal)
     }))

     return (
          <>
               <SidebarHeader>
                    <TeamSwitcher teams={teamsData.teams} />
               </SidebarHeader>
               <SidebarContent>
                    <NavMain items={navigationItems} />
               </SidebarContent>
               <SidebarFooter>
                    <NavUser
                         user={user}
                         onLogout={logout}
                    />
               </SidebarFooter>
               <SidebarRail />
          </>
     )
}

export default AdminSidebar
