import { useNavigate, useLocation } from 'react-router-dom'
import { PricingTable } from '@/components/PricingTable'
import PlanCard from '@/components/PlanCard'
import { useState, useEffect, useMemo, useCallback } from 'react'
import { Header } from '@/components/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePrice } from '@/context/PriceContext'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import Stripe from '@/assets/Stripe.svg'
import ConfettiExplosion from 'react-confetti-explosion'
import { useMediaQuery } from 'react-responsive'
import { ArrowRight, Loader2, CheckCircle, CreditCard, FileText, Settings } from 'lucide-react'

// Working Progressive Loader Component - Moved outside
const ProgressiveLoader = ({ isLoading, type }) => {
     const [currentStep, setCurrentStep] = useState(0)

     // Define steps for different flows
     const checkoutSteps = [
          { icon: Settings, message: 'Validating selected services...' },
          { icon: CheckCircle, message: 'Plan configuration confirmed' },
          { icon: CreditCard, message: 'Preparing secure checkout...' },
          { icon: ArrowRight, message: 'Redirecting to payment gateway' }
     ]

     const proposalSteps = [
          { icon: Settings, message: 'Analyzing selected activities...' },
          { icon: CheckCircle, message: 'Services validated successfully' },
          { icon: FileText, message: 'Generating business proposal...' },
          { icon: ArrowRight, message: 'Finalizing your campaign setup' }
     ]

     const steps = type === 'checkout' ? checkoutSteps : proposalSteps

     // Prevent background scrolling when modal is open
     useEffect(() => {
          if (isLoading) {
               // Save current scroll position
               const scrollY = window.scrollY

               // Prevent scrolling
               document.body.style.position = 'fixed'
               document.body.style.top = `-${scrollY}px`
               document.body.style.width = '100%'
               document.body.style.overflow = 'hidden'

               return () => {
                    // Restore scrolling and position
                    document.body.style.position = ''
                    document.body.style.top = ''
                    document.body.style.width = ''
                    document.body.style.overflow = ''
                    window.scrollTo(0, scrollY)
               }
          }
     }, [isLoading])

     useEffect(() => {
          if (!isLoading) {
               setCurrentStep(0)
               return
          }

          // Reset to first step when loading starts
          setCurrentStep(0)

          // Progress through steps
          const interval = setInterval(() => {
               setCurrentStep((prev) => {
                    const nextStep = prev + 1
                    if (nextStep >= steps.length) {
                         clearInterval(interval)
                         return steps.length - 1 // Stay on last step
                    }
                    return nextStep
               })
          }, 800) // Change step every 800ms

          return () => clearInterval(interval)
     }, [isLoading, steps.length])

     if (!isLoading) return null

     return (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
               <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                    {/* Header */}
                    <div className="text-center mb-6">
                         <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                         </div>
                         <h3 className="text-xl font-semibold text-gray-900">
                              {type === 'checkout' ? 'Processing Your Order' : 'Creating Your Proposal'}
                         </h3>
                         <p className="text-gray-600 mt-2">
                              {type === 'checkout'
                                   ? 'Please wait while we set up your secure payment'
                                   : "We're preparing your customized business proposal"}
                         </p>
                    </div>

                    {/* Progress Steps */}
                    <div className="space-y-4">
                         {steps.map((step, index) => {
                              const isCompleted = index < currentStep
                              const isCurrent = index === currentStep
                              const IconComponent = step.icon

                              return (
                                   <div
                                        key={index}
                                        className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-500 ${
                                             isCompleted
                                                  ? 'bg-green-50 border border-green-200'
                                                  : isCurrent
                                                    ? 'bg-blue-50 border border-blue-200'
                                                    : 'bg-gray-50 border border-gray-200'
                                        }`}>
                                        <div className="flex-shrink-0">
                                             {isCompleted ? (
                                                  <CheckCircle className="w-5 h-5 text-green-600" />
                                             ) : isCurrent ? (
                                                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                                             ) : (
                                                  <IconComponent className="w-5 h-5 text-gray-400" />
                                             )}
                                        </div>

                                        <div className="flex-1">
                                             <p
                                                  className={`text-sm font-medium transition-colors duration-300 ${
                                                       isCompleted ? 'text-green-700' : isCurrent ? 'text-blue-700' : 'text-gray-500'
                                                  }`}>
                                                  {isCompleted ? step.message.replace('...', ' ✓') : step.message}
                                             </p>
                                        </div>

                                        {isCurrent && (
                                             <div className="flex-shrink-0">
                                                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                                             </div>
                                        )}
                                   </div>
                              )
                         })}
                    </div>

                    {/* Footer Message */}
                    <div className="mt-6 text-center">
                         <p className="text-xs text-gray-500">
                              {type === 'checkout' ? 'Your data is encrypted and secure' : 'This may take a few moments...'}
                         </p>
                    </div>
               </div>
          </div>
     )
}

// Mobile Layout Component - Moved outside with props
const MobileLayout = ({
     selectedBillingCycle,
     plans,
     getFinalPrice,
     isFromSubscription,
     isPreConfigured,
     handlePlanSelect,
     currency,
     currencySymbol,
     couponCode,
     setCouponCode,
     handleApplyCoupon,
     appliedCoupon,
     wantTrial,
     handleTrialChange,
     handleStartNewCampaign,
     hasNoActivities,
     loading,
     handleCheckout,
     checkoutLoading
}) => (
     <div className="flex flex-col w-full">
          <Header
               selectedPlan={selectedBillingCycle}
               plans={plans}
               getFinalPrice={getFinalPrice}
          />

          {/* Only Pricing Plans Section for Mobile */}
          <div className="px-4 py-4">
               <div className="bg-white rounded-lg">
                    <h2 className="text-xl font-bold mb-2">
                         {isFromSubscription ? 'Subscription Plan' : isPreConfigured ? 'Pre-Configured Growth Plan' : 'Billing Options'}
                    </h2>
                    <div className="flex flex-col gap-2 mb-2">
                         <span className="text-xs text-gray-600 ">Guaranteed safe & secure checkout</span>
                         <img
                              className="h-8 w-20"
                              src={Stripe}
                              alt="Stripe"
                         />
                    </div>

                    {/* Plans */}
                    <div className="space-y-3 mb-4">
                         {plans.map((plan) => (
                              <PlanCard
                                   key={plan.type}
                                   plan={plan}
                                   selectedPlan={selectedBillingCycle}
                                   onSelect={() => handlePlanSelect(plan)}
                                   getFinalPrice={getFinalPrice}
                                   currency={currency}
                                   currencySymbol={currencySymbol}
                              />
                         ))}
                    </div>

                    {/* Coupon Section */}
                    {!isPreConfigured && (
                         <div className="space-y-2 mb-4">
                              <h3 className="text-lg font-semibold">Coupon Code</h3>
                              <div className="flex flex-col gap-2">
                                   <Input
                                        placeholder="Enter coupon code"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        disabled={selectedBillingCycle !== 'MONTHLY'}
                                        className="w-full"
                                   />
                                   <Button
                                        onClick={handleApplyCoupon}
                                        disabled={selectedBillingCycle !== 'MONTHLY' || !couponCode}
                                        className="w-full">
                                        Apply
                                   </Button>
                              </div>

                              <div className="text-sm">
                                   {selectedBillingCycle !== 'MONTHLY' && (
                                        <p className="text-gray-500">Coupon codes can only be applied to the Monthly plan.</p>
                                   )}
                                   {appliedCoupon && selectedBillingCycle === 'MONTHLY' && (
                                        <p className="text-green-600">
                                             Coupon {appliedCoupon.code} applied: {appliedCoupon.discountPercentage}% discount
                                        </p>
                                   )}
                              </div>
                         </div>
                    )}

                    {/* Free Trial Section */}
                    {!isPreConfigured && (
                         <div className="mb-4">
                              <label className="flex items-center gap-2 text-sm">
                                   <input
                                        type="checkbox"
                                        checked={wantTrial}
                                        onChange={handleTrialChange}
                                        className="h-4 w-4 accent-primary-color"
                                   />
                                   Want a free 30-day trial?
                              </label>
                              <p className="text-sm text-gray-500 mt-1">
                                   You will get full access for 30 days with no charges. After the trial period, your selected plan will be
                                   automatically activated.
                              </p>
                         </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                         <Button
                              onClick={handleStartNewCampaign}
                              disabled={(hasNoActivities && !isPreConfigured) || loading}
                              className={`w-full relative overflow-hidden transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                   hasNoActivities && !isPreConfigured ? 'opacity-50 cursor-not-allowed' : ''
                              }`}>
                              {loading ? (
                                   <div className="flex items-center justify-center space-x-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Preparing...</span>
                                   </div>
                              ) : (
                                   'Get Business Proposal'
                              )}

                              {/* Shimmer effect when not loading */}
                              {!loading && !(hasNoActivities && !isPreConfigured) && (
                                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
                              )}
                         </Button>
                         <Button
                              onClick={handleCheckout}
                              disabled={(hasNoActivities && !isPreConfigured) || checkoutLoading}
                              className={`w-full bg-primary-color hover:bg-primary-color/90 relative overflow-hidden transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                   hasNoActivities && !isPreConfigured ? 'opacity-50 cursor-not-allowed' : ''
                              }`}>
                              {checkoutLoading ? (
                                   <div className="flex items-center justify-center space-x-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Processing...</span>
                                   </div>
                              ) : (
                                   'Checkout'
                              )}

                              {/* Shimmer effect when not loading */}
                              {!checkoutLoading && !(hasNoActivities && !isPreConfigured) && (
                                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
                              )}
                         </Button>
                    </div>

                    {hasNoActivities && !isPreConfigured && (
                         <p className="text-sm text-gray-500 text-center mt-2">Please select at least one activity to continue</p>
                    )}
               </div>
          </div>
     </div>
)

// Desktop Layout Component - Moved outside with props
const DesktopLayout = ({
     selectedBillingCycle,
     plans,
     getFinalPrice,
     isFromSubscription,
     isPreConfigured,
     preConfiguredServiceName,
     handlePlanSelect,
     currency,
     currencySymbol,
     couponCode,
     setCouponCode,
     handleApplyCoupon,
     appliedCoupon,
     wantTrial,
     handleTrialChange,
     handleStartNewCampaign,
     hasNoActivities,
     loading,
     handleCheckout,
     checkoutLoading
}) => (
     <div className="flex flex-col w-full">
          <Header
               selectedPlan={selectedBillingCycle}
               plans={plans}
               getFinalPrice={getFinalPrice}
               showTotalPrice={true}
          />

          {/* Header Section - Same as Services page */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 py-2 mb-2">
               <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold sm:mb-0 mb-4">
                    {isFromSubscription ? 'Subscription Plan' : isPreConfigured ? preConfiguredServiceName : 'Summary of Activities'}
               </h1>
          </div>

          {/* Main Grid Layout */}
          <div className="flex-1 grid grid-cols-12 gap-4 p-4 max-h-[80vh]">
               {/* Payment Plans */}
               <div className="col-span-12 md:col-span-4 order-1 md:order-2">
                    <div className="bg-white rounded-lg border-2 p-4 border-gray-200 h-full md:pl-2 md:pb-2 md:pr-2 flex flex-col">
                         <h2 className="text-lg md:text-2xl font-bold">
                              {isFromSubscription ? 'Subscription Plan' : isPreConfigured ? 'Pre-Configured Growth Plan' : 'Billing Options'}
                         </h2>
                         <div className="sm:flex flex-row gap-40">
                              <span className="text-xs text-gray-600 p-1">Guaranteed safe & secure checkout</span>
                              <img
                                   className="h-10 w-28 ml-1"
                                   src={Stripe}
                                   alt=""
                              />
                         </div>

                         {/* Plans Section */}
                         <div className="space-y-3 md:space-y-4 mb-4">
                              {plans.map((plan) => (
                                   <PlanCard
                                        key={plan.type}
                                        plan={plan}
                                        selectedPlan={selectedBillingCycle}
                                        onSelect={() => handlePlanSelect(plan)}
                                        getFinalPrice={getFinalPrice}
                                        currency={currency}
                                        currencySymbol={currencySymbol}
                                   />
                              ))}
                         </div>

                         {/* Bottom Section */}
                         <div>
                              {/* Only show coupon section for non-pre-configured services */}
                              {!isPreConfigured && (
                                   <div className="space-y-2 mb-4">
                                        <h3 className="text-lg font-semibold">Coupon Code</h3>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                             <Input
                                                  placeholder="Enter coupon code"
                                                  value={couponCode}
                                                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                  disabled={selectedBillingCycle !== 'MONTHLY'}
                                                  className="flex-1"
                                             />
                                             <Button
                                                  onClick={handleApplyCoupon}
                                                  disabled={selectedBillingCycle !== 'MONTHLY' || !couponCode}
                                                  className="whitespace-nowrap w-full sm:w-auto">
                                                  Apply
                                             </Button>
                                        </div>

                                        <div className="text-sm">
                                             {selectedBillingCycle !== 'MONTHLY' && (
                                                  <p className="text-gray-500">Coupon codes can only be applied to the Monthly plan.</p>
                                             )}
                                             {appliedCoupon && selectedBillingCycle === 'MONTHLY' && (
                                                  <p className="text-green-600">
                                                       Coupon {appliedCoupon.code} applied: {appliedCoupon.discountPercentage}% discount
                                                  </p>
                                             )}
                                        </div>
                                   </div>
                              )}

                              {/* Only show free trial section for non-pre-configured services */}
                              {!isPreConfigured && (
                                   <div className="mb-4">
                                        <label className="flex items-center gap-2 text-sm">
                                             <input
                                                  type="checkbox"
                                                  checked={wantTrial}
                                                  onChange={handleTrialChange}
                                                  className="h-4 w-4 accent-primary-color"
                                             />
                                             Want a free 30-day trial?
                                        </label>

                                        <p className="text-sm text-gray-500 mt-1">
                                             You will get full access for 30 days with no charges. After the trial period, your selected plan will be
                                             automatically activated.
                                        </p>
                                   </div>
                              )}

                              <div className="flex flex-col sm:flex-row gap-3">
                                   <Button
                                        onClick={handleStartNewCampaign}
                                        disabled={(hasNoActivities && !isPreConfigured) || loading}
                                        className={`flex-1 text-sm md:text-base relative overflow-hidden transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                             hasNoActivities && !isPreConfigured ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}>
                                        {loading ? (
                                             <div className="flex items-center justify-center space-x-2">
                                                  <Loader2 className="w-4 h-4 animate-spin" />
                                                  <span>Preparing...</span>
                                             </div>
                                        ) : (
                                             'Get Business Proposal'
                                        )}

                                        {/* Shimmer effect when not loading */}
                                        {!loading && !(hasNoActivities && !isPreConfigured) && (
                                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
                                        )}
                                   </Button>

                                   <Button
                                        onClick={handleCheckout}
                                        disabled={(hasNoActivities && !isPreConfigured) || checkoutLoading}
                                        className={`flex-1 text-sm md:text-base bg-primary-color hover:bg-primary-color/90 relative overflow-hidden transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                             hasNoActivities && !isPreConfigured ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}>
                                        {checkoutLoading ? (
                                             <div className="flex items-center justify-center space-x-2">
                                                  <Loader2 className="w-4 h-4 animate-spin" />
                                                  <span>Processing...</span>
                                             </div>
                                        ) : (
                                             'Checkout'
                                        )}

                                        {/* Shimmer effect when not loading */}
                                        {!checkoutLoading && !(hasNoActivities && !isPreConfigured) && (
                                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
                                        )}
                                   </Button>
                              </div>

                              {hasNoActivities && !isPreConfigured && (
                                   <p className="text-sm text-gray-500 text-center mt-2">Please select at least one activity to continue</p>
                              )}
                         </div>
                    </div>
               </div>

               {/* PricingTable - Desktop */}
               <div className="col-span-12 md:col-span-8 order-2 md:order-1">
                    <PricingTable heightMode="full" />
               </div>
          </div>
     </div>
)

export default function PricingPlansPage() {
     const {
          formData,
          totalPrice,
          updateTotalPrice,
          discounts = [],
          validateCoupon,
          selectedBillingCycle,
          setSelectedBillingCycle,
          appliedCoupon,
          removeActivities,
          activities,
          updateFormData,
          clearFormData,
          servicesList,
          setActivities
     } = usePrice()
     const [wantTrial, setWantTrial] = useState(false)

     const navigate = useNavigate()
     const location = useLocation()
     const { user, api } = useAuth()
     const [loading, setLoading] = useState(false)
     const [checkoutLoading, setCheckoutLoading] = useState(false)
     const [couponCode, setCouponCode] = useState('')
     const [calculatedPrice, setCalculatedPrice] = useState(0)
     const [isExploding, setIsExploding] = useState(false)
     const [showCheckoutLoader, setShowCheckoutLoader] = useState(false)
     const [showProposalLoader, setShowProposalLoader] = useState(false)

     // Add mobile detection
     const isMobile = useMediaQuery({ maxWidth: 768 })

     // Get currency information
     const currency = formData?.currency || 'USD'
     const currencySymbol = currency === 'INR' ? '₹' : '$'

     // Determine if we're in pre-configured mode
     const isPreConfigured = useMemo(() => {
          return formData?.isPreConfigured === true
     }, [formData?.isPreConfigured])

     // Determine if user came from subscription toggle
     const isFromSubscription = useMemo(() => {
          return formData.hasSubscription === true || location.state?.fromSubscription === true
     }, [formData.hasSubscription, location.state])

     // Get the pre-configured price
     const [preConfiguredServiceData, setPreConfiguredServiceData] = useState(null)

     // Fetch pre-configured service data from API
     useEffect(() => {
          if (isPreConfigured) {
               const fetchPreConfiguredServiceData = async () => {
                    try {
                         const response = await api.get(`/api/v1/pre-configured-services`)

                         if (response.data.success) {
                              setPreConfiguredServiceData(response.data.data)

                              // Update price based on currency
                              const price = currency === 'INR' ? response.data.data.totalAmountInInr || 0 : response.data.data.totalAmount || 0

                              updateFormData('preConfiguredServicePrice', price)
                              setCalculatedPrice(price)
                              updateTotalPrice(price)
                         }
                    } catch (error) {
                         throw new Error(error)
                    }
               }

               fetchPreConfiguredServiceData()
          }
     }, [isPreConfigured, currency, updateFormData, updateTotalPrice])

     // Calculate pre-configured price based on fetched data or fallback to service list
     const preConfiguredPrice = useMemo(() => {
          if (isPreConfigured) {
               // First priority: Use directly fetched data from API
               if (preConfiguredServiceData) {
                    return currency === 'INR' ? preConfiguredServiceData.totalAmountInInr || 0 : preConfiguredServiceData.totalAmount || 0
               }

               // Second priority: Use price stored in form data
               if (formData.preConfiguredServicePrice) {
                    return formData.preConfiguredServicePrice
               }

               // Third priority: Use price from service list
               if (formData.preConfiguredService) {
                    const selectedService = servicesList.find((service) => service._id === formData.preConfiguredService)
                    if (selectedService) {
                         return currency === 'INR' ? selectedService.totalAmountInInr || 0 : selectedService.totalAmount || 0
                    }
               }
          }

          return 0
     }, [isPreConfigured, preConfiguredServiceData, formData.preConfiguredServicePrice, formData.preConfiguredService, servicesList, currency])

     // Set fixed activities for pre-configured services
     useEffect(() => {
          if (isPreConfigured && formData.preConfiguredService) {
               try {
                    // Fetch pre-configured service data directly from API
                    const fetchPreConfiguredService = async () => {
                         try {
                              const response = await api.get(`/api/v1/pre-configured-services`)

                              if (response.data.success) {
                                   const preConfiguredData = response.data.data

                                   // Get the price based on currency
                                   const servicePrice =
                                        currency === 'INR' ? preConfiguredData.totalAmountInInr || 0 : preConfiguredData.totalAmount || 0

                                   // Update the form data with the correct price based on currency
                                   updateFormData('preConfiguredServicePrice', servicePrice)

                                   // Set the total price to the pre-configured service price
                                   setCalculatedPrice(servicePrice)
                                   updateTotalPrice(servicePrice)

                                   // Process pre-configured activities
                                   const preConfiguredActivities = {}

                                   // Process activity categories to build activities object
                                   if (preConfiguredData.services?.activityCategories) {
                                        // Initialize service ID in activities
                                        const serviceId = preConfiguredData.services.service?._id || formData.preConfiguredService
                                        preConfiguredActivities[serviceId] = {}

                                        preConfiguredData.services.activityCategories.forEach((category) => {
                                             category.subCategories?.forEach((subCategory) => {
                                                  subCategory.selectedItems?.forEach((item) => {
                                                       preConfiguredActivities[serviceId][item.item._id] = {
                                                            id: item.item._id,
                                                            name: item.item.name,
                                                            quantity: item.quantity,
                                                            price: item.item.price,
                                                            priceInInr: item.item.priceInInr || item.item.price * 80,
                                                            isLocked: true
                                                       }
                                                  })
                                             })
                                        })
                                   }

                                   // Store the pre-configured activities in context and state
                                   if (Object.keys(preConfiguredActivities).length > 0) {
                                        updateFormData('preConfiguredActivities', preConfiguredActivities)
                                        setActivities(preConfiguredActivities)
                                   }
                              }
                         } catch (error) {
                              throw new Error(error)
                         }
                    }

                    fetchPreConfiguredService()
               } catch (error) {
                    throw new Error(error)
               }
          }
     }, [isPreConfigured, formData.preConfiguredService, currency, updateFormData, updateTotalPrice, setActivities])

     // Set fixed activities for subscription model
     useEffect(() => {
          if (isFromSubscription && activities) {
               // Reset current activities first
               removeActivities()

               // Fetch subscription data from the API instead of hardcoding
               const fetchSubscriptionData = async () => {
                    try {
                         const response = await api.get(`/api/v1/subscription-packages`)

                         if (response.data.success) {
                              const subscriptionData = response.data.data
                              const fixedActivities = {}

                              // Process subscription activities into the correct format
                              if (subscriptionData.activities) {
                                   subscriptionData.activities.forEach((activity) => {
                                        // Create service category if it doesn't exist
                                        if (!fixedActivities[activity.category]) {
                                             fixedActivities[activity.category] = {}
                                        }

                                        // Add the activity to its category
                                        fixedActivities[activity.category][activity.id] = {
                                             id: activity.id,
                                             name: activity.name,
                                             quantity: activity.quantity || 1,
                                             price: activity.price || 0,
                                             priceInInr: activity.priceInInr || 0,
                                             isLocked: true
                                        }
                                   })
                              }

                              // Update the context with fixed activities
                              updateFormData('subscriptionActivities', fixedActivities)
                              setActivities(fixedActivities)

                              // Set the subscription price based on currency
                              const subscriptionPrice = currency === 'INR' ? subscriptionData.priceInInr || 0 : subscriptionData.price || 0

                              setCalculatedPrice(subscriptionPrice)
                              updateTotalPrice(subscriptionPrice)
                         } else {
                              setCalculatedPrice(0)
                              updateTotalPrice(0)
                         }
                    } catch {
                         setCalculatedPrice(0)
                         updateTotalPrice(0)
                    }
               }

               fetchSubscriptionData()
          }
     }, [isFromSubscription, removeActivities, updateFormData, updateTotalPrice, activities, currency, setActivities])

     // Re-fetch pre-configured price when currency changes
     useEffect(() => {
          if (isPreConfigured) {
               // Directly fetch from API when currency changes
               const fetchPreConfiguredPrice = async () => {
                    try {
                         const response = await api.get(`/api/v1/pre-configured-services`)

                         if (response.data.success) {
                              const preConfiguredData = response.data.data
                              // Set the price based on currency
                              const servicePrice = currency === 'INR' ? preConfiguredData.totalAmountInInr || 0 : preConfiguredData.totalAmount || 0

                              updateFormData('preConfiguredServicePrice', servicePrice)
                              setCalculatedPrice(servicePrice)
                              updateTotalPrice(servicePrice)
                         }
                    } catch (error) {
                         throw new Error(error)
                    }
               }

               fetchPreConfiguredPrice()
          }

          // If in subscription mode, also update the subscription price when currency changes
          if (isFromSubscription) {
               const fetchSubscriptionData = async () => {
                    try {
                         const response = await api.get(`/api/v1/subscription-packages`)

                         if (response.data.success) {
                              const subscriptionData = response.data.data
                              // Set the subscription price based on currency
                              const subscriptionPrice = currency === 'INR' ? subscriptionData.priceInInr || 0 : subscriptionData.price || 0

                              setCalculatedPrice(subscriptionPrice)
                              updateTotalPrice(subscriptionPrice)
                         }
                    } catch (error) {
                         throw new Error(error)
                    }
               }

               fetchSubscriptionData()
          }
     }, [currency, isPreConfigured, updateFormData, updateTotalPrice, isFromSubscription])

     // Handle initial price setting for regular flow
     useEffect(() => {
          if (!isPreConfigured && !isFromSubscription) {
               setCalculatedPrice(totalPrice)
          }
     }, [isPreConfigured, isFromSubscription, totalPrice])

     const hasNoActivities = useMemo(() => {
          // For pre-configured services, always allow checkout
          if (isPreConfigured) {
               return false
          }

          if (!activities || Object.keys(activities).length === 0) {
               return true
          }

          const hasItems = Object.values(activities).some((serviceActivities) => {
               return Object.values(serviceActivities).some((activity) => activity.quantity > 0)
          })

          return !hasItems
     }, [activities, isPreConfigured])

     // Edit mode functionality - Only fetch if no activities exist
     useEffect(() => {
          const urlParams = new URLSearchParams(location.search)
          const editParam = urlParams.get('edit')
          const projectIdParam = urlParams.get('projectId')

          if (editParam === 'true' && projectIdParam) {
               // Skip edit mode for pre-configured plans - let normal pre-configured logic handle it
               if (isPreConfigured) return

               // Check if activities already exist in PriceContext
               const hasActivities =
                    activities &&
                    Object.keys(activities).length > 0 &&
                    Object.values(activities).some((serviceActivities) => Object.values(serviceActivities).some((activity) => activity.quantity > 0))

               // If activities exist, user came from /services - don't fetch
               if (hasActivities) {
                    toast.success('Continuing from services page')
                    return
               }

               // No activities - user landed directly here, fetch from API
               const fetchProjectForEdit = async () => {
                    try {
                         const response = await api.get(`/api/v1/projects/${projectIdParam}`)

                         if (response.data.success && response.data.data) {
                              const projectData = response.data.data

                              // Restore basic formData
                              updateFormData('websiteUrl', projectData.websiteUrl)
                              updateFormData('focusKeywords', projectData.focusKeywords)
                              updateFormData('targetLocations', projectData.targetLocations)
                              updateFormData('competitorWebsites', projectData.competitorWebsites)
                              updateFormData('currency', projectData.currency || 'USD')
                              updateFormData('billingCycle', projectData.billingCycle || 'MONTHLY')
                              updateFormData('isPreConfigured', projectData.isPreConfigured || false)
                              updateFormData('wantTrial', projectData.wantTrial || false)

                              // Set billing cycle state
                              setSelectedBillingCycle(projectData.billingCycle || 'MONTHLY')

                              // Set trial state
                              setWantTrial(projectData.wantTrial || false)

                              // Restore activities from selectedServices
                              if (projectData.selectedServices && projectData.selectedServices.length > 0) {
                                   const restoredActivities = {}

                                   projectData.selectedServices.forEach((selectedService) => {
                                        const serviceId = selectedService.service._id
                                        restoredActivities[serviceId] = {}

                                        // Parse activity categories to restore activities
                                        if (selectedService.activityCategories) {
                                             selectedService.activityCategories.forEach((category) => {
                                                  category.subCategories?.forEach((subCategory) => {
                                                       subCategory.selectedItems?.forEach((item) => {
                                                            restoredActivities[serviceId][item.item._id] = {
                                                                 id: item.item._id,
                                                                 name: item.item.name,
                                                                 quantity: item.quantity,
                                                                 price: item.item.price,
                                                                 priceInInr: item.item.priceInInr || item.item.price * 80
                                                            }
                                                       })
                                                  })
                                             })
                                        }
                                   })

                                   // Update activities in context
                                   setActivities(restoredActivities)
                              }

                              toast.success('Project loaded for editing')
                         }
                    } catch {
                         toast.error('Failed to load project data')
                    }
               }

               fetchProjectForEdit()
          }
     }, [location.search, api, updateFormData, setSelectedBillingCycle, setActivities, activities, isPreConfigured])

     const handleTrialChange = useCallback(
          (e) => {
               const isTrial = e.target.checked
               setWantTrial(isTrial)
               updateFormData('wantTrial', isTrial)
               if (isTrial) {
                    setIsExploding(true)
               }
          },
          [updateFormData]
     )

     // Modified basePlans to account for subscription toggle or pre-configured plans
     const basePlans = useMemo(() => {
          // If coming from subscription toggle or pre-configured, only show monthly plan
          if (isFromSubscription || formData.hasSubscription || isPreConfigured) {
               return [
                    {
                         type: 'MONTHLY',
                         name: isPreConfigured ? 'Pre-Configured Plan' : 'Monthly Subscription',
                         months: 1,
                         recommended: true,
                         discountPercentage: 0,
                         isSubscription: isFromSubscription || formData.hasSubscription,
                         isPreConfigured: isPreConfigured
                    }
               ]
          }

          // Default plans if API is unavailable
          return [
               {
                    type: 'MONTHLY',
                    name: 'Monthly',
                    months: 1,
                    recommended: false,
                    discountPercentage: 0
               },
               {
                    type: 'QUARTERLY',
                    name: 'Quarterly',
                    months: 3,
                    recommended: false,
                    discountPercentage: 0
               },
               {
                    type: 'HALF_YEARLY',
                    name: 'Half Yearly',
                    months: 6,
                    recommended: true,
                    discountPercentage: 0
               },
               {
                    type: 'YEARLY',
                    name: 'Yearly',
                    months: 12,
                    costSave: true,
                    discountPercentage: 0
               }
          ]
     }, [isFromSubscription, formData.hasSubscription, isPreConfigured])

     // If coming from subscription or pre-configured, set billing cycle to monthly initially
     useEffect(() => {
          if ((isFromSubscription || isPreConfigured) && selectedBillingCycle !== 'MONTHLY') {
               setSelectedBillingCycle('MONTHLY')
          }
     }, [isFromSubscription, isPreConfigured, selectedBillingCycle, setSelectedBillingCycle])

     const plans = useMemo(() => {
          const availableDiscounts = Array.isArray(discounts) ? discounts : []
          return basePlans.map((basePlan) => {
               const apiDiscount = availableDiscounts.find((d) => d?.type === basePlan.type)
               return {
                    ...basePlan,
                    discountPercentage: apiDiscount?.isActive ? apiDiscount.discountPercentage : 0,
                    isActive: apiDiscount?.isActive ?? true
               }
          })
     }, [discounts, basePlans])

     const getFinalPrice = useCallback(
          (plan) => {
               if (!plan) return '0.00'

               // Special case for pre-configured plans
               if (isPreConfigured && preConfiguredPrice > 0) {
                    // We already calculated the correct price (USD or INR) in preConfiguredPrice
                    return preConfiguredPrice.toFixed(2)
               }

               // Normal calculation for regular plans
               const monthlyPrice = totalPrice
               const totalForPeriod = monthlyPrice * plan.months
               let finalPrice = totalForPeriod
               if (plan.discountPercentage > 0) {
                    finalPrice *= 1 - plan.discountPercentage / 100
               }
               if (plan.type === 'MONTHLY' && appliedCoupon) {
                    finalPrice *= 1 - appliedCoupon.discountPercentage / 100
               }
               return finalPrice.toFixed(2)
          },
          [totalPrice, appliedCoupon, isPreConfigured, preConfiguredPrice]
     )

     useEffect(() => {
          const selectedPlan = plans.find((p) => p.type === selectedBillingCycle)
          if (selectedPlan) {
               // For pre-configured plans, we've already set the price
               if (!isPreConfigured && !isFromSubscription) {
                    const newPrice = getFinalPrice(selectedPlan)
                    if (newPrice !== calculatedPrice.toFixed(2)) {
                         setCalculatedPrice(Number(newPrice))
                         updateTotalPrice(Number(newPrice))
                    }
               }
          }
     }, [
          totalPrice,
          selectedBillingCycle,
          appliedCoupon,
          plans,
          getFinalPrice,
          calculatedPrice,
          updateTotalPrice,
          isPreConfigured,
          isFromSubscription
     ])

     const handleApplyCoupon = useCallback(async () => {
          if (selectedBillingCycle !== 'MONTHLY') {
               toast.error('Coupons can only be applied to the Monthly plan.')
               return
          }
          const isValid = await validateCoupon(couponCode)
          if (isValid) {
               toast.success(`Coupon ${couponCode} applied successfully!`)

               // After applying coupon, recalculate price
               if (isPreConfigured && preConfiguredPrice > 0 && appliedCoupon) {
                    const discountedPrice = preConfiguredPrice * (1 - appliedCoupon.discountPercentage / 100)
                    setCalculatedPrice(discountedPrice)
                    updateTotalPrice(discountedPrice)
               }
          } else {
               toast.error('Please enter a valid coupon.')
          }
     }, [selectedBillingCycle, couponCode, validateCoupon, isPreConfigured, preConfiguredPrice, appliedCoupon, updateTotalPrice])

     const handlePlanSelect = useCallback(
          (plan) => {
               // If pre-configured, don't allow plan changes
               if (isPreConfigured && plan.type !== 'MONTHLY') {
                    toast.error('Pre-configured plans are only available with monthly billing.')
                    return
               }

               if (plan?.type) {
                    setSelectedBillingCycle(plan.type)
                    updateFormData('billingCycle', plan.type)
               }
               setIsExploding(true)
          },
          [setSelectedBillingCycle, isPreConfigured, updateFormData]
     )

     const handleStartNewCampaign = useCallback(async () => {
          if (hasNoActivities && !isPreConfigured) return
          setLoading(true)
          setShowProposalLoader(true)

          try {
               if (user) {
                    // Check if in edit mode
                    const urlParams = new URLSearchParams(location.search)
                    const projectId = urlParams.get('projectId')
                    const isEditMode = urlParams.get('edit') === 'true' && projectId

                    // Ensure we have all required fields
                    const projectData = {
                         ...formData,
                         billingCycle: formData.billingCycle || 'MONTHLY'
                    }

                    if (isEditMode) {
                         // Edit mode: UPDATE existing project
                         const updatedProject = await api.put(`/api/v1/projects/${projectId}`, projectData)
                         if (updatedProject.data.success) {
                              toast.success('Project updated successfully!')
                              removeActivities()
                              clearFormData()
                              navigate(`/campaign/${projectId}`)
                         } else {
                              toast.error(updatedProject.data.message)
                         }
                    } else {
                         // Normal mode: CREATE new project
                         const createdProject = await api.post('/api/v1/projects', projectData)
                         if (createdProject.data.success) {
                              toast.success(createdProject.data.message)
                              removeActivities()
                              clearFormData()
                              navigate(`/campaign/${createdProject.data.data._id}`)
                         } else {
                              toast.error(createdProject.data.message)
                         }
                    }
               } else {
                    // Add delay to show the loader animation
                    await new Promise((resolve) => setTimeout(resolve, 2500))
                    navigate('/auth/signup?redirectTo=campaign')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'An error occurred')
          } finally {
               setLoading(false)
               setShowProposalLoader(false)
          }
     }, [user, api, formData, location, navigate, hasNoActivities, removeActivities, isPreConfigured])

     const handleCheckout = useCallback(async () => {
          if (hasNoActivities && !isPreConfigured) return
          setCheckoutLoading(true)
          setShowCheckoutLoader(true)

          try {
               if (user) {
                    // Check if in edit mode
                    const urlParams = new URLSearchParams(location.search)
                    const projectId = urlParams.get('projectId')
                    const isEditMode = urlParams.get('edit') === 'true' && projectId

                    // Ensure we have all required fields
                    const projectData = {
                         ...formData,
                         billingCycle: formData.billingCycle || 'MONTHLY'
                    }

                    if (isEditMode) {
                         // Edit mode: UPDATE existing project
                         const updatedProject = await api.put(`/api/v1/projects/${projectId}`, projectData)
                         if (updatedProject.data.success) {
                              toast.success('Project updated successfully!')

                              // Create checkout session with existing projectId
                              const paymentResponse = await api.post(`/api/v1/create-checkout-session/${projectId}`)
                              if (paymentResponse.data.success) {
                                   removeActivities()
                                   clearFormData()
                                   window.location.href = paymentResponse.data.data.url
                              } else {
                                   toast.error('Failed to create checkout session')
                              }
                         } else {
                              toast.error('Failed to update project!')
                         }
                    } else {
                         // Normal mode: CREATE new project
                         const createdProject = await api.post('/api/v1/projects', projectData)
                         if (createdProject.data.success) {
                              toast.success('Project created successfully!')

                              const paymentResponse = await api.post(`/api/v1/create-checkout-session/${createdProject.data.data._id}`)
                              if (paymentResponse.data.success) {
                                   removeActivities()
                                   clearFormData()
                                   window.location.href = paymentResponse.data.data.url
                              } else {
                                   toast.error('Failed to create checkout session')
                              }
                         } else {
                              toast.error('Failed to create project!')
                         }
                    }
               } else {
                    navigate('/auth/signup?redirectTo=checkout')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'An error occurred')
          } finally {
               setCheckoutLoading(false)
               setShowCheckoutLoader(false)
          }
     }, [user, api, formData, location, navigate, hasNoActivities, removeActivities, clearFormData, isPreConfigured])

     // Get the selected pre-configured service name for the header
     const preConfiguredServiceName = useMemo(() => {
          if (isPreConfigured && formData.preConfiguredService) {
               const selectedService = servicesList.find((service) => service._id === formData.preConfiguredService)
               return selectedService?.name || 'Pre-Configured Growth Plan'
          }
          return 'Summary of Activities'
     }, [isPreConfigured, formData.preConfiguredService, servicesList])

     // Main Return - Conditional Rendering
     return (
          <>
               {isMobile ? (
                    <MobileLayout
                         selectedBillingCycle={selectedBillingCycle}
                         plans={plans}
                         getFinalPrice={getFinalPrice}
                         isFromSubscription={isFromSubscription}
                         isPreConfigured={isPreConfigured}
                         handlePlanSelect={handlePlanSelect}
                         currency={currency}
                         currencySymbol={currencySymbol}
                         couponCode={couponCode}
                         setCouponCode={setCouponCode}
                         handleApplyCoupon={handleApplyCoupon}
                         appliedCoupon={appliedCoupon}
                         wantTrial={wantTrial}
                         handleTrialChange={handleTrialChange}
                         handleStartNewCampaign={handleStartNewCampaign}
                         hasNoActivities={hasNoActivities}
                         loading={loading}
                         handleCheckout={handleCheckout}
                         checkoutLoading={checkoutLoading}
                    />
               ) : (
                    <DesktopLayout
                         selectedBillingCycle={selectedBillingCycle}
                         plans={plans}
                         getFinalPrice={getFinalPrice}
                         isFromSubscription={isFromSubscription}
                         isPreConfigured={isPreConfigured}
                         preConfiguredServiceName={preConfiguredServiceName}
                         handlePlanSelect={handlePlanSelect}
                         currency={currency}
                         currencySymbol={currencySymbol}
                         couponCode={couponCode}
                         setCouponCode={setCouponCode}
                         handleApplyCoupon={handleApplyCoupon}
                         appliedCoupon={appliedCoupon}
                         wantTrial={wantTrial}
                         handleTrialChange={handleTrialChange}
                         handleStartNewCampaign={handleStartNewCampaign}
                         hasNoActivities={hasNoActivities}
                         loading={loading}
                         handleCheckout={handleCheckout}
                         checkoutLoading={checkoutLoading}
                    />
               )}

               {/* Working Progressive Loaders */}
               <ProgressiveLoader
                    isLoading={showCheckoutLoader && checkoutLoading}
                    type="checkout"
               />
               <ProgressiveLoader
                    isLoading={showProposalLoader && loading}
                    type="proposal"
               />

               {/* Confetti Effect */}
               {isExploding && (
                    <ConfettiExplosion
                         className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                         onComplete={() => setIsExploding(false)}
                    />
               )}
          </>
     )
}
