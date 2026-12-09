import Services from '@/components/Services'

const SEOActivities = ({ serviceData }) => {
     const gradientStyle = {
          background:
               'linear-gradient(to top left, transparent, white, rgba(255, 228, 196, 0.3)), ' +
               'linear-gradient(to bottom right, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937'
     }

     // ✅ Single source of truth
     const discountExists =
          (serviceData?.billingCycle === 'MONTHLY' && serviceData?.couponDiscountAmount > 0) ||
          (serviceData?.billingCycle !== 'MONTHLY' && serviceData?.planDiscountAmount > 0)

     return (
          <div
               style={gradientStyle}
               id="seo-activities"
               className="py-3 sm:py-4 md:py-6 md:min-h-screen flex flex-col">
               {/* Header */}
               <div className="w-full px-4 sm:px-6 md:px-8 py-2 sm:py-4 md:py-6 flex justify-between items-center">
                    <div className="flex items-center">
                         <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              className="mr-2 sm:mr-3 md:mr-4 w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-orange-500">
                              <path
                                   d="M5 12H19M19 12L13 6M19 12L13 18"
                                   stroke="currentColor"
                                   strokeWidth="2"
                                   strokeLinecap="round"
                                   strokeLinejoin="round"
                              />
                         </svg>
                         <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-orange-500">OUR APPROACH</h2>
                    </div>
               </div>

               {/* Image */}
               <div className="w-full flex justify-center mb-4 sm:mb-6 md:mb-8 px-4 sm:px-6 md:px-8">
                    <div className="relative group w-full sm:w-3/4 max-w-2xl">
                         <img
                              src="/19.png"
                              alt="Team collaborating around a laptop"
                              className="w-full h-40 sm:h-48 md:h-56 lg:h-64 rounded-2xl sm:rounded-3xl object-cover shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                         />
                    </div>
               </div>

               {/* Content */}
               <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 text-center mb-6">SELECTED SEO ACTIVITIES</h1>

                    {/* Cards */}
                    <div className={`flex flex-col md:flex-row gap-4 sm:gap-5 md:gap-6 mb-6 sm:mb-8 ${!discountExists ? 'justify-center' : ''}`}>
                         {/* SEO Card */}
                         <div
                              className={`relative shadow-lg bg-gradient-to-r from-yellow-200 via-yellow-200 to-orange-300 rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300
            ${discountExists ? 'flex-1' : 'w-full md:max-w-xl lg:max-w-lg mx-auto'}`}>
                              <div className="absolute left-0 top-0 w-2 h-full bg-[#c7611d]" />
                              <div className="p-4 sm:p-5 md:p-6 flex flex-col">
                                   <div>
                                        <h2 className="text-lg sm:text-xl font-bold mb-2 text-gray-900">
                                             {serviceData?.isPreConfigured
                                                  ? serviceData.preConfiguredService?.name
                                                  : serviceData?.selectedServices?.[0]?.service?.name || 'SEO'}
                                        </h2>
                                        <p className="text-gray-900 text-sm sm:text-base mb-4 leading-relaxed">
                                             {serviceData?.isPreConfigured
                                                  ? serviceData.preConfiguredService?.description
                                                  : serviceData?.selectedServices?.[0]?.service?.description ||
                                                    'Optimizing your online presence for better search visibility.'}
                                        </p>
                                   </div>

                                   <div className="mt-auto flex justify-between items-center">
                                        <span className="text-2xl sm:text-3xl font-bold text-orange-500">
                                             $
                                             {(serviceData?.isPreConfigured
                                                  ? serviceData.preConfiguredService?.totalAmount
                                                  : serviceData?.totalAmount
                                             )?.toFixed(2)}
                                        </span>
                                        <span className="text-sm text-gray-800">
                                             Billing: {(serviceData?.billingCycle || 'monthly').toLowerCase()}
                                        </span>
                                   </div>
                              </div>
                         </div>

                         {/* Discount Card */}
                         {discountExists && (
                              <div className="relative shadow-lg bg-gradient-to-r from-pink-200 via-pink-200 to-fuchsia-300 rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 flex-1">
                                   <div className="absolute left-0 top-0 w-2 h-full bg-green-500" />
                                   <div className="p-4 sm:p-5 md:p-6 flex flex-col justify-between h-full">
                                        <div>
                                             <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                                                  {serviceData?.billingCycle === 'MONTHLY' ? 'Coupon Discount' : 'Plan Discount'}
                                             </h2>
                                             <p className="text-gray-900 text-sm sm:text-base">You saved money on this plan 🎉</p>
                                        </div>

                                        <span className="text-3xl font-bold text-green-600 mt-4">
                                             $
                                             {serviceData?.billingCycle === 'MONTHLY'
                                                  ? serviceData?.couponDiscountAmount?.toFixed(2)
                                                  : serviceData?.planDiscountAmount?.toFixed(2)}
                                        </span>
                                   </div>
                              </div>
                         )}
                    </div>

                    {/* Services */}
                    {serviceData && (
                         <div
                              id="services-detail"
                              className="mt-8">
                              <Services serviceData={serviceData} />
                         </div>
                    )}
               </div>
          </div>
     )
}

export default SEOActivities
