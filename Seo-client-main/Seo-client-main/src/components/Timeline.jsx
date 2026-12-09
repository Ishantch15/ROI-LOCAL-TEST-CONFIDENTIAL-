import { useEffect } from 'react'

const Timeline = () => {
     const timelineData = [
          {
               week: 'WEEK 1-2',
               focus: 'Setup + Strategy',
               deliveries: 'Audit, keyword map, baseline metrics'
          },
          {
               week: 'WEEK 3-6',
               focus: 'Optimization Begins',
               deliveries: 'On-page fixes, quick wins'
          },
          {
               week: 'WEEK 7-10',
               focus: 'Authority Building',
               deliveries: 'Link outreach, competitor countermeasures'
          },
          {
               week: 'ONGOING',
               focus: 'Reporting & Refinement',
               deliveries: 'Results review, strategy adjustment'
          }
     ]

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
               id="timeline"
               className="md:min-h-screen flex flex-col">
               {/* Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center">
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
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">PROJECT TIMELINE</h2>
                    </div>
               </div>

               {/* Responsive Main content */}
               <div className="px-4 sm:px-6 md:px-8 pb-3 sm:pb-4 md:pb-6">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-center font-bold text-gray-900 mb-6 sm:mb-8 md:mb-10 lg:mb-12 leading-tight">
                         EXECUTION TIMELINE
                    </h1>

                    {/* Mobile Timeline Cards - Stack vertically on mobile */}
                    <div className="block md:hidden space-y-4 mb-6">
                         {timelineData.map((item, index) => (
                              <div
                                   key={index}
                                   className="bg-white rounded-2xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
                                   <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                             <span className="text-orange-500 font-bold text-lg bg-orange-50 px-3 py-1 rounded-full">
                                                  {item.week}
                                             </span>
                                             <span className="text-xs text-gray-500">#{index + 1}</span>
                                        </div>
                                        <div>
                                             <h3 className="font-bold text-gray-900 text-lg mb-1">{item.focus}</h3>
                                             <p className="text-gray-700 text-sm leading-relaxed">{item.deliveries}</p>
                                        </div>
                                   </div>
                              </div>
                         ))}
                    </div>

                    {/* Desktop Timeline Table - Hidden on mobile */}
                    <div className="hidden md:block mb-8 flex justify-center">
                         <div className="w-full mx-auto max-w-5xl">
                              <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border-2 border-gray-300">
                                   {/* Responsive Table headers */}
                                   <div className="grid grid-cols-3 bg-gray-50 rounded-t-lg">
                                        <div className="p-3 sm:p-4 font-bold text-gray-900 text-base sm:text-lg md:text-xl border-r border-gray-300">
                                             WEEK
                                        </div>
                                        <div className="p-3 sm:p-4 font-bold text-gray-900 text-base sm:text-lg md:text-xl border-r border-gray-300">
                                             FOCUS
                                        </div>
                                        <div className="p-3 sm:p-4 font-bold text-base sm:text-lg md:text-xl text-gray-900">KEY DELIVERIES</div>
                                   </div>

                                   {/* Responsive Table rows */}
                                   {timelineData.map((item, index) => (
                                        <div
                                             key={index}
                                             className={`grid grid-cols-3 ${index < timelineData.length - 1 ? 'border-b' : ''} border-gray-300 hover:bg-gray-50 transition-colors duration-200`}>
                                             <div className="p-3 sm:p-4 text-orange-500 font-semibold border-r text-base sm:text-lg md:text-xl border-gray-300">
                                                  {item.week}
                                             </div>
                                             <div className="p-3 sm:p-4 font-semibold text-gray-800 text-base sm:text-lg md:text-xl border-r border-gray-300">
                                                  {item.focus}
                                             </div>
                                             <div className="p-3 sm:p-4 text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed">
                                                  {item.deliveries}
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         </div>
                    </div>

                    {/* Mobile progress indicator */}
                    <div className="block md:hidden">
                         <div className="flex justify-center space-x-2">
                              {timelineData.map((_, index) => (
                                   <div
                                        key={index}
                                        className="w-2 h-2 rounded-full bg-orange-300"></div>
                              ))}
                         </div>
                         <p className="text-center text-xs text-gray-500 mt-2">4 Phase Timeline</p>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="px-8 mt-auto">
        <div className="flex justify-end mt-8">
          <span className="text-gray-500 text-sm">Page 006</span>
        </div>
      </div> */}
          </div>
     )
}

export default Timeline
