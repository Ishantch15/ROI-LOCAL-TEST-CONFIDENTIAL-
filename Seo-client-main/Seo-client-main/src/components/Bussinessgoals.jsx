import { useEffect } from 'react'

const BusinessGoals = () => {
     useEffect(() => {
          // This ensures the section is available for the Table of Contents to link to
     }, [])

     const gradientStyle = {
          background:
               'linear-gradient(to top right, transparent, white, rgba(255, 228, 196, 0.1)), ' +
               'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937' // text-gray-800
     }

     return (
          <div
               style={gradientStyle}
               id="business-goals"
               className="md:min-h-screen flex flex-col">
               {/* Responsive Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-3 sm:py-6 flex justify-between items-center">
                    <div className="flex items-center">
                         <svg
                              width="28"
                              height="28"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              className="mr-4">
                              <path
                                   d="M5 12H19M19 12L13 6M19 12L13 18"
                                   stroke="currentColor"
                                   strokeWidth="2"
                                   strokeLinecap="round"
                                   strokeLinejoin="round"
                              />
                         </svg>
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">PROJECT SCOPE</h2>
                    </div>
               </div>

               {/* Responsive Title */}
               <div className="px-4 sm:px-8 pb-3 sm:pb-6">
                    <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 leading-tight">
                         YOUR BUSINESS GOALS &<br />
                         STRATEGIC FOCUS
                    </h1>
               </div>

               {/* Responsive Main content - Mobile-first layout */}
               <div className="flex flex-col md:flex-row px-4 sm:px-8 gap-4 sm:gap-8 mb-4 sm:mb-8">
                    {/* Image - First on mobile, left on desktop */}
                    <div className="md:w-1/2">
                         <img
                              src="/goals.png"
                              alt="Business team analyzing graphs and charts"
                              className="w-full h-48 sm:h-full max-h-[500px] rounded-3xl object-cover"
                         />
                    </div>

                    {/* Goals content - Second on mobile, right on desktop */}
                    <div className="md:w-1/2">
                         <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-8">YOUR GOALS :</h2>

                         {/* Responsive numbered goals */}
                         <div className="flex flex-col space-y-4 sm:space-y-8 mb-6 sm:mb-10">
                              {/* Goal 1 */}
                              <div className="flex items-center">
                                   <div className="w-8 sm:w-12 h-8 sm:h-12 rounded-full bg-orange-500 flex items-center justify-center text-white text-lg sm:text-xl font-bold mr-3 sm:mr-4">
                                        1
                                   </div>
                                   <p className="text-gray-700 text-base sm:text-xl">Increase Qualified Organic Traffic</p>
                              </div>

                              {/* Goal 2 */}
                              <div className="flex items-center">
                                   <div className="w-8 sm:w-12 h-8 sm:h-12 rounded-full bg-orange-500 flex items-center justify-center text-white text-lg sm:text-xl font-bold mr-3 sm:mr-4">
                                        2
                                   </div>
                                   <p className="text-gray-700 text-base sm:text-xl">Boost Organic Conversions & Revenue</p>
                              </div>

                              {/* Goal 3 */}
                              <div className="flex items-center">
                                   <div className="w-8 sm:w-12 h-8 sm:h-12 rounded-full bg-orange-500 flex items-center justify-center text-white text-lg sm:text-xl font-bold mr-3 sm:mr-4">
                                        3
                                   </div>
                                   <p className="text-gray-700 text-base sm:text-xl">Strengthen Domain Authority & Topical Relevance</p>
                              </div>
                         </div>

                         {/* Strategic Focus section */}
                         <div className="mt-4 sm:mt-8">
                              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-4">STRATEGIC FOCUS</h2>
                              <p className="text-gray-700 text-base sm:text-xl">
                                   Based on your selected SEO priorities, this proposal outlines a clear plan to reach these goals while staying
                                   aligned with your brand, industry, and audience expectations.
                              </p>
                         </div>
                    </div>
               </div>

               {/* Commented footer for future use
               <div className="px-4 sm:px-6 md:px-8 mt-auto">
                    <div className="flex justify-end mt-4 sm:mt-6 md:mt-8">
                         <span className="text-gray-500 text-xs sm:text-sm">Page 004</span>
                    </div>
               </div>
               */}
          </div>
     )
}

export default BusinessGoals
