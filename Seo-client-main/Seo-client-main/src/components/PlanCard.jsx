'use client'

import { Badge } from '@/components/ui/badge'
import { usePrice } from '@/context/PriceContext'

export default function PlanCard({ plan, selectedPlan, onSelect, getFinalPrice, currency, currencySymbol }) {
     const { formData, preConfiguredServicesList, findSelectedPreConfiguredService } = usePrice()

     const isSubscription = formData.hasSubscription || plan.isSubscription
     const isPreConfigured = formData.isPreConfigured || plan.isPreConfigured
     const isSelected = selectedPlan === plan.type

     // If currency and currencySymbol weren't passed as props, get them from formData
     const currentCurrency = currency || formData.currency || 'INR'
     const currentCurrencySymbol = currencySymbol || (currentCurrency === 'INR' ? '₹' : '$')

     // Number formatting function for adding commas
     const formatNumber = (number) => {
          // Convert to number and handle edge cases
          const num = parseFloat(number) || 0

          // Format to 2 decimal places
          const formatted = num.toFixed(2)

          // Add commas manually using regex
          return formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
     }

     // Updated display name logic
     const getDisplayName = () => {
          if (isPreConfigured) {
               // For pre-configured, show service name
               const selectedPreConfiguredService = findSelectedPreConfiguredService(preConfiguredServicesList)
               return selectedPreConfiguredService?.name || 'Pre-Configured Plan'
          } else if (isSubscription) {
               // For subscription, show "Monthly Subscription"
               return 'Monthly Subscription'
          } else {
               // For custom activities, show plan name (Monthly, Quarterly, etc.)
               return plan.name
          }
     }

     // Function to get persuasive message based on plan type
     const getPersuasiveMessage = () => {
          if (isPreConfigured) {
               return <Badge className="bg-purple-500 hover:bg-purple-500/90 text-white text-xs px-1.5 sm:px-2">Perfect Bundle!</Badge>
          }

          if (isSubscription) {
               return <Badge className="bg-orange-500 hover:bg-orange-500/90 text-white text-xs px-1.5 sm:px-2">Recurring Plan!</Badge>
          }

          switch (plan.type) {
               case 'MONTHLY':
                    return <Badge className="bg-green-500 hover:bg-green-500/90 text-white text-xs px-1.5 sm:px-2">You are Awesome!</Badge>
               case 'QUARTERLY':
                    return (
                         <Badge className="bg-blue-500 hover:bg-blue-500/90 text-white text-xs px-1.5 sm:px-2">
                              90% Business Preferred this option
                         </Badge>
                    )
               case 'HALF_YEARLY':
                    return <Badge className="bg-orange-500 hover:bg-orange-500/90 text-white text-xs px-1.5 sm:px-2">Limited Offer</Badge>
               case 'YEARLY':
                    return <Badge className="bg-red-500 hover:bg-red-500/90 text-white text-xs px-1.5 sm:px-2">Best Value!</Badge>
               default:
                    return null
          }
     }

     // Get formatted price
     const getFormattedPrice = () => {
          const price = typeof getFinalPrice === 'function' ? getFinalPrice(plan) : 0
          return formatNumber(price)
     }

     return (
          <div
               role="button"
               tabIndex={0}
               onClick={onSelect}
               onKeyDown={(e) => e.key === 'Enter' && onSelect()}
               className={`rounded-lg p-3 sm:p-4 md:p-5 cursor-pointer transition-all duration-200 mb-3 sm:mb-4 last:mb-0 ${
                    isSelected
                         ? 'bg-primary-color text-white shadow-md'
                         : isPreConfigured
                           ? 'bg-gradient-to-r from-purple-50 to-white border hover:shadow-md'
                           : isSubscription
                             ? 'bg-gradient-to-r from-orange-50 to-white border hover:shadow-md'
                             : 'bg-white border hover:shadow-md'
               } ${isPreConfigured ? 'mt-6 sm:mt-8' : ''}`}>
               <div className="flex flex-col sm:flex-row items-start justify-between gap-2 sm:gap-3">
                    <div className="space-y-1.5 sm:space-y-2 w-full sm:w-auto">
                         {/* Updated to use getDisplayName instead of getServiceName */}
                         <h3 className="text-base sm:text-lg md:text-xl font-semibold leading-tight">{getDisplayName()}</h3>
                         <div className="flex flex-wrap gap-1.5 sm:gap-2">
                              {isPreConfigured && !isSelected && (
                                   <Badge className="bg-[#9333EA] hover:bg-[#9333EA]/90 text-white text-xs px-1.5 sm:px-2">PRE-CONFIGURED</Badge>
                              )}
                              {isSubscription && !isSelected && (
                                   <Badge className="bg-[#FF5722] hover:bg-[#FF5722]/90 text-white text-xs px-1.5 sm:px-2">SUBSCRIPTION</Badge>
                              )}
                              {plan.recommended && <Badge className="bg-white hover:bg-white text-black text-xs px-1.5 sm:px-2">RECOMMENDED</Badge>}
                              {plan.costSave && (
                                   <Badge className="bg-[#0EA5E9] hover:bg-[#0EA5E9]/90 text-white text-xs px-1.5 sm:px-2">COST SAVING</Badge>
                              )}
                              {plan.discountPercentage > 0 && (
                                   <Badge className="bg-[#FFA726] hover:bg-[#FFA726]/90 text-black text-xs px-1.5 sm:px-2">
                                        {plan.discountPercentage}% OFF
                                   </Badge>
                              )}
                              {/* Always show the persuasive message */}
                              {getPersuasiveMessage()}
                         </div>
                    </div>
                    <div className="text-left sm:text-right whitespace-nowrap w-full sm:w-auto">
                         <span className="text-lg sm:text-xl md:text-2xl font-bold">
                              {currentCurrencySymbol} {getFormattedPrice()}
                         </span>
                    </div>
               </div>

               {(isSubscription || isPreConfigured) && (
                    <div className={`mt-2 sm:mt-3 ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                         {isPreConfigured && (
                              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-1.5 sm:mt-2">
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-purple-600'}`}>✓</span>
                                        <span className="text-xs">Bundled Services</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-purple-600'}`}>✓</span>
                                        <span className="text-xs">Fixed Price</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-purple-600'}`}>✓</span>
                                        <span className="text-xs">Optimized Solution</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-purple-600'}`}>✓</span>
                                        <span className="text-xs">Best Value</span>
                                   </div>
                              </div>
                         )}
                         {isSubscription && (
                              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-1.5 sm:mt-2">
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-orange-600'}`}>✓</span>
                                        <span className="text-xs">Monthly Billing</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-orange-600'}`}>✓</span>
                                        <span className="text-xs">Auto Renewal</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-orange-600'}`}>✓</span>
                                        <span className="text-xs">Cancel Anytime</span>
                                   </div>
                                   <div className="flex items-center">
                                        <span className={`mr-1 ${isSelected ? 'text-white' : 'text-orange-600'}`}>✓</span>
                                        <span className="text-xs">Priority Support</span>
                                   </div>
                              </div>
                         )}
                    </div>
               )}
          </div>
     )
}
