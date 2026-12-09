import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'

const AboutUs = () => {
     const stats = [
          { value: '187%', label: 'Average Traffic Increase' },
          { value: '42%', label: 'Conversion Rate Improvement' },
          { value: '320%', label: 'Return on Investment' },
          { value: '94%', label: 'Client Retention Rate' }
     ]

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
               id="about"
               className="md:min-h-screen flex flex-col">
               {/* Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">ABOUT US</h2>
                    </div>
               </div>

               {/* Main content */}
               <div className="flex-grow px-4 sm:px-8">
                    <h1 className="text-3xl sm:text-5xl ml-4 sm:ml-20 font-bold text-gray-900 mb-6 sm:mb-10">ABOUT OUR EXPERTISE</h1>

                    {/* Image and stats section */}
                    <div className="flex flex-col md:flex-row gap-6 sm:gap-10 mb-8 sm:mb-12">
                         {/* Left side - Image */}
                         <div className="md:w-3/6 ml-4 sm:ml-20">
                              <img
                                   src="/20.png"
                                   alt="Business professionals in conversation"
                                   className="w-full h-auto rounded-3xl shadow-sm object-cover"
                              />
                         </div>

                         {/* Right side - Stats */}
                         <div className="md:w-2/5">
                              <div className="space-y-4 sm:space-y-6 ml-4 sm:ml-20">
                                   {stats.map((stat, index) => (
                                        <div
                                             key={index}
                                             className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border-l-4 border-orange-500">
                                             <h3 className="text-2xl sm:text-3xl font-bold text-orange-500 mb-1">{stat.value}</h3>
                                             <p className="text-gray-600 text-sm sm:text-base">{stat.label}</p>
                                        </div>
                                   ))}
                              </div>
                         </div>
                    </div>

                    {/* Description text */}
                    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm mb-6 sm:mb-10">
                         <p className="text-gray-900 text-center text-lg sm:text-xl">
                              We are not your typical SEO company — and we are proud of that. No vague strategies. No bloated reports. No smoke and
                              mirrors. Just real work, real people, and real results.
                         </p>
                    </div>

                    {/* Mission and Values */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-10">
                         {/* Mission */}
                         <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-2xl border-2 border-gray-200 hover:shadow-3xl transition-shadow">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">OUR MISSION</h3>
                              <p className="text-gray-700 text-sm sm:text-base">
                                   To make world-class SEO accessible, transparent, and tailored — for businesses that want to grow without the
                                   gimmicks.
                              </p>
                         </div>

                         {/* Values */}
                         <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-2xl border-2 border-gray-200 hover:shadow-3xl transition-shadow">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">OUR VALUES</h3>
                              <p className="text-gray-700 text-sm sm:text-base">
                                   We believe in transparency, results-driven strategies, and building lasting partnerships that help your business
                                   thrive in the digital landscape.
                              </p>
                         </div>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="px-8 mt-auto">
        <div className="flex justify-end mt-8 mb-6">
          <span className="text-gray-500 text-sm">Page 009</span>
        </div>
      </div> */}
          </div>
     )
}

export default AboutUs
