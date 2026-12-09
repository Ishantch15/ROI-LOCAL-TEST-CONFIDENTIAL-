import { useState, useEffect } from 'react'

const TableOfContents = () => {
     const [contents, setContents] = useState([
          { id: 'domain', title: 'Current Website Performance', page: 3 },

          { id: 'introduction', title: 'Introduction', page: 4 },
          { id: 'business-goals', title: 'Your Business Goals & Strategic Focus', page: 5 },
          { id: 'seo-activities', title: 'Selected SEO Activities', page: 6 },
          { id: 'timeline', title: 'Timeline and Milestones', page: 7 },
          { id: 'investment', title: 'Measurement & Success Criteria', page: 8 },
          { id: 'why-roi', title: 'Why Brands Choose ROI Spectrum', page: 9 },
          { id: 'testimonials', title: 'Client Testimonials', page: 10 },
          { id: 'case-study', title: 'Case Study', page: 11 },
          { id: 'about', title: 'About Us', page: 12 },
          { id: 'conclusion', title: 'Conclusion and Next Steps', page: 13 }
     ])

     const gradientStyle = {
          background:
               'linear-gradient(to top right, transparent, white, rgba(255, 228, 196, 0.3)), ' +
               'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937' // text-gray-800
     }

     // Function to add a new section to the table of contents
     const addSection = (newSection) => {
          setContents([...contents, newSection])
     }

     // Make addSection available to parent components
     useEffect(() => {
          // Expose the addSection function to the window object so it can be called from anywhere
          window.tocFunctions = {
               addSection: addSection
          }

          return () => {
               // Clean up when component unmounts
               delete window.tocFunctions
          }
     }, [])

     // Function to scroll to a specific section
     const scrollToSection = (sectionId) => {
          const section = document.getElementById(sectionId)
          if (section) {
               section.scrollIntoView({ behavior: 'smooth' })
          }
     }

     return (
          <div
               style={gradientStyle}
               className="max-w-full mx-auto p-4 sm:p-6 md:p-8 lg:p-12 xl:px-28">
               {/* Responsive heading */}
               <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 sm:mb-8 md:mb-10 lg:mb-14 text-center sm:text-left">
                    TABLE OF CONTENTS
               </h1>

               {/* Responsive content list */}
               <div className="space-y-3 sm:space-y-4 md:space-y-5">
                    {contents.map((item, index) => (
                         <div
                              key={index}
                              className="border-b border-gray-200 pb-3 sm:pb-4 md:pb-5 cursor-pointer transition-all duration-200 hover:bg-white/50 hover:shadow-sm rounded-lg p-2 sm:p-3 md:p-4 -m-2 sm:-m-3 md:-m-4"
                              onClick={() => scrollToSection(item.id)}>
                              <div className="flex items-center justify-between">
                                   <div className="flex items-center flex-1 min-w-0">
                                        {/* Responsive SVG icon */}
                                        <svg
                                             width="20"
                                             height="20"
                                             viewBox="0 0 24 24"
                                             fill="none"
                                             xmlns="http://www.w3.org/2000/svg"
                                             className="mr-2 sm:mr-3 md:mr-4 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-orange-500">
                                             <path
                                                  d="M5 12H19M19 12L13 6M19 12L13 18"
                                                  stroke="currentColor"
                                                  strokeWidth="2"
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                             />
                                        </svg>
                                        {/* Responsive title with better mobile typography */}
                                        <h2 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-gray-900 leading-tight break-words">
                                             {item.title}
                                        </h2>
                                   </div>

                                   {/* Optional page number - hidden on very small screens */}
                                   <span className="hidden sm:inline-block text-gray-500 text-xs sm:text-sm ml-2 flex-shrink-0">
                                        Page {item.page}
                                   </span>
                              </div>
                         </div>
                    ))}
               </div>

               {/* Mobile-friendly note */}
               <div className="mt-6 sm:mt-8 md:mt-10 p-3 sm:p-4 bg-orange-50 border border-orange-200 rounded-lg sm:hidden">
                    <p className="text-xs text-orange-700 text-center">📱 Tap any section to navigate instantly</p>
               </div>
          </div>
     )
}

export default TableOfContents
