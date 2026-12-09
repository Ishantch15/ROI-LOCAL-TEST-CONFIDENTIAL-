import { ArrowRight } from 'lucide-react'
import { useEffect } from 'react'

const gradientStyle = {
     background:
          'linear-gradient(to top left, transparent, white, rgba(255, 228, 196, 0.3)), ' +
          'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.3))',
     position: 'relative',
     color: '#1f2937' // text-gray-800
}

const Introduction = () => {
     useEffect(() => {
          // This ensures the section is available for the Table of Contents to link to
          // No need to call addSection here since it's already in the initial list
     }, [])

     return (
          <div
               style={gradientStyle}
               id="introduction"
               className="py-3 sm:py-4 md:py-6 md:min-h-screen flex flex-col">
               {/* Header with logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center relative z-10">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">INTRODUCTION</h2>
                    </div>
               </div>

               {/* Responsive Main content */}
               <div className="px-4 sm:px-6 md:px-8 flex flex-col lg:flex-row gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                    {/* Left side - Text content */}
                    <div className="lg:w-1/2 flex flex-col justify-center order-2 lg:order-1">
                         <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl ml-2 sm:ml-4 md:ml-6 font-bold text-gray-900 mb-3 sm:mb-4 md:mb-6 lg:mb-8 leading-tight">
                              EXECUTIVE SUMMARY
                         </h1>

                         <div className="p-2 sm:p-3 md:p-4 lg:p-6 rounded-xl bg-white/30 backdrop-blur-sm shadow-sm">
                              <p className="text-gray-900 text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed">
                                   This strategy is built around your business goals and the SEO activities you&apos;ve selected — each one chosen for
                                   its measurable impact. With ROI Spectrum, you get real results powered by clear actions, transparent data, and
                                   quality-driven execution.
                              </p>
                         </div>
                    </div>

                    {/* Right side - Responsive Image */}
                    <div className="lg:w-1/2 order-1 lg:order-2">
                         <div className="relative group">
                              <img
                                   src="/intro.png"
                                   alt="Business team reviewing documents"
                                   className="w-full h-40 sm:h-48 md:h-64 lg:h-full lg:max-h-[500px] rounded-2xl sm:rounded-3xl object-cover shadow-lg transform transition-transform duration-300 group-hover:scale-[1.02]"
                              />

                              {/* Mobile overlay for better visual appeal */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent rounded-2xl sm:rounded-3xl pointer-events-none lg:hidden"></div>
                         </div>
                    </div>
               </div>

               {/* Commented footer section for future use
               <div className="px-4 sm:px-6 md:px-8 mt-auto">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
                         <div className="flex items-center">
                              <span className="mr-2">🌐</span>
                              <a href="https://roispectrum.com/" className="text-blue-500 hover:underline text-xs sm:text-sm break-all">
                                   https://roispectrum.com/
                              </a>
                         </div>
                         <span className="text-gray-500 text-xs sm:text-sm">Page 003</span>
                    </div>
               </div>
               */}
          </div>
     )
}

export default Introduction
