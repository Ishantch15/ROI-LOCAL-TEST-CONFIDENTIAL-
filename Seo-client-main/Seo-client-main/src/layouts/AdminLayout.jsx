// src/layouts/AdminLayout.jsx
import { Outlet } from 'react-router-dom'
import { SidebarProvider, Sidebar, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import AdminSidebar from '@/pages/admin/dashboard/Adminsidebar'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useAuth } from '@/context/AuthContext'

function AdminLayout() {
     const isDesktop = useMediaQuery('(min-width: 1024px)')
     const { user } = useAuth()

     const getDashboardTitle = () => {
          if (!user) return 'Dashboard'

          const roleTitles = {
               admin: 'Admin Dashboard',
               manager: 'Manager Dashboard',
               'team-lead': 'Team Lead Dashboard',
               executive: 'Executive Dashboard',
               user: 'User Dashboard'
          }

          return roleTitles[user.role] || 'Dashboard'
     }

     return (
          <SidebarProvider
               defaultOpen={isDesktop}
               className="min-h-screen">
               <div className="flex min-h-screen min-w-full relative">
                    {/* Admin Sidebar */}
                    <Sidebar
                         collapsible="icon"
                         className="border-r"
                         variant="sidebar"
                         side="left">
                         <AdminSidebar />
                    </Sidebar>

                    {/* Main Content */}
                    <div className="flex flex-1 flex-col min-w-0">
                         <header className="flex h-16 items-center bg-[#F3F1EB] px-6 border-b shrink-0 sticky top-0 z-30">
                              <SidebarTrigger className="mr-4" />
                              <Separator
                                   orientation="vertical"
                                   className="mr-4 h-6"
                              />
                              <div className="flex items-center gap-2">
                                   <h1 className="text-lg font-semibold">{getDashboardTitle()}</h1>
                              </div>
                         </header>
                         <main className="flex-1 overflow-auto p-6 bg-[#F3F1EB]">
                              <Outlet />
                         </main>
                    </div>

                    {/* Floating Sidebar Trigger - ABSOLUTELY WORKING */}
                    <div className="fixed bottom-6 left-6 z-50 lg:hidden">
                         <SidebarTrigger className="h-12 w-12 bg-blue-600 hover:bg-blue-700 text-white shadow-2xl rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 border-2 border-white" />
                    </div>
               </div>
          </SidebarProvider>
     )
}

export default AdminLayout
