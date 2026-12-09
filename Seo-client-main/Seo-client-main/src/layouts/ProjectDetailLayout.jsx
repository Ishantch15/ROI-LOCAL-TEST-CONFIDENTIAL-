// src/layouts/ProjectDetailsLayout.jsx
import { Outlet } from 'react-router-dom'
import { SidebarProvider, Sidebar, SidebarContent, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'

import ProjectDetailsSidebar from '@/pages/admin/dashboard/ProjectDetailsSidebar'

function ProjectDetailsLayout() {
     return (
          <SidebarProvider defaultOpen={false}>
               <div className="flex min-h-screen w-full">
                    {/* Admin Sidebar */}
                    <Sidebar collapsible="icon">
                         <SidebarContent>
                              <ProjectDetailsSidebar />
                         </SidebarContent>
                    </Sidebar>

                    {/* Main Content - Added proper width constraints */}
                    <div className="flex flex-1 flex-col min-w-0">
                         <header className="flex h-16 items-center bg-[#F3F1EB] px-6 border-b shrink-0 sticky top-0 z-30">
                              <SidebarTrigger className="mr-4" />
                              <Separator
                                   orientation="vertical"
                                   className="mr-4 h-6"
                              />
                         </header>

                         <main className="flex-1 overflow-auto bg-[#F3F1EB] min-w-0 p-6">
                              <div className="w-full h-full">
                                   <Outlet />
                              </div>
                         </main>
                    </div>
               </div>
          </SidebarProvider>
     )
}

export default ProjectDetailsLayout
