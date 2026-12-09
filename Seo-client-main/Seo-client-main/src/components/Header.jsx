'use client'

import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom' // Add this for route detection
import { usePrice } from '../context/PriceContext'
import { useAuth } from '../context/AuthContext' // Add this import
import { useMediaQuery } from 'react-responsive'
import RoiLogo from '@/assets/RoiLogo.png' // Import the logo directly

// Simple SVG Icons
const MenuIcon = ({ size = 24, color = 'black' }) => (
     <svg
          width={size}
          height={size}
          fill={color}
          viewBox="0 0 24 24">
          <path
               d="M3 12h18M3 6h18M3 18h18"
               stroke={color}
               strokeWidth="2"
               strokeLinecap="round"
               strokeLinejoin="round"
               fill="none"
          />
     </svg>
)

const CloseIcon = ({ size = 32, color = '#ffffff' }) => (
     <svg
          width={size}
          height={size}
          fill={color}
          viewBox="0 0 24 24">
          <path
               d="M18 6L6 18M6 6l12 12"
               stroke={color}
               strokeWidth="2"
               strokeLinecap="round"
               strokeLinejoin="round"
               fill="none"
          />
     </svg>
)

// User Icon SVG
const UserIcon = ({ size = 20, color = '#ffffff' }) => (
     <svg
          width={size}
          height={size}
          fill={color}
          viewBox="0 0 24 24">
          <path
               d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
               stroke={color}
               strokeWidth="2"
               strokeLinecap="round"
               strokeLinejoin="round"
               fill="none"
          />
          <circle
               cx="12"
               cy="7"
               r="4"
               stroke={color}
               strokeWidth="2"
               strokeLinecap="round"
               strokeLinejoin="round"
               fill="none"
          />
     </svg>
)

// No Items SVG placeholder (inline)
const NoItemsIcon = () => (
     <svg
          width="200"
          height="120"
          viewBox="0 0 200 120"
          fill="none">
          <rect
               x="20"
               y="20"
               width="160"
               height="80"
               rx="8"
               fill="#f3f4f6"
               stroke="#d1d5db"
               strokeWidth="2"
          />
          <circle
               cx="100"
               cy="60"
               r="15"
               fill="#e5e7eb"
          />
          <path
               d="M92 52h16M92 60h16M92 68h16"
               stroke="#9ca3af"
               strokeWidth="2"
               strokeLinecap="round"
          />
     </svg>
)

// Skeleton components for loading states
const SkeletonBox = ({ width = 'w-24', height = 'h-6', className = '' }) => (
     <div className={`${width} ${height} ${className} bg-white/20 animate-pulse rounded-md backdrop-blur-sm`}></div>
)

const HeaderSkeleton = ({ isMobile = false }) => (
     <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
               <SkeletonBox
                    width="w-32"
                    height="h-5"
               />
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
               {isMobile ? (
                    <div className="flex flex-col items-end gap-1">
                         <div className="flex items-center gap-2 text-xs mb-1">
                              <SkeletonBox
                                   width="w-24"
                                   height="h-6"
                              />
                              <SkeletonBox
                                   width="w-24"
                                   height="h-6"
                              />
                         </div>
                         <SkeletonBox
                              width="w-20"
                              height="h-6"
                         />
                    </div>
               ) : (
                    <>
                         <div className="flex items-center gap-3 text-sm">
                              <SkeletonBox
                                   width="w-32"
                                   height="h-8"
                              />
                              <SkeletonBox
                                   width="w-32"
                                   height="h-8"
                              />
                         </div>
                         <SkeletonBox
                              width="w-28"
                              height="h-8"
                         />
                    </>
               )}
          </div>
     </div>
)

// User Info Component
const UserInfo = ({ user, isMobile = false }) => {
     if (!user) return null

     // Format role for display
     const formatRole = (role) => {
          return role
               .split('-')
               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
               .join(' ')
     }

     // Get user's full name
     const fullName = user.fullName || user.name || 'User'
     const email = user.email || ''
     const role = formatRole(user.role || 'user')

     if (isMobile) {
          // Mobile header version - compact, name only
          return (
               <div className="flex items-center gap-2 text-gray-800">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                         <UserIcon
                              size={16}
                              color="#ea580c"
                         />
                    </div>
                    <span className="text-sm font-medium truncate max-w-[120px]">{fullName}</span>
               </div>
          )
     }

     // Desktop version
     return (
          <div className="flex items-center gap-3 text-white">
               <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <UserIcon
                         size={20}
                         color="#ffffff"
                    />
               </div>
               <div className="flex flex-col">
                    <span className="font-medium text-sm">{fullName}</span>
                    <div className="flex items-center gap-2 text-xs text-white/80">
                         <span>{email}</span>
                         <span>•</span>
                         <span className="bg-white/20 px-2 py-0.5 rounded text-white font-medium">{role}</span>
                    </div>
               </div>
          </div>
     )
}

// Modified Mobile Sheet Component for Full Screen
const MobileSheet = ({ isOpen, onClose, children, title, description }) => {
     const [isClosing, setIsClosing] = useState(false)

     useEffect(() => {
          if (isOpen) {
               document.body.style.overflow = 'hidden'
          } else {
               document.body.style.overflow = 'unset'
          }

          return () => {
               document.body.style.overflow = 'unset'
          }
     }, [isOpen])

     const handleClose = () => {
          setIsClosing(true)
          setTimeout(() => {
               setIsClosing(false)
               onClose()
          }, 200)
     }

     if (!isOpen && !isClosing) return null

     return (
          <div className="fixed inset-0 z-50">
               {/* Backdrop */}
               <div
                    className={`fixed inset-0 bg-black/50 transition-opacity duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
                    onClick={handleClose}
               />

               {/* Full Screen Sheet for Mobile */}
               <div
                    className={`fixed inset-0 bg-white shadow-lg transform transition-transform duration-200 ${isClosing ? '-translate-x-full' : 'translate-x-0'}`}>
                    {/* Header */}
                    <div className="flex bg-gradient-to-b from-orange-600 to-orange-700 items-center justify-between p-4 border-b">
                         <div>
                              <h2 className="text-xl font-bold text-white">{title}</h2>
                              {description && <p className="text-sm text-white mt-1">{description}</p>}
                         </div>
                         <button
                              onClick={handleClose}
                              className="p-1 hover:bg-white/20 text-white rounded-full transition-colors">
                              <CloseIcon size={32} />
                         </button>
                    </div>

                    {/* Content */}
                    <div className="p-4 overflow-y-auto h-[calc(100%-80px)]">
                         {/* Add User Info in mobile sheet */}
                         {/* <UserInfo user={user} isInSheet={true} /> */}
                         {children}
                    </div>
               </div>
          </div>
     )
}

// Scroll Area Component (Simple version)
const ScrollArea = ({ children, className = '' }) => <div className={`overflow-y-auto ${className}`}>{children}</div>

// Main Header Component - Unified for both desktop and mobile
export function Header({
     // showTabs = true,
     showTotalPrice = true,
     servicesList, // Added this prop from MobileResponsiveHeader
     selectedPlan, // Selected plan from pricing page
     plans = [], // Available plans from pricing page
     getFinalPrice // Function to get plan price from pricing page
}) {
     const {
          servicesList: contextServicesList,
          totalPrice,
          currentService,
          serviceHasItems,
          formData,
          preConfiguredServicesList,
          findSelectedPreConfiguredService,
          currentServiceData,
          activities,
          calculateServiceCost,
          handleNext
     } = usePrice()

     const { user } = useAuth() // Add this to get user data
     const location = useLocation() // Add this for route detection

     // FIXED: Use local state instead of context for menu state
     const [isMenuOpen, setIsMenuOpen] = useState(false)

     // Check if we're on pricing plans page
     const isOnPricingPage = location?.pathname?.includes('/pricing-plans')

     // Function to get selected plan info for pricing page
     const getSelectedPlanInfo = () => {
          if (!isOnPricingPage || !selectedPlan || !plans.length) {
               return null
          }

          const currentPlan = plans.find((plan) => plan.type === selectedPlan) || plans[0]

          if (!currentPlan) return null

          // Get plan price using the getFinalPrice function if available
          let planPrice = 0
          if (typeof getFinalPrice === 'function') {
               planPrice = parseFloat(getFinalPrice(currentPlan)) || 0
          }

          // Get plan duration suffix
          const getPlanSuffix = (planType) => {
               switch (planType) {
                    case 'MONTHLY':
                         return ' Monthly'
                    case 'QUARTERLY':
                         return ' Quarterly'
                    case 'HALF_YEARLY':
                         return ' Half-Yearly'
                    case 'YEARLY':
                         return ' Yearly'
                    default:
                         return ' Monthly'
               }
          }

          return {
               price: planPrice,
               suffix: getPlanSuffix(currentPlan.type),
               name: currentPlan.name
          }
     }

     // Use prop servicesList if provided, otherwise use context servicesList
     const resolvedServicesList = servicesList || contextServicesList

     // Add loading states
     const isLoadingServices = !resolvedServicesList || resolvedServicesList.length === 0
     const isLoadingCurrentService = !currentServiceData && !isLoadingServices
     const isPreConfigured = formData?.isPreConfigured === true
     const isLoadingPreConfigured = isPreConfigured && (!preConfiguredServicesList || preConfiguredServicesList.length === 0)

     // Determine if we should show skeleton
     const shouldShowSkeleton = isLoadingServices || isLoadingCurrentService || isLoadingPreConfigured

     const currency = formData?.currency || 'INR'
     const currencySymbol = currency === 'INR' ? '₹' : '$'

     // Number formatting function for adding commas
     const formatNumber = (number) => {
          return number.toLocaleString('en-IN', {
               minimumFractionDigits: 2,
               maximumFractionDigits: 2
          })
     }

     // Get the selected pre-configured service
     const selectedPreConfiguredService = isPreConfigured ? findSelectedPreConfiguredService(preConfiguredServicesList) : null

     // Get the price for pre-configured service
     const preConfiguredPrice = selectedPreConfiguredService
          ? currency === 'INR'
               ? selectedPreConfiguredService.totalAmountInInr || 0
               : selectedPreConfiguredService.totalAmount || 0
          : formData.preConfiguredServicePrice || 0

     // Get the service name for display
     const preConfiguredServiceName = selectedPreConfiguredService?.name || 'Pre-Configured Plan'

     const isMobile = useMediaQuery({ maxWidth: 768 })

     // Function to get default category price based on currency
     const getDefaultCategoryPrice = (category) => {
          if (!category) return 0
          return currency === 'INR' ? category.totalPriceInInr || 0 : category.totalPrice || 0
     }

     // Check if current service has items
     const hasItems = serviceHasItems(currentService)
     const currentServiceDataInfo = resolvedServicesList?.find((s) => s._id === currentService)

     // Close menu when clicking outside
     const menuRef = useRef(null)
     useEffect(() => {
          const handleClickOutside = (event) => {
               if (menuRef.current && !menuRef.current.contains(event.target)) {
                    setIsMenuOpen(false)
               }
          }

          document.addEventListener('mousedown', handleClickOutside)
          return () => document.removeEventListener('mousedown', handleClickOutside)
     }, [])

     // Render activities for current service
     const renderActivitiesList = () => {
          const itemsForService = activities[currentService] || {}
          const activeItems = Object.entries(itemsForService).filter(([, activity]) => activity.quantity > 0)

          if (activeItems.length === 0) {
               return (
                    <div className="flex flex-col items-center justify-center h-[40vh] space-y-4">
                         <NoItemsIcon />
                         <p className="text-gray-600 text-sm text-center">Please add at least one item from all selected services.</p>
                    </div>
               )
          }

          const serviceCost = calculateServiceCost ? calculateServiceCost(currentService) : 0

          return (
               <div className="space-y-4 flex flex-col h-full">
                    <div className="flex-1">
                         <div className="grid grid-cols-3 text-sm text-gray-600 mb-2 font-medium">
                              <div>Activities</div>
                              <div className="text-center">Qty/Mn</div>
                              <div className="text-right">Cost ({currency}/Mn)</div>
                         </div>
                         <hr className="border border-gray-200" />

                         <ScrollArea className="h-fit w-full pr-4">
                              <div className="space-y-0 pr-2">
                                   {activeItems.map(([id, activity]) => {
                                        const activityPrice = currency === 'INR' ? activity.priceInInr || activity.price : activity.price
                                        const totalActivityCost = activity.quantity * activityPrice

                                        return (
                                             <div
                                                  key={id}
                                                  className="grid grid-cols-3 items-center py-2 hover:bg-gray-50 rounded-md px-2">
                                                  <div className="text-sm text-gray-800">{activity.name}</div>
                                                  <div className="text-center text-sm text-gray-700">{activity.quantity}</div>
                                                  <div className="text-right text-sm font-semibold text-gray-900">
                                                       {currencySymbol} {formatNumber(totalActivityCost)}
                                                  </div>
                                             </div>
                                        )
                                   })}
                              </div>
                         </ScrollArea>
                    </div>

                    {/* Total Cost + Next Button Section - Only show if handleNext is available */}
                    {handleNext && (
                         <div className=" border-t border-gray-200 mb-1">
                              <div className="flex justify-between items-center mb-4">
                                   <span className="text-lg font-semibold text-gray-800">Total Cost</span>
                                   <span className="text-xl font-bold text-gray-900">
                                        {currencySymbol} {formatNumber(serviceCost)}
                                   </span>
                              </div>
                              <button
                                   className="w-full  bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-medium transition-colors duration-200 shadow-md"
                                   onClick={() => {
                                        handleNext()
                                        setIsMenuOpen(false) // Close menu after clicking Next
                                   }}>
                                   Next
                              </button>
                         </div>
                    )}
               </div>
          )
     }

     return (
          <div className="relative flex flex-col bg-white sm:bg-[#334155] p-4 text-white w-full">
               {/* Show skeleton when loading */}
               {shouldShowSkeleton ? (
                    <HeaderSkeleton isMobile={isMobile} />
               ) : (
                    <div className="flex items-center justify-between w-full">
                         {/* Left Section - Mobile: Logo only, Desktop: User Info */}
                         {isMobile ? (
                              <div className="flex items-center">
                                   <img
                                        src={RoiLogo}
                                        alt="Logo"
                                        className="h-10 w-auto object-contain"
                                   />
                              </div>
                         ) : (
                              <div className="flex items-center">
                                   <UserInfo user={user} />
                              </div>
                         )}

                         {/* Right Section - Mobile: User Info + Menu Button, Desktop: Pricing Info */}
                         {isMobile ? (
                              // Mobile User Info + Menu Button
                              <div className="flex items-center gap-3">
                                   <UserInfo
                                        user={user}
                                        isMobile={true}
                                   />
                                   <button
                                        onClick={() => setIsMenuOpen(true)}
                                        className="text-gray-800 bg-white sm:text-white p-2 rounded-lg hover:bg-gray-100 sm:hover:bg-white/10 transition-colors">
                                        <MenuIcon
                                             size={24}
                                             color={isMobile ? '#1f2937' : '#ffffff'}
                                        />
                                   </button>
                              </div>
                         ) : (
                              // Desktop Pricing Display
                              showTotalPrice && (
                                   <div className="flex items-center gap-6 flex-wrap justify-end flex-shrink-0 ml-auto">
                                        {/* Page-aware pricing display */}
                                        {isOnPricingPage ? (
                                             // Pricing Plans Page - Show selected plan price
                                             (() => {
                                                  const planInfo = getSelectedPlanInfo()

                                                  if (isPreConfigured) {
                                                       return (
                                                            <div className="flex items-center gap-3">
                                                                 <div className="text-lg font-bold">{preConfiguredServiceName}</div>
                                                                 <div className="text-2xl font-bold">
                                                                      {currencySymbol} {formatNumber(preConfiguredPrice)}
                                                                      {planInfo?.suffix || '/month'}
                                                                 </div>
                                                            </div>
                                                       )
                                                  } else if (planInfo) {
                                                       return (
                                                            <>
                                                                 {/* Show default categories */}
                                                                 {hasItems && currentServiceData?.defaultCategory && (
                                                                      <div className="flex items-center gap-3 text-sm">
                                                                           {currentServiceData.defaultCategory[0] && (
                                                                                <div className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm hover:bg-white/15 transition-colors">
                                                                                     <span className="text-white/90 font-medium">
                                                                                          {currentServiceData.defaultCategory[0].name}
                                                                                     </span>
                                                                                     <span className="text-white font-semibold ml-2">
                                                                                          {currencySymbol}{' '}
                                                                                          {formatNumber(
                                                                                               getDefaultCategoryPrice(
                                                                                                    currentServiceData.defaultCategory[0]
                                                                                               )
                                                                                          )}
                                                                                     </span>
                                                                                </div>
                                                                           )}
                                                                           {currentServiceData.defaultCategory[1] && (
                                                                                <div className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm hover:bg-white/15 transition-colors">
                                                                                     <span className="text-white/90 font-medium">
                                                                                          {currentServiceData.defaultCategory[1].name}
                                                                                     </span>
                                                                                     <span className="text-white font-semibold ml-2">
                                                                                          {currencySymbol}{' '}
                                                                                          {formatNumber(
                                                                                               getDefaultCategoryPrice(
                                                                                                    currentServiceData.defaultCategory[1]
                                                                                               )
                                                                                          )}
                                                                                     </span>
                                                                                </div>
                                                                           )}
                                                                      </div>
                                                                 )}
                                                                 {/* Display Selected Plan Price with duration */}
                                                                 <div className="text-[28px] text-white font-semibold">
                                                                      {currencySymbol} {formatNumber(planInfo.price)}
                                                                      {planInfo.suffix}
                                                                 </div>
                                                            </>
                                                       )
                                                  } else {
                                                       // Fallback to total price if plan info not available
                                                       return (
                                                            <div className="text-3xl text-white font-bold">
                                                                 {currencySymbol} {formatNumber(totalPrice)}/month
                                                            </div>
                                                       )
                                                  }
                                             })()
                                        ) : // Services Page - Show current behavior
                                        isPreConfigured ? (
                                             <div className="flex items-center gap-3">
                                                  <div className="text-lg font-bold">{preConfiguredServiceName}</div>
                                                  <div className="text-2xl font-bold">
                                                       {currencySymbol} {formatNumber(preConfiguredPrice)}
                                                  </div>
                                             </div>
                                        ) : (
                                             <>
                                                  {/* Show default categories horizontally */}
                                                  {hasItems && currentServiceData?.defaultCategory && (
                                                       <div className="flex items-center gap-3 text-sm">
                                                            {currentServiceData.defaultCategory[0] && (
                                                                 <div className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm hover:bg-white/15 transition-colors">
                                                                      <span className="text-white/90 font-medium">
                                                                           {currentServiceData.defaultCategory[0].name}
                                                                      </span>
                                                                      <span className="text-white font-semibold ml-2">
                                                                           {currencySymbol}{' '}
                                                                           {formatNumber(
                                                                                getDefaultCategoryPrice(currentServiceData.defaultCategory[0])
                                                                           )}
                                                                      </span>
                                                                 </div>
                                                            )}
                                                            {currentServiceData.defaultCategory[1] && (
                                                                 <div className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm hover:bg-white/15 transition-colors">
                                                                      <span className="text-white/90 font-medium">
                                                                           {currentServiceData.defaultCategory[1].name}
                                                                      </span>
                                                                      <span className="text-white font-semibold ml-2">
                                                                           {currencySymbol}{' '}
                                                                           {formatNumber(
                                                                                getDefaultCategoryPrice(currentServiceData.defaultCategory[1])
                                                                           )}
                                                                      </span>
                                                                 </div>
                                                            )}
                                                       </div>
                                                  )}
                                                  {/* Display Total Price */}
                                                  <div className="text-3xl text-white font-bold">
                                                       {currencySymbol} {formatNumber(totalPrice)}
                                                  </div>
                                             </>
                                        )}
                                   </div>
                              )
                         )}
                    </div>
               )}

               {/* Mobile Sheet/Modal */}
               <MobileSheet
                    isOpen={isMenuOpen}
                    onClose={() => setIsMenuOpen(false)}
                    title="Activities"
                    description={`${currentServiceDataInfo?.name || 'Current Service'} activities and costs`}
                    user={user}>
                    {renderActivitiesList()}
               </MobileSheet>
          </div>
     )
}
