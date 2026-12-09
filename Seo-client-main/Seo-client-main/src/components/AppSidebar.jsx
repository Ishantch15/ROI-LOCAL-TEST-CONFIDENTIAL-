import {
     AudioWaveform,
     Command,
     GalleryVerticalEnd,
     Info,
     Newspaper,
     LayoutDashboard,
     CalendarCheck2,
     AppWindow
     // Settings2,
     // SquareTerminal,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { NavMain } from '@/components/NavMain'
import { NavUser } from '@/components/Navuser'
// import { TeamSwitcher } from "@/components/team-switcher"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar'
import { TeamSwitcher } from './TeamSwitcher'
import { useAuth } from '@/context/AuthContext'

// This is sample data.
const data = {
     teams: [
          {
               name: 'Acme Inc',
               logo: GalleryVerticalEnd,
               plan: 'Enterprise'
          },
          {
               name: 'Acme Corp.',
               logo: AudioWaveform,
               plan: 'Startup'
          },
          {
               name: 'Evil Corp.',
               logo: Command,
               plan: 'Free'
          }
     ],
     navMain: [
          {
               title: 'Home',
               url: '/',
               icon: AppWindow,
               id: 'home'
          },
          {
               title: 'Dashboard',
               url: '',
               icon: LayoutDashboard
          },

          {
               title: 'Schedule Meet',
               url: '/dashboard/schedulemeet',
               icon: CalendarCheck2,
               id: 'team'
          },
          // {
          //      title: 'Raise Request',
          //      url: '/dashboard/raise-request',
          //      icon: GitPullRequest,
          //      id: 'team'
          // },
          {
               title: 'Updates',
               url: 'updates',
               icon: Newspaper
          },
          {
               title: 'Support',
               url: 'support',
               icon: Info
          }
     ]
}

export function AppSidebar() {
     const { api } = useAuth()
     const onBillingClick = async () => {
          try {
               const response = await api.post(`/api/v1/create-portal-session`)
               if (response.data.success) {
                    window.location.href = response.data.data.url
               } else {
                    toast.error(response?.data?.message || 'Something went wrong')
               }
          } catch (error) {
               throw new Error(error)
          }
     }
     const { user, logout } = useAuth()
     return (
          <div>
               <Sidebar collapsible="icon ">
                    <SidebarHeader>
                         <TeamSwitcher teams={data.teams} />
                    </SidebarHeader>
                    <SidebarContent>
                         <NavMain items={data.navMain} />
                    </SidebarContent>
                    <SidebarFooter>
                         <NavUser
                              user={user}
                              onLogout={logout}
                              onBilling={onBillingClick}
                         />
                    </SidebarFooter>
                    <SidebarRail />
               </Sidebar>
          </div>
     )
}
