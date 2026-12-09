import { useEffect } from 'react'
import { ArrowRight, CheckCircle } from 'lucide-react'

const Conclusion = () => {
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

     const nextSteps = [
          'Review our proposal and pricing options',
          'Schedule a kickoff call with our team',
          'Begin your journey to improved SEO performance'
     ]

     return (
          <div
               style={gradientStyle}
               id="conclusion"
               className="md:min-h-screen flex flex-col">
               {/* Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">CONCLUSION AND NEXT STEPS</h2>
                    </div>
               </div>

               {/* Main content */}
               <div className="px-4 sm:px-8 pb-3 sm:pb-6">
                    <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-6 sm:mb-12">LET&apos;S GET STARTED!</h1>

                    {/* Content with image on right */}
                    <div className="flex flex-col md:flex-row gap-6 sm:gap-10 mb-6 sm:mb-12">
                         {/* Left side - Conclusion text */}
                         <div className="md:w-1/2">
                              {/* Text card */}
                              <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm mb-6 sm:mb-8">
                                   <p className="text-gray-800 text-lg sm:text-xl mb-4 sm:mb-6">
                                        We are thrilled at the prospect of working with ROI Spectrum. We believe that our expertise and dedication to
                                        excellence make us the perfect partner for this project. To proceed, please review the pricing options and let
                                        us know your preferred plan.
                                   </p>

                                   <p className="text-gray-800 text-lg sm:text-xl font-medium">
                                        We look forward to creating a digital masterpiece together!
                                   </p>
                              </div>

                              {/* Next steps section */}
                              <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border-l-4 border-orange-500">
                                   <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">Next Steps</h3>
                                   <ul className="space-y-3">
                                        {nextSteps.map((step, index) => (
                                             <li
                                                  key={index}
                                                  className="flex items-start">
                                                  <CheckCircle
                                                       size={20}
                                                       className="text-orange-500 mr-2 flex-shrink-0 mt-1"
                                                  />
                                                  <span className="text-gray-700 text-sm sm:text-base">{step}</span>
                                             </li>
                                        ))}
                                   </ul>
                              </div>
                         </div>

                         {/* Right side - Team image */}
                         <div className="md:w-1/2">
                              <img
                                   src="/21.png"
                                   alt="ROI Spectrum Team"
                                   className="w-full h-auto rounded-3xl shadow-sm object-cover"
                              />
                         </div>
                    </div>

                    {/* Call to action */}
                    <div className="max-w-3xl mx-auto bg-orange-50 p-4 sm:p-6 rounded-3xl shadow-sm border border-orange-200 text-center mb-6 sm:mb-10">
                         <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Ready to transform your online presence?</h3>
                         <p className="text-gray-700 text-base sm:text-lg">
                              Contact us today at <span className="text-orange-500 font-medium">growth@roispectrum.com</span> or call{' '}
                              <span className="text-orange-500 font-medium">+1 778 946 0283</span>
                         </p>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="px-8 mt-auto">
        <div className="flex justify-end mt-8 mb-6">
          <span className="text-gray-500 text-sm">Page 011</span>
        </div>
      </div> */}
          </div>
     )
}

export default Conclusion
