// src/layouts/AdminLayout.jsx
import { Outlet } from 'react-router-dom'
import { SidebarProvider, Sidebar, SidebarContent, SidebarTrigger } from '@/components/ui/sidebar'
// import { Separator } from '@/components/ui/separator'
import { AppSidebar } from '@/components/AppSidebar'
// import { useAuth } from '@/context/AuthContext'

function UserLayout() {
     return (
          <SidebarProvider>
               <div className="flex min-h-screen min-w-full ">
                    {/* Admin Sidebar */}
                    <Sidebar collapsible="icon">
                         <SidebarContent>
                              <AppSidebar />
                         </SidebarContent>
                    </Sidebar>

                    {/* Main Content */}
                    <div className="flex flex-1 flex-col">
                         <header className="flex h-16 items-center bg-[#F3F1EB] px-6 border-b shrink-0 sticky top-0 z-30">
                              <SidebarTrigger className="mr-4" />
                         </header>

                         <main className="flex-1 overflow-auto p-6 bg-[#F3F1EB]">
                              <Outlet />
                         </main>
                    </div>
               </div>
          </SidebarProvider>
     )
}

export default UserLayout
