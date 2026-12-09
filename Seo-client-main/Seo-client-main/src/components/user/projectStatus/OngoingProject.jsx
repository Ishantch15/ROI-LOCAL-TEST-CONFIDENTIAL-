// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Card, CardContent } from '@/components/ui/card'

// const OngoingProject = () => {
//      // const projects = {
//      //      ongoing: [
//      //           {
//      //                couponDiscountAmount: 0,
//      //                planDiscountAmount: 0,
//      //                _id: '676250d88863683c01ed0387',
//      //                websiteUrl: 'myecommerce-store.com',
//      //                status: 'PENDING',
//      //                totalPrice: 184,
//      //                name: 'Seo',
//      //                createdOn: '2025-01-13T05:44:36.000Z',
//      //                nextBilling: '2025-02-13T05:44:36.000Z'
//      //           }
//      //      ],
//      //      pending: [] // Add your pending projects here if any
//      // }

//      const ProjectCard = ({ title, createdOn, website, nextBilling }) => (
//           <div className="w-full max-w-sm">
//                <Card className="border-2 shadow-none">
//                     <CardContent className="p-0">
//                          <div className="bg-primary-color text-white p-4 rounded-t-lg">
//                               <h3 className="text-lg font-medium">{title}</h3>
//                          </div>
//                          <div className="p-4 space-y-3 bg-white rounded-b-lg">
//                               <div className="flex justify-between text-sm">
//                                    <span className="text-gray-500">Created On</span>
//                                    <span>{createdOn.split('T')[0]}</span> {/* Show only the date */}
//                               </div>
//                               <div className="flex justify-between text-sm">
//                                    <span className="text-gray-500">Website</span>
//                                    <span>{website}</span>
//                               </div>
//                               <div className="flex justify-between text-sm">
//                                    <span className="text-gray-500">Next Billing</span>
//                                    <span>{nextBilling.split('T')[0]}</span> {/* Show only the date */}
//                               </div>
//                               <button className="w-full mt-4 px-4 py-2 text-red-600 border border-primary-color rounded-lg hover:bg-red-50 transition-colors">
//                                    View Details
//                               </button>
//                          </div>
//                     </CardContent>
//                </Card>
//           </div>
//      )

//      return (
//           <div className="p-6 max-w-4xl mx-auto">
//                <Tabs
//                     defaultValue="ongoing"
//                     className="w-full">
//                     <div className="flex items-center gap-2 mb-6">
//                          {/* <h2 className="text-xl font-semibold">Projects</h2> */}
//                          <TabsList className="bg-transparent border-0 p-0">
//                               <TabsTrigger
//                                    value="ongoing"
//                                    className="data-[state=active]:bg-primary-color data-[state=active]:text-white px-4 py-1 rounded-md">
//                                    Ongoing
//                               </TabsTrigger>
//                               <TabsTrigger
//                                    value="pending"
//                                    className="data-[state=active]:bg-primary-color data-[state=active]:text-white px-4 py-1 rounded-md">
//                                    Pending
//                               </TabsTrigger>
//                          </TabsList>
//                     </div>

//                     <TabsContent value="ongoing">
//                          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
//                               {projects.ongoing.map((project, index) => (
//                                    <ProjectCard
//                                         key={index}
//                                         title={project.name}
//                                         createdOn={project.createdOn}
//                                         website={project.websiteUrl}
//                                         nextBilling={project.nextBilling}
//                                    />
//                               ))}
//                          </div>
//                     </TabsContent>

//                     <TabsContent value="pending">
//                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                               {projects.pending.map((project, index) => (
//                                    <ProjectCard
//                                         key={index}
//                                         title={project.name}
//                                         createdOn={project.createdOn}
//                                         website={project.websiteUrl}
//                                         nextBilling={project.nextBilling}
//                                    />
//                               ))}
//                          </div>
//                     </TabsContent>
//                </Tabs>
//           </div>
//      )
// }

// export default OngoingProject
