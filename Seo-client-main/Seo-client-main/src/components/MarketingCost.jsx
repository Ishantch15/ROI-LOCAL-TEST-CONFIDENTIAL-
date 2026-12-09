import { usePrice } from '@/context/PriceContext'
import { Button } from '@/components/ui/button'
// import { Trash2 } from 'lucide-react'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from './ui/scroll-area'
import { useMediaQuery } from 'react-responsive'
import { useState, useEffect, useRef } from 'react'
import NoItems from '@/assets/NoItems.svg'
import { useNavigate, useLocation } from 'react-router-dom'

// import { DotLottieReact } from '@lottiefiles/dotlottie-react'
// import {
//      AlertDialog,
//      AlertDialogAction,
//      AlertDialogCancel,
//      AlertDialogContent,
//      // AlertDialogDescription,
//      AlertDialogFooter,
//      AlertDialogHeader,
//      AlertDialogTitle,
//      AlertDialogTrigger
// } from '@/components/ui/alert-dialog'

export function MarketingCost() {
     const {
          servicesList,
          services,
          activities,
          calculateServiceCost,
          serviceHasItems,
          currentService,
          setCurrentService,
          handleNext,
          formData,
          currentServiceData,
          preConfiguredServicesList
     } = usePrice()

     // Mobile responsiveness
     const navigate = useNavigate()
     const location = useLocation()
     const isMobile = useMediaQuery({ maxWidth: 768 })
     const [isScrolling, setIsScrolling] = useState(false)
     const [shouldShowFooter, setShouldShowFooter] = useState(true)
     const contentRef = useRef(null)
     const { isMenuOpen } = usePrice()

     // Get currency information
     const currency = formData?.currency || 'INR'
     const currencySymbol = currency === 'INR' ? '₹' : '$'

     // Number formatting function for adding commas
     const formatNumber = (number) => {
          return number.toLocaleString('en-IN', {
               minimumFractionDigits: 2,
               maximumFractionDigits: 2
          })
     }

     // Loading states - sync with main content
     const isLoadingServices = !servicesList || servicesList.length === 0
     const isLoadingCurrentService = !currentServiceData && !isLoadingServices
     const isPreConfigured = formData?.isPreConfigured === true
     const isLoadingPreConfigured = isPreConfigured && (!preConfiguredServicesList || preConfiguredServicesList.length === 0)
     const isLoading = isLoadingServices || isLoadingCurrentService || isLoadingPreConfigured

     // Check content height and determine if footer should be sticky or always visible (Mobile only)
     useEffect(() => {
          if (!isMobile) return

          const checkContentHeight = () => {
               if (contentRef.current) {
                    const contentHeight = contentRef.current.scrollHeight
                    const windowHeight = window.innerHeight
                    const footerHeight = 80

                    // If content + footer fits in viewport, show footer always
                    if (contentHeight + footerHeight <= windowHeight) {
                         setShouldShowFooter(true)
                         setIsScrolling(false)
                    }
               }
          }

          checkContentHeight()
          window.addEventListener('resize', checkContentHeight)

          return () => window.removeEventListener('resize', checkContentHeight)
     }, [isMobile, activities, currentService])

     // Scroll detection for mobile - only when content overflows
     useEffect(() => {
          if (!isMobile) return

          let scrollTimer
          const handleScroll = () => {
               if (contentRef.current) {
                    const contentHeight = contentRef.current.scrollHeight
                    const windowHeight = window.innerHeight
                    const footerHeight = 80

                    // Only hide footer during scroll if content overflows
                    if (contentHeight + footerHeight > windowHeight) {
                         setIsScrolling(true)
                         setShouldShowFooter(false)
                         clearTimeout(scrollTimer)
                         scrollTimer = setTimeout(() => {
                              setIsScrolling(false)
                              setShouldShowFooter(true)
                         }, 150)
                    }
               }
          }

          window.addEventListener('scroll', handleScroll, { passive: true })
          return () => {
               window.removeEventListener('scroll', handleScroll)
               clearTimeout(scrollTimer)
          }
     }, [isMobile])

     // Add padding to body when mobile footer is visible to prevent content clipping
     useEffect(() => {
          if (isMobile && !isMenuOpen) {
               document.body.style.paddingBottom = '90px'
          } else {
               document.body.style.paddingBottom = '0px'
          }

          // Cleanup on unmount
          return () => {
               document.body.style.paddingBottom = '0px'
          }
     }, [isMobile, isMenuOpen])

     // Check if ALL selected services have at least one item with quantity > 0
     const allSelectedServicesHaveItems = () => {
          const selectedServices = Object.entries(services)
               .filter(([, serviceData]) => serviceData.selected)
               .map(([serviceId]) => serviceId)

          const allServicesHaveItems = selectedServices.every((serviceId) => {
               const serviceActivities = activities[serviceId] || {}
               return Object.values(serviceActivities).some((activity) => activity.quantity > 0)
          })

          return allServicesHaveItems && selectedServices.length > 0
     }

     // Handle "Next" button click with validation
     const handleNextWithValidation = () => {
          if (!allSelectedServicesHaveItems()) {
               alert('Please select items from all selected services or delete the services with no items.')
          } else {
               // Check if in edit mode
               const urlParams = new URLSearchParams(location.search)
               const projectId = urlParams.get('projectId')

               if (projectId) {
                    navigate(`/pricing-plans?edit=true&projectId=${projectId}`)
               } else {
                    handleNext() // Normal navigation from PriceContext
               }
          }
     }
     const renderServiceContent = (serviceId) => {
          const serviceCost = calculateServiceCost(serviceId)
          // eslint-disable-next-line no-unused-vars
          const hasItems = serviceHasItems(serviceId)
          // eslint-disable-next-line no-unused-vars
          const service = servicesList.find((s) => s._id === serviceId)

          return (
               <div className="space-y-4 h-[70vh] flex flex-col ">
                    <div className="flex-1 ">
                         <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold text-white">Activities</h3>
                         </div>
                         <div className="grid grid-cols-3 text-sm text-white/70 mb-2">
                              <div>Activities</div>
                              <div className="text-center">Qty/Mn</div>
                              <div className="text-right">Cost ({currency}/Mn)</div>
                         </div>
                         <hr className="border-2 border-[#ECECEC] opacity-20" />
                         <div className="mt-2">
                              <ScrollArea className="h-[45vh] w-full rounded-md border p-2">
                                   {(() => {
                                        const itemsForService = activities[serviceId] || {}
                                        const activeItems = Object.entries(itemsForService).filter(([, activity]) => activity.quantity > 0)

                                        if (activeItems.length === 0) {
                                             return (
                                                  <div>
                                                       <div className=" justify-items-center">
                                                            <img
                                                                 style={{ width: '650px', height: '160px', opacity: '80' }}
                                                                 src={NoItems}
                                                                 alt=""
                                                            />
                                                       </div>

                                                       <div className="items-center   ">
                                                            {!allSelectedServicesHaveItems() && (
                                                                 <p className="!text-white text-sm text-center ">
                                                                      Please add at least one item from all selected services.
                                                                 </p>
                                                            )}
                                                       </div>
                                                  </div>
                                             )
                                        }

                                        return activeItems.map(([id, activity]) => {
                                             // Get the price based on currency
                                             const activityPrice = currency === 'INR' ? activity.priceInInr || activity.price : activity.price
                                             const totalActivityCost = activity.quantity * activityPrice

                                             return (
                                                  <div
                                                       key={id}
                                                       className="grid grid-cols-3 items-center text-white space-y-4">
                                                       <div className="text-sm">{activity.name}</div>
                                                       <div className="text-center text-sm">{activity.quantity}</div>
                                                       <div className="text-right text-sm font-normal font-sans">
                                                            {currencySymbol} {formatNumber(totalActivityCost)}
                                                       </div>
                                                  </div>
                                             )
                                        })
                                   })()}
                              </ScrollArea>
                              <hr className="border-2 border-[#ECECEC] opacity-20" />
                         </div>
                    </div>

                    {/* Desktop Total Cost - Only show on desktop, mobile has sticky footer */}
                    <div className={`space-y-4 mt-auto ${isMobile ? 'hidden' : 'block'}`}>
                         <div className="text-right font-bold text-lg text-white">
                              <div className="font-semibold text-white flex justify-between mb-4">
                                   Total Cost
                                   <p>
                                        {currencySymbol} {formatNumber(serviceCost)}
                                   </p>
                              </div>
                         </div>
                    </div>
               </div>
          )
     }

     // Mobile Sticky Footer Skeleton
     const MobileStickyFooterSkeleton = () => {
          return (
               <div
                    className={`fixed bottom-0 left-0 right-0 bg-white shadow-lg transition-transform duration-300 ease-in-out z-50 ${
                         shouldShowFooter && !isScrolling ? 'translate-y-0' : 'translate-y-full'
                    }`}>
                    <div className="px-4 py-2 space-y-2 mb-8">
                         <div className="flex justify-between items-center">
                              <div className="h-5 w-20 bg-gray-200 animate-pulse rounded"></div>
                              <div className="h-6 w-24 bg-gray-200 animate-pulse rounded"></div>
                         </div>
                         <div className="w-full h-11 bg-gray-200 animate-pulse rounded-lg"></div>
                    </div>
               </div>
          )
     }

     // Mobile Sticky Footer - Real content
     const MobileStickyFooter = () => {
          const serviceCost = calculateServiceCost(currentService)

          return (
               <div
                    className={`fixed bottom-0 left-0 right-0 bg-white shadow-lg transition-transform duration-300 ease-in-out z-50 ${
                         shouldShowFooter && !isScrolling ? 'translate-y-0' : 'translate-y-full'
                    }`}>
                    <div className="px-4 py-2 space-y-2 mb-2">
                         <div className="flex justify-between items-center">
                              <span className="text-lg font-semibold text-gray-800">Total Cost</span>
                              <span className="text-xl font-bold text-gray-800">
                                   {currencySymbol} {formatNumber(serviceCost)}
                              </span>
                         </div>
                         <Button
                              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-lg font-medium transition-colors duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                              onClick={handleNextWithValidation}
                              disabled={!allSelectedServicesHaveItems()}>
                              Next
                         </Button>
                         {!allSelectedServicesHaveItems() && (
                              <p className="text-red-600 text-xs text-center">Please add at least one item from all selected services.</p>
                         )}
                    </div>
               </div>
          )
     }

     return (
          <>
               {/* Main component - Hidden on mobile, visible on sm and above (tablets, iPads, desktop) */}
               <div
                    className="min-h-[80vh] space-y-2 hidden sm:block md:hidden lg:block xl:block"
                    ref={contentRef}>
                    <Tabs
                         value={currentService}
                         onValueChange={setCurrentService}
                         className="h-full flex flex-col">
                         <div className="bg-[#334155] p-6 rounded-md shadow-md mt-4 flex-1 flex flex-col">
                              {Object.entries(services)
                                   .filter(([, serviceData]) => serviceData.selected)
                                   .map(([serviceId]) => (
                                        <TabsContent
                                             key={serviceId}
                                             value={serviceId}
                                             className="flex-1">
                                             {renderServiceContent(serviceId)}
                                        </TabsContent>
                                   ))}

                              {/* Desktop Footer - Only show on desktop */}
                              <div className={`space-y-4 mt-auto ${isMobile ? 'hidden' : 'block'}`}>
                                   <Button
                                        className="w-full bg-primary-color hover:bg-[#dc2626]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                        onClick={handleNextWithValidation}
                                        disabled={!allSelectedServicesHaveItems()}>
                                        Next
                                   </Button>
                              </div>
                         </div>
                    </Tabs>
               </div>

               {/* Mobile Sticky Footer - Show skeleton while loading, real footer when loaded */}
               {isMobile && !isMenuOpen && (isLoading ? <MobileStickyFooterSkeleton /> : <MobileStickyFooter />)}
          </>
     )
}
