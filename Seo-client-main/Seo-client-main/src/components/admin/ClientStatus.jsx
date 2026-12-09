'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import toast from 'react-hot-toast'
import { Users, Command, BarChart, Shield, Layers, Zap, FolderOpen, UserCog } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import React from 'react'

const ClientStatus = () => {
     const { user, api } = useAuth()
     const [projectData, setProjectData] = useState({
          totalProjects: 0,
          managerProjects: 0,
          teamLeadProjects: 0,
          managersProjects: [],
          teamLeadsProjects: [],
          executivesProjects: []
     })
     const [loading, setLoading] = useState(false)
     const [showAllTeamLeads, setShowAllTeamLeads] = useState(false)
     const [showAllManagers, setShowAllManagers] = useState(false)
     const [showAllExecutives, setShowAllExecutives] = useState(false)

     // Fetch data for all roles using a single API endpoint
     useEffect(() => {
          const fetchProjectData = async () => {
               if (user?.role) {
                    setLoading(true)
                    try {
                         // Using the same API endpoint for all roles
                         const response = await api.get('/api/v1/admin/projects/count')
                         if (response.data && response.data.data) {
                              // Process data based on user role
                              const data = response.data.data

                              setProjectData({
                                   totalProjects: data.totalProjects || 0,
                                   managerProjects: data.managerProjects || 0,
                                   teamLeadProjects: data.teamLeadProjects || 0,
                                   managersProjects: data.managersProjects || [],
                                   teamLeadsProjects: data.teamLeadsProjects || [],
                                   executivesProjects: data.executivesProjects || []
                              })
                         }
                    } catch (error) {
                         toast.error(error.response?.data?.message || 'Failed to fetch project count')
                    } finally {
                         setLoading(false)
                    }
               }
          }

          fetchProjectData()
     }, [user?.role, api])

     // Calculate total team lead projects
     const totalTeamLeadProjects = projectData.teamLeadsProjects.reduce((sum, tl) => sum + tl.projectCount, 0)

     // Calculate total manager projects for admin
     const totalManagerProjects = projectData.managersProjects.reduce((sum, manager) => sum + manager.projectCount, 0)

     // Calculate total executive projects for team lead
     const totalExecutiveProjects = projectData.executivesProjects.reduce((sum, exec) => sum + exec.projectCount, 0)

     // Define role-specific status cards
     const statusCardsByRole = {
          // Admin sees overall platform metrics
          admin: [
               {
                    title: 'Total Projects',
                    count: loading ? '...' : projectData.totalProjects,
                    icon: Users,
                    color: 'text-primary-color',
                    bgColor: 'bg-primary-color'
               },
               {
                    title: 'Manager Projects',
                    count: loading ? '...' : totalManagerProjects,
                    icon: Command,
                    color: 'text-green-500',
                    bgColor: 'bg-primary-color',
                    showBreakdown: true
               }
          ],

          // Manager now uses dynamically fetched data
          manager: [
               {
                    title: 'Your Projects',
                    count: loading ? '...' : projectData.managerProjects,
                    icon: FolderOpen,
                    color: 'text-green-500',
                    bgColor: 'bg-primary-color'
               },
               {
                    title: 'Team Lead Projects',
                    count: loading ? '...' : totalTeamLeadProjects,
                    icon: UserCog,
                    color: 'text-orange-500',
                    bgColor: 'bg-primary-color',
                    showBreakdown: true
               }
          ],

          // Team Lead focuses on team tasks and schedules
          'team-lead': [
               {
                    title: 'Your Projects',
                    count: loading ? '...' : projectData.teamLeadProjects,
                    icon: Users,
                    color: 'text-primary-color',
                    bgColor: 'bg-primary-color'
               },
               {
                    title: 'Executive Projects',
                    count: loading ? '...' : totalExecutiveProjects,
                    icon: Layers,
                    color: 'text-yellow-500',
                    bgColor: 'bg-primary-color',
                    showBreakdown: true
               }
          ],

          // Executive focuses on high-level metrics
          executive: [
               {
                    title: 'Operating Efficiency',
                    count: '92%',
                    icon: Shield,
                    color: 'text-primary-color',
                    bgColor: 'bg-primary-color'
               },
               {
                    title: 'Growth (YoY)',
                    count: '28%',
                    icon: BarChart,
                    color: 'text-green-500',
                    bgColor: 'bg-primary-color'
               },
               {
                    title: 'Success Rate',
                    count: '94%',
                    icon: Zap,
                    color: 'text-blue-500',
                    bgColor: 'bg-primary-color'
               }
          ]
     }

     // Get status cards based on user role or use default if role not found
     const statusCards = user?.role && statusCardsByRole[user.role] ? statusCardsByRole[user.role] : statusCardsByRole.default

     return (
          <div className="w-full">
               <Card className="mb-6">
                    <CardHeader>
                         <CardTitle>
                              {user?.role === 'admin'
                                   ? 'Client Overview'
                                   : user?.role === 'manager'
                                     ? 'Projects Overview'
                                     : user?.role === 'team-lead'
                                       ? 'Team Status'
                                       : user?.role === 'executive'
                                         ? 'Business Overview'
                                         : 'My Dashboard'}
                         </CardTitle>
                    </CardHeader>
                    <CardContent>
                         <div className="flex flex-wrap gap-4">
                              {/* Display all cards */}
                              {statusCards.map((card, index) => (
                                   <div
                                        key={index}
                                        className={`p-4 ${card.bgColor} rounded-lg w-[370px] h-36 text-white flex flex-col justify-between`}>
                                        {React.createElement(card.icon, { className: `h-8 w-8 ${card.color} mb-2` })}
                                        <div>
                                             <h3 className="font-semibold text-white">{card.title}</h3>
                                             <p className="text-3xl font-bold text-white mt-1">
                                                  {loading ? <span className="inline-block animate-pulse">Loading...</span> : card.count}
                                             </p>
                                        </div>
                                   </div>
                              ))}
                         </div>

                         {/* Manager Projects Breakdown for Admin */}
                         {user?.role === 'admin' && !loading && projectData.managersProjects && projectData.managersProjects.length > 0 && (
                              <div className="mt-6">
                                   <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold">Manager Projects Breakdown</h3>
                                        {projectData.managersProjects.length > 2 && (
                                             <button
                                                  className="text-blue-500 hover:text-blue-700"
                                                  onClick={() => setShowAllManagers(!showAllManagers)}>
                                                  {showAllManagers ? 'Show Less' : 'View All'}
                                             </button>
                                        )}
                                   </div>
                                   <div className="flex flex-wrap gap-4">
                                        {(showAllManagers ? projectData.managersProjects : projectData.managersProjects.slice(0, 2)).map(
                                             (manager, index) => (
                                                  <div
                                                       key={index}
                                                       className="p-4 bg-gray-50 rounded-lg border border-gray-200 w-52 h-24 flex flex-col justify-between">
                                                       <h4 className="font-medium text-gray-800 truncate">{manager.managerName}</h4>
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-gray-600">Projects</span>
                                                            <span className="text-xl font-bold text-green-500">{manager.projectCount}</span>
                                                       </div>
                                                  </div>
                                             )
                                        )}
                                        {!showAllManagers && projectData.managersProjects.length > 2 && (
                                             <div
                                                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 h-24 flex items-center justify-center cursor-pointer hover:bg-gray-100"
                                                  onClick={() => setShowAllManagers(true)}>
                                                  <span className="text-gray-600">+{projectData.managersProjects.length - 2} more</span>
                                             </div>
                                        )}
                                   </div>
                              </div>
                         )}

                         {/* Team Lead Projects Breakdown for Manager */}
                         {user?.role === 'manager' && !loading && projectData.teamLeadsProjects.length > 0 && (
                              <div className="mt-6">
                                   <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold">Team Lead Projects Breakdown</h3>
                                        {projectData.teamLeadsProjects.length > 2 && (
                                             <button
                                                  className="text-blue-500 hover:text-blue-700"
                                                  onClick={() => setShowAllTeamLeads(!showAllTeamLeads)}>
                                                  {showAllTeamLeads ? 'Show Less' : 'View All'}
                                             </button>
                                        )}
                                   </div>
                                   <div className="flex flex-wrap gap-4">
                                        {(showAllTeamLeads ? projectData.teamLeadsProjects : projectData.teamLeadsProjects.slice(0, 2)).map(
                                             (tl, index) => (
                                                  <div
                                                       key={index}
                                                       className="p-4 bg-gray-50 rounded-lg border border-gray-200 w-52 h-24 flex flex-col justify-between">
                                                       <h4 className="font-medium text-gray-800 truncate">{tl.teamLeadName}</h4>
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-gray-600">Projects</span>
                                                            <span className="text-xl font-bold text-orange-500">{tl.projectCount}</span>
                                                       </div>
                                                  </div>
                                             )
                                        )}
                                        {!showAllTeamLeads && projectData.teamLeadsProjects.length > 2 && (
                                             <div
                                                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 h-24 flex items-center justify-center cursor-pointer hover:bg-gray-100"
                                                  onClick={() => setShowAllTeamLeads(true)}>
                                                  <span className="text-gray-600">+{projectData.teamLeadsProjects.length - 2} more</span>
                                             </div>
                                        )}
                                   </div>
                              </div>
                         )}

                         {/* Executive Projects Breakdown for Team Lead */}
                         {user?.role === 'team-lead' && !loading && projectData.executivesProjects && projectData.executivesProjects.length > 0 && (
                              <div className="mt-6">
                                   <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold">Executive Projects Breakdown</h3>
                                        {projectData.executivesProjects.length > 2 && (
                                             <button
                                                  className="text-blue-500 hover:text-blue-700"
                                                  onClick={() => setShowAllExecutives(!showAllExecutives)}>
                                                  {showAllExecutives ? 'Show Less' : 'View All'}
                                             </button>
                                        )}
                                   </div>
                                   <div className="flex flex-wrap gap-4">
                                        {(showAllExecutives ? projectData.executivesProjects : projectData.executivesProjects.slice(0, 2)).map(
                                             (exec, index) => (
                                                  <div
                                                       key={index}
                                                       className="p-4 bg-gray-50 rounded-lg border border-gray-200 w-52 h-24 flex flex-col justify-between">
                                                       <h4 className="font-medium text-gray-800 truncate">{exec.executiveName}</h4>
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-gray-600">Projects</span>
                                                            <span className="text-xl font-bold text-yellow-500">{exec.projectCount}</span>
                                                       </div>
                                                  </div>
                                             )
                                        )}
                                        {!showAllExecutives && projectData.executivesProjects.length > 2 && (
                                             <div
                                                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 h-24 flex items-center justify-center cursor-pointer hover:bg-gray-100"
                                                  onClick={() => setShowAllExecutives(true)}>
                                                  <span className="text-gray-600">+{projectData.executivesProjects.length - 2} more</span>
                                             </div>
                                        )}
                                   </div>
                              </div>
                         )}
                    </CardContent>
               </Card>
          </div>
     )
}

export default ClientStatus
