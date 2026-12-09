import { useEffect, useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import ProjectCard from '@/components/user/projectStatus/ProjectCard'
import { useAuth } from '@/context/AuthContext'

const Dashboard = () => {
     const [activeTab, setActiveTab] = useState('ongoing')
     const [projects, setProjects] = useState(null)
     const { api, user } = useAuth()

     useEffect(() => {
          const fetchProjects = async () => {
               try {
                    const response = await api.get('/api/v1/projects')
                    setProjects(response.data.data)
               } catch (error) {
                    alert('An error occurred while fetching projects', error)
               }
          }
          fetchProjects()
     }, [api])

     const getTabStyle = (tabValue) => {
          return activeTab === tabValue ? 'bg-primary-color font-sans hover:bg-red-700 !text-white' : 'text-[#334155] hover:bg-white/10'
     }

     return (
          <>
               {projects && (
                    <div className=" w-full">
                         <div className="flex flex-col bg-white p-5 rounded-2xl min-h-full min-w-full">
                              <h2 className="text-2xl font-bold mb-3 text-gray-800   text-left">
                                   Welcome Back,{' '}
                                   <span className="!font-medium text-gray-500">
                                        {user.fullName
                                             .split(' ')
                                             .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                             .join(' ')}
                                        !
                                   </span>
                              </h2>

                              {/* Mobile only - Your Projects Status below Welcome */}
                              <h2 className="md:hidden text-lg mb-4 text-left font-semibold text-gray-700">Your Projects Status</h2>

                              <Tabs
                                   defaultValue="ongoing"
                                   value={activeTab}
                                   onValueChange={setActiveTab}
                                   className="w-full mt-3">
                                   <div className="hidden md:flex md:items-center md:gap-4 mb-6">
                                        <h2 className="text-lg font-semibold text-gray-700 whitespace-nowrap">Your Projects Status :</h2>
                                        <TabsList className="p-2">
                                             <TabsTrigger
                                                  value="ongoing"
                                                  className={getTabStyle('ongoing')}>
                                                  Ongoing ({projects.ongoingProjects.length})
                                             </TabsTrigger>
                                             <TabsTrigger
                                                  value="pending"
                                                  className={getTabStyle('pending')}>
                                                  Pending ({projects.pendingProjects.length})
                                             </TabsTrigger>
                                             {/* Desktop/Tablet only - Your Projects Status in TabsList */}
                                        </TabsList>
                                   </div>

                                   <TabsContent value="ongoing">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                             {projects.ongoingProjects.map((project) => (
                                                  <ProjectCard
                                                       key={project._id}
                                                       title={project.name}
                                                       createdOn={project.createdAt}
                                                       website={project.websiteUrl}
                                                       nextBilling={project.subscription?.nextBillingDate}
                                                       projectId={project._id}
                                                       redirectPath={`/project-details/${project._id}`}
                                                  />
                                             ))}
                                        </div>
                                   </TabsContent>

                                   <TabsContent value="pending">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                             {projects.pendingProjects.map((project) => (
                                                  <ProjectCard
                                                       key={project._id}
                                                       title={project.name}
                                                       createdOn={project.createdAt}
                                                       website={project.websiteUrl}
                                                       nextBilling={null}
                                                       status="Pending"
                                                       projectId={project._id}
                                                       redirectPath={`/campaign/${project._id}`}
                                                  />
                                             ))}
                                        </div>
                                   </TabsContent>
                              </Tabs>
                         </div>
                    </div>
               )}
          </>
     )
}

export default Dashboard
