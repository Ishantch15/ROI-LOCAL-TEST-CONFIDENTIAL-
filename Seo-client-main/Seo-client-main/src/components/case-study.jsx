'use client'
import { useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

const CaseStudyShowcase = () => {
     const [currentCase, setCurrentCase] = useState(0)

     const caseStudies = [
          {
               tags: ['Organic Growth', 'Keyword Rankings', 'User Engagement'],
               title: 'Driving Local Visibility & Conversions: How SEO Scaled North County Spa in Just 8 Months',
               stats: [
                    { number: '8.2K', description: 'Sessions generated in 8 months' },
                    { number: '15 ', description: 'Keywords ranking in Google Top 10' },
                    { number: '5.8K', description: ' Engaged sessions with 70%+ engagement rate' }
               ],
               buttonText: 'Case Study',
               imageUrl: 'https://res.cloudinary.com/dbjcqykzz/image/upload/v1763701491/NCS_tcnqo9.png',
               videoThumbnail: 'the healthy Mummy',
               link: 'https://roispectrum.com/blogs/north-county-spa-8-month-seo-case-study'
          },
          {
               tags: ['Commercial Cleaning', ' Facility Management', 'Workplace Hygiene'],
               title: 'Transforming Workplace Hygiene and Enhancing Client Experience Through Professional Cleaning Solutions',
               stats: [
                    { number: '66.52%', description: 'Engagement rate' },
                    { number: '1.7K', description: 'Conversions' },
                    { number: '65.5K', description: 'Sessions' }
               ],
               buttonText: 'Case Study',
               imageUrl: 'https://res.cloudinary.com/dbjcqykzz/image/upload/v1763701515/MCA_3_qrnzxy.png',
               videoThumbnail: 'SecureBank Pro',
               link: 'https://roispectrum.com/blogs/mca-group-commercial-cleaning-toronto-gta'
          },
          {
               tags: ['Local SEO', 'User Engagement ', 'Booking Optimization'],
               title: 'How Energy Men Spa (NYC) Boosted Organic Traffic & Bookings with Targeted SEO',
               stats: [
                    { number: '24.6K', description: 'organic clicks' },
                    { number: '37.1K', description: 'sessions, 51.9% engagement' },
                    { number: '11.9K', description: 'sessions on top service page' }
               ],
               buttonText: 'Case Study',
               imageUrl: 'https://res.cloudinary.com/dbjcqykzz/image/upload/v1763701535/EMS_1_izr1gy.png',
               videoThumbnail: 'HealthConnect Plus',
               link: 'https://roispectrum.com/blogs/energy-men-spa-nyc-seo-case-study'
          }
     ]

     const nextCase = () => {
          if (currentCase < caseStudies.length - 1) {
               setCurrentCase((prev) => prev + 1)
          }
     }

     const prevCase = () => {
          if (currentCase > 0) {
               setCurrentCase((prev) => prev - 1)
          }
     }

     const currentStudy = caseStudies[currentCase]

     return (
          <div
               id="case-study"
               className="py-2 sm:py-8 md:py-12 lg:py-2 px-3 sm:px-4 md:px-6 lg:mb-20 mb-12">
               {/* Header with logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center relative z-10">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">CASE STUDY</h2>
                    </div>
               </div>
               <div className="max-w-7xl mx-auto">
                    {/* Main Heading and Description */}
                    <div className="text-center mb-8 sm:mb-8 md:mb-12 lg:mb-4">
                         <h2 className="text-3xl px-8 sm:px-0 sm:text-3xl md:text-4xl lg:text-5xl font-semibold mb-6 sm:mb-8 text-center text-black drop-shadow-sm">
                              Proven SEO Case Studies That
                              <br /> <span className="bg-[#ea7227] bg-clip-text text-transparent "> Deliver Real ROI</span>
                         </h2>
                         <p className="text-sm sm:text-lg md:text-lg max-w-5xl mx-auto lg:text-xl text-gray-800 mt-4 sm:mt-4 lg:mt-0 px-4 leading-relaxed">
                              Discover how businesses like yours cut costs, boosted traffic, and doubled conversions with our data-driven SEO
                              strategies. Each case study showcases measurable results and transparent growth.
                         </p>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-center md:justify-end mb-4 sm:mb-6 lg:mb-6 px-2 md:mr-15">
                         <div className="flex gap-2 sm:gap-3">
                              <button
                                   onClick={prevCase}
                                   disabled={currentCase === 0}
                                   className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${
                                        currentCase === 0
                                             ? 'border-orange-500 bg-orange-500 cursor-not-allowed'
                                             : 'border-orange-500 bg-[#ea7227] hover:border-orange-500 hover:text-white'
                                   }`}>
                                   <ChevronLeft
                                        size={16}
                                        className={`sm:w-4 sm:h-4 md:w-5 md:h-5 ${currentCase === 0 ? 'text-white' : 'text-white'}`}
                                   />
                              </button>
                              <button
                                   onClick={nextCase}
                                   disabled={currentCase === caseStudies.length - 1}
                                   className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${
                                        currentCase === caseStudies.length - 1
                                             ? 'border-orange-500 bg-orange-500 cursor-not-allowed'
                                             : 'border-orange-500 bg-[#ea7227] hover:border-orange-500 hover:text-white'
                                   }`}>
                                   <ChevronRight
                                        size={16}
                                        className={`sm:w-4 sm:h-4 md:w-5 md:h-5 ${currentCase === caseStudies.length - 1 ? 'text-white' : 'text-white'}`}
                                   />
                              </button>
                         </div>
                    </div>

                    {/* Case Study Card */}
                    <div className="bg-white max-w-7xl h-fit rounded-2xl sm:rounded-3xl border-2 overflow-hidden mx-auto">
                         <div className="flex flex-col xl:flex-row ">
                              {/* Left Side Content */}
                              <div className="xl:w-1/2 p-6 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-center">
                                   {/* Tags */}
                                   <div className="flex flex-wrap gap-2 sm:gap-2 mb-6 sm:mb-6 md:mb-8 lg:mb-10 -mt-2 sm:-mt-4 md:-mt-6 lg:-mt-3">
                                        {currentStudy.tags.map((tag, index) => (
                                             <span
                                                  key={index}
                                                  className="px-3 sm:px-3 py-1.5 bg-white text-black border-2 border-orange-500 rounded-full text-xs sm:text-sm whitespace-nowrap">
                                                  {tag}
                                             </span>
                                        ))}
                                   </div>

                                   {/* Title */}
                                   <h2 className="text-xl sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-6 sm:mb-6 lg:mb-8 leading-tight">
                                        {currentStudy.title}
                                   </h2>

                                   {/* Stats */}
                                   <div className="grid grid-cols-3 gap-4 sm:gap-4 md:gap-6 lg:gap-6 mb-6 sm:mb-6 lg:mb-8">
                                        {currentStudy.stats.map((stat, index) => (
                                             <div
                                                  key={index}
                                                  className="text-center sm:text-left xl:text-left">
                                                  <div className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold text-orange-500 mb-1">
                                                       {stat.number}
                                                  </div>
                                                  <div className="text-xs sm:text-sm lg:text-base text-gray-600 leading-tight">
                                                       {stat.description}
                                                  </div>
                                             </div>
                                        ))}
                                   </div>

                                   {/* Case Study Button */}
                                   <div className="text-center xl:text-left">
                                        <a
                                             href={currentStudy.link}
                                             target="_blank"
                                             rel="noopener noreferrer"
                                             className="inline-block px-4 sm:px-6 lg:px-8 py-2 lg:py-3 border-2 bg-[#ea7227] text-white rounded-full hover:bg-gray-900 hover:text-white transition-all duration-300 font-medium text-xs sm:text-sm lg:text-base">
                                             {currentStudy.buttonText} →
                                        </a>
                                   </div>
                              </div>

                              {/* Right Side Image */}
                              <div className="xl:w-1/2 p-4 sm:p-4 xl:p-0">
                                   <div className="w-full h-[300px] sm:h-[800px] xl:h-[590px] rounded-2xl sm:rounded-3xl overflow-hidden relative">
                                        <img
                                             key={currentStudy.imageUrl}
                                             src={currentStudy.imageUrl}
                                             alt={currentStudy.videoThumbnail}
                                             className="w-full h-full object-contain"
                                        />

                                        {/* Image Overlay with Title */}
                                        {/* <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 sm:p-4 md:p-6">
                  <h3 className="text-white text-base sm:text-lg md:text-xl lg:text-2xl font-bold">
                    {currentStudy.videoThumbnail}
                  </h3>
                </div> */}
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default CaseStudyShowcase
