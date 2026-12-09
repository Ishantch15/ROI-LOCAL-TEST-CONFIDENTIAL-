import { ArrowRight } from 'lucide-react'
import { useEffect } from 'react'

const MeasurementAndInvestment = () => {
     useEffect(() => {
          // This ensures the section is available for the Table of Contents to link to
     }, [])

     const gradientStyle = {
          background:
               'linear-gradient(to top left, transparent, white, rgba(255, 228, 196, 0.3)), ' +
               'linear-gradient(to bottom right, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937' // text-gray-800
     }

     return (
          <div
               style={gradientStyle}
               id="investment"
               className="md:min-h-screen flex flex-col relative overflow-hidden">
               {/* Header with logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center relative z-10">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">MEASUREMENT</h2>
                    </div>
               </div>

               {/* Main content with side-by-side layout */}
               <div className="flex-grow flex flex-col">
                    {/* Measurement & Success Criteria Section */}
                    <div className="px-4 sm:px-8 mb-8 sm:mb-16 relative z-10">
                         <div className="flex flex-col md:flex-row gap-4 sm:gap-8">
                              {/* Left side - Title and content */}
                              <div className="md:w-1/2">
                                   <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4 sm:mb-8">
                                        MEASUREMENT
                                        <br />& SUCCESS CRITERIA
                                   </h1>

                                   <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm">
                                        <p className="text-gray-700 text-lg sm:text-xl mb-3 sm:mb-4">We track what matters most:</p>

                                        <ul className="list-disc pl-5 text-base sm:text-lg mb-4 sm:mb-6 space-y-2">
                                             <li className="text-gray-700">Organic traffic growth</li>
                                             <li className="text-gray-700">Keyword ranking movement</li>
                                             <li className="text-gray-700">Page engagement and lead conversions</li>
                                             <li className="text-gray-700">Overall ROI from organic search</li>
                                        </ul>

                                        <p className="text-gray-800 text-base sm:text-lg">
                                             Transparent dashboards and monthly reports keep you in control and in the know.
                                        </p>
                                   </div>
                              </div>

                              {/* Right side - Stats visualization */}
                              <div className="md:w-1/2 flex items-center justify-center">
                                   <div className="w-full max-w-md">
                                        <div className="space-y-4 sm:space-y-6">
                                             {/* Growth stat */}
                                             <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border-l-4 border-orange-500">
                                                  <p className="text-3xl sm:text-4xl font-bold text-orange-500 mb-1">187%</p>
                                                  <p className="text-gray-600 text-sm sm:text-base">Average Traffic Increase</p>
                                             </div>

                                             {/* Conversion stat */}
                                             <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border-l-4 border-orange-500">
                                                  <p className="text-3xl sm:text-4xl font-bold text-orange-500 mb-1">42%</p>
                                                  <p className="text-gray-600 text-sm sm:text-base">Conversion Rate Improvement</p>
                                             </div>

                                             {/* ROI stat */}
                                             <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border-l-4 border-orange-500">
                                                  <p className="text-3xl sm:text-4xl font-bold text-orange-500 mb-1">320%</p>
                                                  <p className="text-gray-600 text-sm sm:text-base">Return on Investment</p>
                                             </div>
                                        </div>
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="px-8 mt-auto">
        <div className="flex justify-end mt-8">
          <span className="text-gray-500 text-sm">Page 007</span>
        </div>
      </div> */}
          </div>
     )
}

export default MeasurementAndInvestment
