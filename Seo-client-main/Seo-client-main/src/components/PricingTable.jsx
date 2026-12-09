// Merged PricingTable component with full desktop and mobile responsiveness
import React from 'react'
import { usePrice } from '@/context/PriceContext'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Info } from 'lucide-react'
import { FiMinus } from 'react-icons/fi'
import { IoMdAdd } from 'react-icons/io'
import toast from 'react-hot-toast'
import ConfettiExplosion from 'react-confetti-explosion'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useMediaQuery } from 'react-responsive'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'

//changes done

// Skeleton components for loading states
const SkeletonBox = ({ width = 'w-24', height = 'h-4', className = '' }) => (
     <div className={`${width} ${height} ${className} bg-gray-200 animate-pulse rounded`}></div>
)

const ActivityItemSkeleton = () => (
     <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
          <div className="flex items-center gap-2 flex-1 min-w-0">
               <SkeletonBox
                    width="w-32"
                    height="h-4"
               />
               <SkeletonBox
                    width="w-16"
                    height="h-3"
               />
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
               <div className="flex items-center space-x-1">
                    <SkeletonBox
                         width="w-7"
                         height="h-7"
                         className="rounded-full"
                    />
                    <SkeletonBox
                         width="w-8"
                         height="h-4"
                    />
                    <SkeletonBox
                         width="w-7"
                         height="h-7"
                         className="rounded-full"
                    />
               </div>
               <SkeletonBox
                    width="w-12"
                    height="h-4"
               />
          </div>
     </div>
)

const GroupSkeleton = ({ containerClass }) => {
     return (
          <div className="border rounded-md flex-1 min-w-fit max-w-fit">
               <div className="p-3 border-b bg-gray-50">
                    <SkeletonBox
                         width="w-28"
                         height="h-4"
                    />
               </div>
               <div className="grid grid-cols-[1fr,80px,70px] sm:grid-cols-[1fr,120px,80px] gap-4 sm:gap-3 mt-1 text-xs sm:text-sm border-b pb-1 px-3">
                    <SkeletonBox
                         width="w-16"
                         height="h-3"
                    />
                    <SkeletonBox
                         width="w-16"
                         height="h-3"
                         className="ml-[70px]"
                    />
                    <SkeletonBox
                         width="w-12"
                         height="h-3"
                         className="ml-auto"
                    />
               </div>
               <ScrollArea
                    className={`${containerClass} overflow-hidden`}
                    scrollHideDelay={0}>
                    <div className="p-3 space-y-3">
                         {[...Array(6)].map((_, index) => (
                              <ActivityItemSkeleton key={index} />
                         ))}
                    </div>
               </ScrollArea>
          </div>
     )
}

const PricingTableSkeleton = ({ containerClass }) => (
     <div className="relative w-full">
          <div className="space-y-3">
               <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between sm:space-y-0 space-y-2">
                    <SkeletonBox
                         width="w-32"
                         height="h-6"
                    />
                    <SkeletonBox
                         width="w-24"
                         height="h-8"
                         className="rounded"
                    />
               </div>
               <div className="flex flex-wrap gap-4">
                    <GroupSkeleton containerClass={containerClass} />
                    <GroupSkeleton containerClass={containerClass} />
               </div>
          </div>
     </div>
)

const PreConfiguredTableSkeleton = () => (
     <div className="w-full">
          <div className="p-2 mb-3 rounded-md border-l-4 border-gray-200">
               <SkeletonBox
                    width="w-48"
                    height="h-5"
                    className="mb-2"
               />
               <SkeletonBox
                    width="w-64"
                    height="h-3"
               />
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
               <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                         <tr>
                              <th className="px-3 py-3">
                                   <SkeletonBox
                                        width="w-16"
                                        height="h-3"
                                   />
                              </th>
                              <th className="px-3 py-3">
                                   <SkeletonBox
                                        width="w-24"
                                        height="h-3"
                                   />
                              </th>
                         </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                         <tr className="bg-gray-100">
                              <td
                                   colSpan="2"
                                   className="px-3 py-2">
                                   <SkeletonBox
                                        width="w-32"
                                        height="h-4"
                                   />
                              </td>
                         </tr>
                         {[...Array(4)].map((_, index) => (
                              <tr
                                   key={index}
                                   className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                                   <td className="px-3 py-3">
                                        <SkeletonBox
                                             width="w-40"
                                             height="h-4"
                                        />
                                   </td>
                                   <td className="px-2 py-3 text-center">
                                        <SkeletonBox
                                             width="w-8"
                                             height="h-6"
                                             className="rounded-full mx-auto"
                                        />
                                   </td>
                              </tr>
                         ))}
                    </tbody>
               </table>
          </div>
     </div>
)

const SubscriptionTableSkeleton = () => (
     <div className="w-full">
          <div className="p-4 mb-6 rounded-lg border border-gray-200">
               <SkeletonBox
                    width="w-64"
                    height="h-6"
                    className="mb-2 mx-auto"
               />
               <SkeletonBox
                    width="w-80"
                    height="h-4"
                    className="mx-auto"
               />
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
               <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                         <tr>
                              <th className="px-3 py-3">
                                   <SkeletonBox
                                        width="w-16"
                                        height="h-3"
                                   />
                              </th>
                              <th className="px-3 py-3">
                                   <SkeletonBox
                                        width="w-16"
                                        height="h-3"
                                   />
                              </th>
                              <th className="px-3 py-3">
                                   <SkeletonBox
                                        width="w-20"
                                        height="h-3"
                                   />
                              </th>
                         </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                         {[...Array(5)].map((_, index) => (
                              <tr
                                   key={index}
                                   className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                                   <td className="px-3 py-3">
                                        <SkeletonBox
                                             width="w-36"
                                             height="h-4"
                                        />
                                   </td>
                                   <td className="px-2 py-3 text-center">
                                        <SkeletonBox
                                             width="w-8"
                                             height="h-6"
                                             className="rounded-full mx-auto"
                                        />
                                   </td>
                                   <td className="px-2 py-3 text-right">
                                        <SkeletonBox
                                             width="w-16"
                                             height="h-4"
                                             className="ml-auto"
                                        />
                                   </td>
                              </tr>
                         ))}
                    </tbody>
               </table>
          </div>
     </div>
)

export function PricingTable({ showTitle = true, showInfoIcon = true, showButtons = true, readOnly = false, heightMode = 'auto' }) {
     const { currentServiceData, activities, updateActivity, currentService, removeActivities, formData } = usePrice()
     const { api } = useAuth()
     const isMobile = useMediaQuery({ maxWidth: 768 })

     // State hooks
     const [isExploding] = useState(false)
     const [preConfiguredServiceData, setPreConfiguredServiceData] = useState(null)
     const [isLoading, setIsLoading] = useState(false)
     const [subscriptionData, setSubscriptionData] = useState(null)
     const [currentTab, setCurrentTab] = useState('')
     const [setIsScrolling] = useState(false)
     const [setShouldShowFooter] = useState(true)
     const contentRef = useRef(null)

     // Derived state
     const isSubscriptionMode = formData?.hasSubscription === true
     const isPreConfigured = formData?.isPreConfigured === true
     const isLoadingCurrentService = !currentServiceData && !isPreConfigured && !isSubscriptionMode
     const isLoadingPreConfigured = isPreConfigured && !preConfiguredServiceData && !isLoading
     const isLoadingSubscription = isSubscriptionMode && !subscriptionData && !isLoading
     const shouldShowSkeleton = isLoadingCurrentService || isLoadingPreConfigured || isLoadingSubscription || isLoading
     const currency = formData?.currency || 'INR'
     const currencySymbol = currency === 'INR' ? '₹' : '$'
     const activityCategory = currentServiceData?.activityCategory || []
     const activityCategoryName = activityCategory[0]?.name || 'Activities'
     // eslint-disable-next-line no-unused-vars
     const [openTooltips, setOpenTooltips] = useState({})
     const [activeTooltip, setActiveTooltip] = useState(null)

     // Add this useEffect for click outside detection
     useEffect(() => {
          if (!isMobile || !activeTooltip) return

          const handleGlobalClick = () => {
               setActiveTooltip(null)
          }

          // Add slight delay to avoid immediate closing
          const timer = setTimeout(() => {
               document.addEventListener('click', handleGlobalClick)
               document.addEventListener('touchstart', handleGlobalClick)
          }, 100)

          return () => {
               clearTimeout(timer)
               document.removeEventListener('click', handleGlobalClick)
               document.removeEventListener('touchstart', handleGlobalClick)
          }
     }, [isMobile, activeTooltip])

     // Add this helper function
     const handleTooltipClick = (serviceId, event) => {
          if (isMobile) {
               event.preventDefault()
               event.stopPropagation()
               setActiveTooltip(activeTooltip === serviceId ? null : serviceId)
          }
     }

     // Helper function to find selected service from array
     const findSelectedPreConfiguredService = useCallback(
          (servicesArray) => {
               if (!Array.isArray(servicesArray) || !formData.preConfiguredService) {
                    return null
               }
               return servicesArray.find((service) => service._id === formData.preConfiguredService)
          },
          [formData.preConfiguredService]
     )

     // Check content height and determine if footer should be sticky or always visible
     useEffect(() => {
          if (!isMobile) return

          const checkContentHeight = () => {
               if (contentRef.current) {
                    const contentHeight = contentRef.current.scrollHeight
                    const windowHeight = window.innerHeight
                    const footerHeight = 120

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

     // Scroll detection for mobile
     useEffect(() => {
          if (!isMobile) return

          let scrollTimer
          const handleScroll = () => {
               if (contentRef.current) {
                    const contentHeight = contentRef.current.scrollHeight
                    const windowHeight = window.innerHeight
                    const footerHeight = 120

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

     // Fetch pre-configured service data if needed
     useEffect(() => {
          const fetchPreConfiguredService = async () => {
               if (isPreConfigured && formData.preConfiguredService) {
                    setIsLoading(true)
                    try {
                         const response = await api.get(`/api/v1/pre-configured-services`, {
                              skipAuthQueue: true
                         })

                         if (response.data.success && response.data.data) {
                              const servicesArray = Array.isArray(response.data.data) ? response.data.data : [response.data.data]
                              const selectedService = findSelectedPreConfiguredService(servicesArray)

                              if (selectedService) {
                                   setPreConfiguredServiceData(selectedService)
                              } else {
                                   toast.error('Selected service not found')
                              }
                         }
                    } catch (error) {
                         toast.error(error.response?.data?.message || 'Failed to load service data')
                    } finally {
                         setIsLoading(false)
                    }
               }
          }

          fetchPreConfiguredService()
     }, [isPreConfigured, formData.preConfiguredService, findSelectedPreConfiguredService, api])

     // Fetch subscription data if in subscription mode
     useEffect(() => {
          const fetchSubscriptionData = async () => {
               if (isSubscriptionMode) {
                    setIsLoading(true)
                    try {
                         const response = await api.get(`/api/v1/subscription-packages`, {
                              skipAuthQueue: true
                         })
                         if (response.data.success) {
                              setSubscriptionData(response.data.data)
                         }
                    } catch (error) {
                         toast.error(error.response?.data?.message || 'Failed to load subscription data')
                    } finally {
                         setIsLoading(false)
                    }
               }
          }

          fetchSubscriptionData()
     }, [isSubscriptionMode, api])

     // Regular pricing table data
     const groupedActivities = React.useMemo(() => {
          return (
               currentServiceData?.activityCategory?.flatMap((category) =>
                    category.subCategory?.map((subCategory) => ({
                         subCategoryName: subCategory.name,
                         services: subCategory.services?.map((service) => ({
                              id: service._id,
                              name: service.name,
                              description: service.description || service.importance,
                              price: service.price || 0,
                              priceInInr: service.priceInInr || 0,
                              maxLimit: service.maxLimit
                         }))
                    }))
               ) || []
          )
     }, [currentServiceData])

     // Sort to put Outreach Activities first, then Content Writing
     const sortedGroupedActivities = React.useMemo(() => {
          return groupedActivities.sort((a, b) => {
               if (a.subCategoryName === 'Outreach Activities') return -1
               if (b.subCategoryName === 'Outreach Activities') return 1
               if (a.subCategoryName === 'Content Writing') return b.subCategoryName === 'Outreach Activities' ? 1 : -1
               return a.subCategoryName.localeCompare(b.subCategoryName)
          })
     }, [groupedActivities])

     // Set default tab on mobile
     useEffect(() => {
          if (isMobile && sortedGroupedActivities.length > 0 && !currentTab) {
               const outreachTab = sortedGroupedActivities.find((group) => group.subCategoryName === 'Outreach Activities')
               if (outreachTab) {
                    setCurrentTab('Outreach Activities')
               } else {
                    setCurrentTab(sortedGroupedActivities[0].subCategoryName)
               }
          }
     }, [isMobile, sortedGroupedActivities, currentTab])

     // Functions
     const handleReset = () => {
          if (readOnly || isSubscriptionMode || isPreConfigured) return
          removeActivities(currentService)
          toast.success('All quantities have been reset to 0')
     }

     const getQuantity = (serviceId) => {
          return (activities[currentService] || {})[serviceId]?.quantity || 0
     }

     const handleQuantityChange = (serviceId, newQuantity, serviceName, price, priceInInr, maxLimit) => {
          if (readOnly) return

          const isLockedActivity = (isSubscriptionMode && activities[currentService]?.[serviceId]?.isLocked) || isPreConfigured

          if (isLockedActivity) {
               toast.error(`This activity is part of a ${isPreConfigured ? 'pre-configured' : 'subscription'} package and cannot be modified`)
               return
          }

          const currentQuantity = getQuantity(serviceId)
          const validQuantity = Math.max(0, newQuantity)

          if (maxLimit !== undefined && maxLimit !== 0 && validQuantity > maxLimit) {
               toast.error(`Maximum limit of ${maxLimit} reached for ${serviceName}`)
               return
          }

          if (validQuantity !== currentQuantity && validQuantity >= 0) {
               const isIncreasing = validQuantity > currentQuantity
               updateActivity(serviceId, validQuantity, currentService, serviceName, price, priceInInr)

               if (isIncreasing) {
                    toast.success(`Added: ${serviceName} (Qty: ${validQuantity})`)
                    {
                         isExploding && <ConfettiExplosion />
                    }
               } else {
                    toast.error(`Removed: ${serviceName} (Qty: ${validQuantity})`)
               }
          }
     }

     // Enhanced height system for better consistency
     const getContainerClass = () => {
          switch (heightMode) {
               case 'full':
                    return 'h-[calc(100vh-12rem)] min-h-[600px] max-h-[800px]'
               case 'services':
                    return 'h-[calc(100vh-200px)] min-h-[500px] max-h-[calc(100vh-150px)]'
               case 'auto':
                    return 'h-auto min-h-[400px] max-h-[70vh]'
               case 'fixed':
                    return 'h-[400px]'
               default:
                    return 'h-auto min-h-[400px] max-h-[70vh]'
          }
     }

     // Mobile Service Cost Section - Optimized padding
     const MobileServiceCostSection = useCallback(() => {
          return (
               <div className="pb-2 sm:pb-4 px-2 space-y-2 sm:space-y-3">
                    <div className="flex flex-auto gap-1.5 sm:gap-2">
                         {currentServiceData?.defaultCategory?.map((category, index) => (
                              <span
                                   key={index}
                                   className="bg-gray-100 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm">
                                   {category.name} {currencySymbol}
                                   {currency === 'INR' ? category.totalPriceInInr || category.totalPrice : category.totalPrice}
                              </span>
                         ))}
                    </div>
               </div>
          )
     }, [currentServiceData, currencySymbol, currency])

     // Mobile Activities Tab Content - Optimized padding
     const MobileTabContent = useCallback(
          ({ group }) => {
               return (
                    <div className="px-2 sm:px-4 py-2 sm:py-3">
                         <div className="grid grid-cols-[1fr,auto] gap-4 py-1.5 sm:py-2 bg-gray-50 text-xs font-medium text-gray-500 mb-2 sm:mb-3 px-2 sm:px-3 rounded">
                              <div>Activity</div>
                              <div className="flex gap-[72px]">
                                   <div>Qty</div>
                                   <div className="text-right">Cost</div>
                              </div>
                         </div>

                         <div className="space-y-2 sm:space-y-3">
                              {group.services?.map((service) => {
                                   const quantity = getQuantity(service.id)
                                   const displayPrice = currency === 'INR' ? service.priceInInr : service.price

                                   return (
                                        <div
                                             key={service.id}
                                             className="bg-white rounded-lg border p-2 sm:p-3">
                                             <div className="flex items-center justify-between">
                                                  <div className="flex items-center space-x-1.5 sm:space-x-2 flex-1">
                                                       <div className="flex-1 min-w-0">
                                                            <span className="text-sm font-medium block">{service.name}</span>
                                                            {service.maxLimit > 0 && (
                                                                 <span className="text-xs text-gray-500">(Max: {service.maxLimit})</span>
                                                            )}
                                                       </div>
                                                       {service.description && showInfoIcon && (
                                                            <div className="relative">
                                                                 <Info
                                                                      className="h-3 w-3 text-gray-400 cursor-help flex-shrink-0"
                                                                      onClick={(event) => handleTooltipClick(service.id, event)}
                                                                 />
                                                                 {isMobile && activeTooltip === service.id && (
                                                                      <div className="absolute z-50 top-full -right-20 mt-1 w-[280px] max-w-[calc(100vw-2rem)]">
                                                                           <div className="bg-white border shadow-xl rounded-lg p-3 text-sm text-gray-700 relative">
                                                                                <button
                                                                                     onClick={() => setActiveTooltip(null)}
                                                                                     className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-sm w-5 h-5 flex items-center justify-center">
                                                                                     ✕
                                                                                </button>
                                                                                <div className="pr-6">{service.description}</div>
                                                                                {/* Triangle pointer */}
                                                                                <div className="absolute -top-2 right-3 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-b-4 border-b-white"></div>
                                                                           </div>
                                                                      </div>
                                                                 )}
                                                                 {!isMobile && (
                                                                      <TooltipProvider delayDuration={0}>
                                                                           <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                     <div className="absolute inset-0" />
                                                                                </TooltipTrigger>
                                                                                <TooltipContent
                                                                                     side="top"
                                                                                     align="center"
                                                                                     className="bg-white text-gray-700 p-2 text-sm max-w-[250px] border shadow-md">
                                                                                     {service.description}
                                                                                </TooltipContent>
                                                                           </Tooltip>
                                                                      </TooltipProvider>
                                                                 )}
                                                            </div>
                                                       )}
                                                  </div>
                                                  <div className="flex items-center space-x-0 px-1.5 sm:px-2 flex-shrink-0">
                                                       {showButtons && !readOnly && !isPreConfigured && (
                                                            <button
                                                                 className="w-6 sm:w-7 h-6 sm:h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                                                 onClick={() =>
                                                                      handleQuantityChange(
                                                                           service.id,
                                                                           quantity - 1,
                                                                           service.name,
                                                                           service.price,
                                                                           service.priceInInr,
                                                                           service.maxLimit
                                                                      )
                                                                 }>
                                                                 <FiMinus className="h-3 w-3" />
                                                            </button>
                                                       )}
                                                       <span className="w-4 sm:w-5 text-center font-medium text-sm">{quantity}</span>
                                                       {showButtons && !readOnly && !isPreConfigured && (
                                                            <button
                                                                 className="w-6 sm:w-7 h-6 sm:h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                                                 onClick={() =>
                                                                      handleQuantityChange(
                                                                           service.id,
                                                                           quantity + 1,
                                                                           service.name,
                                                                           service.price,
                                                                           service.priceInInr,
                                                                           service.maxLimit
                                                                      )
                                                                 }>
                                                                 <IoMdAdd className="h-3 w-3" />
                                                            </button>
                                                       )}
                                                       <div className="text-xs font-medium text-right min-w-[40px] sm:min-w-[45px]">
                                                            {currencySymbol}
                                                            {displayPrice}
                                                       </div>
                                                  </div>
                                             </div>
                                        </div>
                                   )
                              })}
                         </div>
                    </div>
               )
          },
          [getQuantity, currency, showInfoIcon, showButtons, readOnly, isPreConfigured, handleQuantityChange, currencySymbol]
     )

     // Show skeleton for different loading states
     if (shouldShowSkeleton) {
          if (isPreConfigured || isLoadingPreConfigured) {
               return <PreConfiguredTableSkeleton />
          }
          if (isSubscriptionMode || isLoadingSubscription) {
               return <SubscriptionTableSkeleton />
          }
          return <PricingTableSkeleton containerClass={getContainerClass()} />
     }

     // Special Pre-Configured Mode View
     if (isPreConfigured) {
          if (!preConfiguredServiceData) {
               return (
                    <div className="w-full text-center py-8">
                         <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                              <p className="text-red-800">Failed to load pre-configured service data</p>
                              <p className="text-red-600 text-sm mt-1">Please try refreshing the page</p>
                         </div>
                    </div>
               )
          }

          // Create formatted activities from the pre-configured service data
          const preConfiguredItems = []

          if (preConfiguredServiceData.services?.activityCategories) {
               preConfiguredServiceData.services.activityCategories.forEach((category) => {
                    category.subCategories?.forEach((subCategory) => {
                         subCategory.selectedItems?.forEach((item) => {
                              preConfiguredItems.push({
                                   id: item.item._id,
                                   name: item.item.name,
                                   price: item.item.price,
                                   priceInInr: item.item.priceInInr,
                                   quantity: item.quantity,
                                   category: category.category?.name || 'Unknown Category',
                                   subCategory: subCategory.subCategory?.name || 'Unknown Subcategory',
                                   description: item.item.description
                              })
                         })
                    })
               })
          }

          const groupedPreConfiguredItems = preConfiguredItems.reduce((acc, item) => {
               if (!acc[item.subCategory]) {
                    acc[item.subCategory] = []
               }
               acc[item.subCategory].push(item)
               return acc
          }, {})

          const serviceName = preConfiguredServiceData.name || 'Pre-Configured Service'

          return (
               <div className="w-full">
                    <div className="bg-gradient-to-r from-orange-100 to-orange-50 p-2 mb-3 rounded-md border-l-4 border-orange-400">
                         <h3 className="text-lg font-semibold text-orange-800">{serviceName}</h3>
                         <p className="text-xs text-orange-600">
                              {preConfiguredServiceData.description || 'Pre-configured service package with selected activities'}
                         </p>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                         <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                                        <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                             Quantity / Month
                                        </th>
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {Object.keys(groupedPreConfiguredItems).length === 0 ? (
                                        <tr>
                                             <td
                                                  colSpan="2"
                                                  className="px-3 py-8 text-center text-gray-500">
                                                  No activities configured for this service
                                             </td>
                                        </tr>
                                   ) : (
                                        Object.entries(groupedPreConfiguredItems).map(([subCategory, items], groupIndex) => (
                                             <React.Fragment key={`subcat-${groupIndex}`}>
                                                  <tr className="bg-gray-100">
                                                       <td
                                                            colSpan="2"
                                                            className="px-3 py-2 font-medium text-gray-700">
                                                            {subCategory}
                                                       </td>
                                                  </tr>
                                                  {items.map((item, index) => (
                                                       <tr
                                                            key={`item-${item.id}-${index}`}
                                                            className={index % 2 === 0 ? 'bg-gradient-to-r from-purple-50 to-white' : 'bg-white'}>
                                                            <td className="px-3 py-3 whitespace-nowrap text-xs sm:text-sm">
                                                                 <div className="flex items-center">
                                                                      <div className="ml-0 sm:ml-2">
                                                                           <div className="font-medium text-gray-900">
                                                                                {item.name}
                                                                                {showInfoIcon && item.description && (
                                                                                     <div className="relative inline-block">
                                                                                          <Info
                                                                                               className="inline-block h-3 w-3 sm:h-4 sm:w-4 text-gray-400 cursor-help ml-1"
                                                                                               onClick={(event) => handleTooltipClick(item.id, event)}
                                                                                          />
                                                                                          {isMobile && activeTooltip === item.id && (
                                                                                               <div className="absolute z-50 top-full right-0 mt-1 w-[280px] max-w-[calc(100vw-2rem)]">
                                                                                                    <div className="bg-white border shadow-xl rounded-lg p-3 text-sm text-gray-700 relative">
                                                                                                         <button
                                                                                                              onClick={() => setActiveTooltip(null)}
                                                                                                              className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-sm w-5 h-5 flex items-center justify-center">
                                                                                                              ✕
                                                                                                         </button>
                                                                                                         <div className="pr-6">
                                                                                                              {item.description}
                                                                                                         </div>
                                                                                                         {/* Triangle pointer */}
                                                                                                         <div className="absolute -top-2 right-3 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-b-4 border-b-white"></div>
                                                                                                    </div>
                                                                                               </div>
                                                                                          )}
                                                                                          {!isMobile && (
                                                                                               <TooltipProvider delayDuration={0}>
                                                                                                    <Tooltip>
                                                                                                         <TooltipTrigger asChild>
                                                                                                              <div className="absolute inset-0" />
                                                                                                         </TooltipTrigger>
                                                                                                         <TooltipContent
                                                                                                              side="top"
                                                                                                              align="center"
                                                                                                              className="bg-white text-gray-700 p-1 text-xs sm:text-sm max-w-[200px] sm:max-w-[250px] border shadow-md">
                                                                                                              {item.description}
                                                                                                         </TooltipContent>
                                                                                                    </Tooltip>
                                                                                               </TooltipProvider>
                                                                                          )}
                                                                                     </div>
                                                                                )}
                                                                           </div>
                                                                      </div>
                                                                 </div>
                                                            </td>
                                                            <td className="px-2 py-3 whitespace-nowrap text-center">
                                                                 <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                                                                      {item.quantity}
                                                                 </span>
                                                            </td>
                                                       </tr>
                                                  ))}
                                             </React.Fragment>
                                        ))
                                   )}
                              </tbody>
                         </table>
                    </div>
               </div>
          )
     }

     // Special Subscription Mode View
     if (isSubscriptionMode && subscriptionData) {
          const subscriptionActivities = subscriptionData.activities || []
          const monthlyValue = currency === 'INR' ? subscriptionData.totalValueInInr || 0 : subscriptionData.totalValue || 0
          const monthlyPrice = currency === 'INR' ? subscriptionData.priceInInr || 0 : subscriptionData.price || 0
          const monthlySavings = monthlyValue - monthlyPrice

          return (
               <div className="w-full">
                    <div className="bg-gradient-to-r from-orange-100 to-orange-50 p-4 mb-6 rounded-lg">
                         <h2 className="text-xl font-bold mb-2 text-center">Subscription Package Activities</h2>
                         <p className="text-center mb-4 text-gray-600">
                              These {subscriptionActivities.length} premium activities are included in your monthly subscription
                         </p>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                         <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                                        <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                        <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                             Value ({currency})
                                        </th>
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {subscriptionActivities.map((activity, index) => {
                                        const activityPrice = currency === 'INR' ? activity.priceInInr || 0 : activity.price || 0
                                        return (
                                             <tr
                                                  key={index}
                                                  className={index % 2 === 0 ? 'bg-gradient-to-r from-orange-50 to-white' : 'bg-white'}>
                                                  <td className="px-3 py-3 whitespace-nowrap text-xs sm:text-sm">
                                                       <div className="flex items-center">
                                                            <div className="ml-0 sm:ml-2">
                                                                 <div className="font-medium text-gray-900">{activity.name}</div>
                                                            </div>
                                                       </div>
                                                  </td>
                                                  <td className="px-2 py-3 whitespace-nowrap text-center">
                                                       <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                            {activity.quantity || 1}
                                                       </span>
                                                  </td>
                                                  <td className="px-2 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                                                       {currencySymbol}
                                                       {activityPrice}
                                                  </td>
                                             </tr>
                                        )
                                   })}
                                   {subscriptionData.showTotals && (
                                        <>
                                             <tr className="bg-orange-100">
                                                  <td
                                                       colSpan="2"
                                                       className="px-3 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-bold">
                                                       Monthly Subscription Value:
                                                  </td>
                                                  <td className="px-3 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-bold">
                                                       {currencySymbol}
                                                       {monthlyValue}
                                                  </td>
                                             </tr>
                                             <tr className="bg-green-100">
                                                  <td
                                                       colSpan="2"
                                                       className="px-3 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-bold">
                                                       Your Monthly Subscription Price:
                                                  </td>
                                                  <td className="px-3 py-3 whitespace-nowrap text-right text-xs sm:text-sm font-bold text-green-700">
                                                       {currencySymbol}
                                                       {monthlyPrice}
                                                  </td>
                                             </tr>
                                             {monthlySavings > 0 && (
                                                  <tr className="bg-blue-50">
                                                       <td
                                                            colSpan="3"
                                                            className="px-3 py-2 text-center text-xs sm:text-sm text-blue-700">
                                                            You save {currencySymbol}
                                                            {monthlySavings} per month with this subscription!
                                                       </td>
                                                  </tr>
                                             )}
                                        </>
                                   )}
                              </tbody>
                         </table>
                    </div>
               </div>
          )
     }

     // Mobile Layout with Tabs - Optimized padding
     if (isMobile) {
          return (
               <>
                    <div
                         ref={contentRef}
                         className="w-full pb-16 sm:pb-20 min-h-screen">
                         <MobileServiceCostSection />

                         {/* Mobile Tabs - Optimized spacing */}
                         <div className="bg-white mx-2 sm:mx-4 rounded-lg border overflow-hidden mb-4 sm:mb-6">
                              <Tabs
                                   value={currentTab}
                                   onValueChange={setCurrentTab}
                                   className="w-full">
                                   {/* Tab Headers - Reduced padding */}
                                   <TabsList className="grid w-full grid-cols-2 h-auto p-0 bg-transparent">
                                        {sortedGroupedActivities.map((group) => (
                                             <TabsTrigger
                                                  key={group.subCategoryName}
                                                  value={group.subCategoryName}
                                                  className="py-3 sm:py-4 px-1.5 sm:px-2 text-xs sm:text-sm font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-orange-700 data-[state=active]:text-white data-[state=inactive]:bg-gray-100 data-[state=inactive]:text-gray-600 rounded-none border-r last:border-r-0">
                                                  {group.subCategoryName}
                                             </TabsTrigger>
                                        ))}
                                   </TabsList>

                                   {/* Tab Content */}
                                   {sortedGroupedActivities.map((group) => (
                                        <TabsContent
                                             key={group.subCategoryName}
                                             value={group.subCategoryName}
                                             className="mt-0">
                                             <MobileTabContent group={group} />
                                        </TabsContent>
                                   ))}
                              </Tabs>
                         </div>
                    </div>
               </>
          )
     }

     // Desktop Layout (Original Horizontal Layout)
     return (
          <div className="relative w-full">
               <div className="space-y-3">
                    {showTitle && (
                         <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between sm:space-y-0 space-y-2">
                              <h3 className="font-medium">{activityCategoryName}</h3>
                              {!readOnly && !isPreConfigured && (
                                   <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                             <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="flex items-center gap-2">
                                                  <RotateCcw className="h-4 w-4" />
                                                  Reset All
                                             </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="w-full max-w-xs sm:max-w-md md:max-w-lg">
                                             <AlertDialogHeader>
                                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                       This will reset all your selections and quantities. This action cannot be undone.
                                                  </AlertDialogDescription>
                                             </AlertDialogHeader>
                                             <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
                                                  <AlertDialogCancel className="mb-2 sm:mb-0">Cancel</AlertDialogCancel>
                                                  <AlertDialogAction
                                                       onClick={handleReset}
                                                       className="bg-primary-color hover:bg-red-700">
                                                       Reset
                                                  </AlertDialogAction>
                                             </AlertDialogFooter>
                                        </AlertDialogContent>
                                   </AlertDialog>
                              )}
                         </div>
                    )}

                    {/* Desktop Horizontal Layout */}
                    <div className="flex flex-wrap gap-4">
                         {groupedActivities.map((group) => (
                              <div
                                   key={group.subCategoryName}
                                   className="border rounded-md flex-1 min-w-fit max-w-full">
                                   <h4 className="font-semibold text-white p-3 border-b text-base bg-primary-color opacity-100">
                                        {group.subCategoryName}
                                   </h4>
                                   <div className="grid grid-cols-[1fr,80px,70px] sm:grid-cols-[1fr,120px,80px] gap-[50px] sm:gap-3 mt-1 text-xs sm:text-sm text-gray-500 border-b pb-1 px-3">
                                        <div>Activities</div>
                                        <div className="ml-[70px]">Qty/Month</div>
                                        <div className="ml-8 sm:ml-10 font-bold">Cost</div>
                                   </div>
                                   <ScrollArea
                                        className={`${getContainerClass()} overflow-hidden`}
                                        scrollHideDelay={0}>
                                        <div className="p-3 space-y-3">
                                             {group.services.map((service) => {
                                                  const quantity = getQuantity(service.id)
                                                  const displayPrice = currency === 'INR' ? service.priceInInr : service.price

                                                  return (
                                                       <div
                                                            key={service.id}
                                                            className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100 last:border-b-0">
                                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                                 <span className="text-sm font-medium truncate">{service.name}</span>
                                                                 {service.maxLimit > 0 && (
                                                                      <span className="text-xs text-gray-500 whitespace-nowrap">
                                                                           (Max: {service.maxLimit})
                                                                      </span>
                                                                 )}
                                                                 {showInfoIcon && service.description && (
                                                                      <div className="relative">
                                                                           <Info
                                                                                className="h-4 w-4 text-gray-400 cursor-help flex-shrink-0"
                                                                                onClick={(event) => handleTooltipClick(service.id, event)}
                                                                           />
                                                                           {isMobile && activeTooltip === service.id && (
                                                                                <div className="absolute z-50 top-full right-0 mt-1 w-[300px] max-w-[calc(100vw-2rem)]">
                                                                                     <div className="bg-white border shadow-xl rounded-lg p-3 text-sm text-gray-700 relative">
                                                                                          <button
                                                                                               onClick={() => setActiveTooltip(null)}
                                                                                               className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-sm w-5 h-5 flex items-center justify-center">
                                                                                               ✕
                                                                                          </button>
                                                                                          <div className="pr-6">
                                                                                               {service.description}
                                                                                               {service.maxLimit > 0 && (
                                                                                                    <div className="mt-1 text-xs text-gray-600">
                                                                                                         Maximum: {service.maxLimit}
                                                                                                    </div>
                                                                                               )}
                                                                                          </div>
                                                                                          {/* Triangle pointer */}
                                                                                          <div className="absolute -top-2 right-3 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-b-4 border-b-white"></div>
                                                                                     </div>
                                                                                </div>
                                                                           )}
                                                                           {!isMobile && (
                                                                                <TooltipProvider delayDuration={0}>
                                                                                     <Tooltip>
                                                                                          <TooltipTrigger asChild>
                                                                                               <div className="absolute inset-0" />
                                                                                          </TooltipTrigger>
                                                                                          <TooltipContent
                                                                                               side="top"
                                                                                               align="center"
                                                                                               className="bg-white text-gray-700 p-2 text-sm max-w-[250px] border shadow-md">
                                                                                               {service.description}
                                                                                               {service.maxLimit > 0 && (
                                                                                                    <div className="mt-1">
                                                                                                         Maximum: {service.maxLimit}
                                                                                                    </div>
                                                                                               )}
                                                                                          </TooltipContent>
                                                                                     </Tooltip>
                                                                                </TooltipProvider>
                                                                           )}
                                                                      </div>
                                                                 )}
                                                            </div>

                                                            <div className="flex items-center gap-3 flex-shrink-0">
                                                                 <div className="flex items-center space-x-1">
                                                                      {showButtons && !readOnly && !isPreConfigured && (
                                                                           <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                className="h-7 w-7 rounded-full p-0"
                                                                                onClick={() =>
                                                                                     handleQuantityChange(
                                                                                          service.id,
                                                                                          quantity - 1,
                                                                                          service.name,
                                                                                          service.price,
                                                                                          service.priceInInr,
                                                                                          service.maxLimit
                                                                                     )
                                                                                }>
                                                                                <FiMinus className="h-3 w-3" />
                                                                           </Button>
                                                                      )}
                                                                      <span className="w-8 text-center font-medium text-sm">{quantity}</span>
                                                                      {showButtons && !readOnly && !isPreConfigured && (
                                                                           <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                className="h-7 w-7 rounded-full p-0"
                                                                                onClick={() =>
                                                                                     handleQuantityChange(
                                                                                          service.id,
                                                                                          quantity + 1,
                                                                                          service.name,
                                                                                          service.price,
                                                                                          service.priceInInr,
                                                                                          service.maxLimit
                                                                                     )
                                                                                }>
                                                                                <IoMdAdd className="h-3 w-3" />
                                                                           </Button>
                                                                      )}
                                                                 </div>
                                                                 <div className="text-sm font-medium min-w-[50px] text-center">
                                                                      {currencySymbol}
                                                                      {displayPrice}
                                                                 </div>
                                                            </div>
                                                       </div>
                                                  )
                                             })}
                                        </div>
                                   </ScrollArea>
                              </div>
                         ))}
                    </div>
               </div>
          </div>
     )
}
