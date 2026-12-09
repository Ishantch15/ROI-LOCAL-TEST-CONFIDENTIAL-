import { Card } from '@/components/ui/card'
import { Table, TableHead, TableHeader, TableRow, TableBody, TableCell } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'

const backgroundColors = ['bg-[#A0FFFF]', 'bg-blue-300', 'bg-[#F7CAC9]']

const Services = ({ serviceData }) => {
     const isPreConfigured = serviceData?.isPreConfigured || false

     return (
          <div className="w-full mx-auto px-3 sm:px-4 md:px-6 lg:px-12 pb-2 sm:pb-3 md:pb-4 space-y-3 sm:space-y-4">
               {serviceData.selectedServices &&
                    serviceData.selectedServices.map((service, index) => {
                         const bgColor = backgroundColors[index % backgroundColors.length]
                         const defaultCategories = service?.defaultCategory || []
                         const activityCategories = service?.activityCategories || []

                         return (
                              <Card
                                   id={`${service.service.name}${index}`}
                                   key={service.service._id}
                                   className={`w-full mx-auto p-3 sm:p-4 md:p-5 lg:p-6 ${bgColor} shadow-lg hover:shadow-xl transition-shadow duration-300`}>
                                   {/* Responsive header section */}
                                   <div className="grid grid-cols-12 gap-4 sm:gap-6 md:gap-8 mb-4 sm:mb-6 md:mb-8">
                                        <div className="col-span-12 lg:col-span-3">
                                             <h2 className="text-xl sm:text-2xl font-bold mb-2">{service?.service?.name}</h2>
                                        </div>
                                        <div className="col-span-12 lg:col-span-9">
                                             <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4 leading-tight">
                                                  Delivering high-quality experience to drive Product Growth
                                             </h2>
                                             <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                                                  ROI Spectrum boosts rankings by delivering custom, competitor-driven SEO strategies that focus
                                                  solely on measurable business growth. It enhances visibility through transparent, real-time
                                                  analytics and consistent optimization grounded in what actually moves search performance. By
                                                  prioritizing quality, relevance, and proven ROI, it lifts businesses above competitors relying on
                                                  generic, low-value SEO approaches.
                                             </p>
                                        </div>
                                   </div>

                                   <Tabs
                                        defaultValue={defaultCategories[1]?._id}
                                        className="w-full">
                                        {/* Mobile and tablet view - enhanced responsiveness */}
                                        <div className="lg:hidden w-full pt-4 sm:pt-6 md:pt-8 lg:pt-12 pb-4 sm:pb-6 md:pb-8">
                                             <TabsList className="flex flex-col w-full bg-transparent pb-4 sm:pb-6 md:pb-8 m-0 space-y-2">
                                                  {defaultCategories.map((category) => (
                                                       <TabsTrigger
                                                            key={category._id}
                                                            value={category._id}
                                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#F8F9FA] data-primary-color rounded text-sm sm:text-base text-gray-600 data-[state=active]:text-gray-900 data-[state=active]:bg-white shadow-sm">
                                                            {category.name}
                                                       </TabsTrigger>
                                                  ))}
                                                  {activityCategories.map((activityCategory) => (
                                                       <TabsTrigger
                                                            key={activityCategory.category._id}
                                                            value={activityCategory.category._id}
                                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#F8F9FA] data-[state=active]:bg-primary-color rounded text-sm sm:text-base text-gray-600 data-[state=active]:text-gray-900 data-[state=active]:bg-white shadow-sm">
                                                            {activityCategory.category.name}
                                                       </TabsTrigger>
                                                  ))}
                                             </TabsList>
                                        </div>

                                        {/* Desktop view - responsive grid */}
                                        <TabsList className="hidden lg:grid lg:grid-cols-3 xl:grid-cols-4 w-full h-auto bg-transparent p-0 m-0">
                                             {defaultCategories.map((category) => (
                                                  <TabsTrigger
                                                       key={category._id}
                                                       value={category._id}
                                                       className="w-full px-4 lg:px-6 py-2 bg-[#F8F9FA] data-primary-color rounded-none text-sm lg:text-base text-gray-600 data-[state=active]:text-gray-900">
                                                       {category.name}
                                                  </TabsTrigger>
                                             ))}
                                             {activityCategories.map((activityCategory) => (
                                                  <TabsTrigger
                                                       key={activityCategory.category._id}
                                                       value={activityCategory.category._id}
                                                       className="w-full px-4 lg:px-6 py-2 bg-[#F8F9FA] data-[state=active]:bg-primary-color rounded-none text-sm lg:text-base text-gray-600 data-[state=active]:text-gray-900">
                                                       {activityCategory.category.name}
                                                  </TabsTrigger>
                                             ))}
                                        </TabsList>

                                        {/* Responsive content sections */}
                                        {defaultCategories.map((category) => (
                                             <TabsContent
                                                  key={category._id}
                                                  value={category._id}
                                                  className="bg-white rounded-b-lg p-0 px-2 sm:px-3 md:px-4">
                                                  <Accordion
                                                       type="single"
                                                       collapsible
                                                       className="px-1"
                                                       defaultValue={category.subCategory[0]?._id} // 👈 This line opens first accordion
                                                  >
                                                       {category.subCategory.map((subCategory) => (
                                                            <AccordionItem
                                                                 key={subCategory._id}
                                                                 value={subCategory._id}>
                                                                 <AccordionTrigger className="py-2 text-sm sm:text-base font-medium">
                                                                      {subCategory.name}
                                                                 </AccordionTrigger>
                                                                 <AccordionContent>
                                                                      <div className="space-y-2">
                                                                           {subCategory.services.map((service) => (
                                                                                <div
                                                                                     key={service._id}
                                                                                     className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                                                                                     <span className="text-sm sm:text-base text-gray-800 flex-1 pr-2">
                                                                                          {service.name}
                                                                                     </span>
                                                                                     <span className="text-xs sm:text-sm px-2 py-1 rounded bg-blue-100 text-blue-800 whitespace-nowrap">
                                                                                          {service.importance}
                                                                                     </span>
                                                                                </div>
                                                                           ))}
                                                                      </div>
                                                                 </AccordionContent>
                                                            </AccordionItem>
                                                       ))}
                                                  </Accordion>

                                                  {!isPreConfigured && (
                                                       <div className="flex justify-between items-center p-3 sm:p-4 border-t bg-gray-50">
                                                            <div>
                                                                 <p className="font-medium text-sm sm:text-base">Total Price</p>
                                                            </div>
                                                            <p className="text-lg sm:text-xl font-bold text-orange-600">
                                                                 ${category.totalPrice || 0}
                                                            </p>
                                                       </div>
                                                  )}
                                             </TabsContent>
                                        ))}

                                        {activityCategories.map((activityCategory) => {
                                             // Calculate total price only if not preConfigured
                                             const totalPrice = isPreConfigured
                                                  ? null
                                                  : activityCategory.subCategories.reduce(
                                                         (sum, subCategory) =>
                                                              sum +
                                                              subCategory.selectedItems.reduce(
                                                                   (subSum, item) => subSum + item.item.price * item.quantity,
                                                                   0
                                                              ),
                                                         0
                                                    )

                                             return (
                                                  <TabsContent
                                                       key={activityCategory.category._id}
                                                       value={activityCategory.category._id}
                                                       className="bg-white rounded-b-lg p-0">
                                                       {/* Responsive table container */}
                                                       <div className="overflow-x-auto">
                                                            <Table>
                                                                 <TableHeader>
                                                                      <TableRow className="bg-gray-100">
                                                                           <TableHead className="w-1/2 text-sm sm:text-base font-semibold">
                                                                                Activities
                                                                           </TableHead>
                                                                           <TableHead
                                                                                className={`text-sm sm:text-base font-semibold ${isPreConfigured ? 'text-right' : ''}`}>
                                                                                Quantity
                                                                           </TableHead>
                                                                           {!isPreConfigured && (
                                                                                <TableHead className="text-right text-sm sm:text-base font-semibold">
                                                                                     Price (USD)
                                                                                </TableHead>
                                                                           )}
                                                                      </TableRow>
                                                                 </TableHeader>
                                                                 <TableBody>
                                                                      {activityCategory.subCategories.map((subCategory) =>
                                                                           subCategory.selectedItems.map((item) => (
                                                                                <TableRow
                                                                                     key={item.item._id}
                                                                                     className="hover:bg-gray-50">
                                                                                     <TableCell className="text-sm sm:text-base py-2 sm:py-3">
                                                                                          {item.item.name}
                                                                                     </TableCell>
                                                                                     <TableCell
                                                                                          className={`text-sm sm:text-base py-2 sm:py-3 ${isPreConfigured ? 'text-right' : ''}`}>
                                                                                          {item.quantity}
                                                                                     </TableCell>
                                                                                     {!isPreConfigured && (
                                                                                          <TableCell className="text-right text-sm sm:text-base py-2 sm:py-3 font-medium">
                                                                                               ${item.item.price * item.quantity}
                                                                                          </TableCell>
                                                                                     )}
                                                                                </TableRow>
                                                                           ))
                                                                      )}
                                                                 </TableBody>
                                                            </Table>
                                                       </div>

                                                       {/* Responsive price display */}
                                                       {!isPreConfigured ? (
                                                            <div className="flex justify-between items-center p-3 sm:p-4 border-t bg-gray-50">
                                                                 <div>
                                                                      <p className="font-medium text-sm sm:text-base">Total Price</p>
                                                                 </div>
                                                                 <p className="text-lg sm:text-xl font-bold text-orange-600">${totalPrice}</p>
                                                            </div>
                                                       ) : null}
                                                  </TabsContent>
                                             )
                                        })}
                                   </Tabs>
                              </Card>
                         )
                    })}
          </div>
     )
}

export default Services
