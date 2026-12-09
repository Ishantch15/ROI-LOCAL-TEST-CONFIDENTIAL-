import { useEffect } from 'react'
import { ArrowRight, Quote } from 'lucide-react'

const Testimonials = () => {
     const testimonials = [
          {
               text: 'The team has been excellent especially Zeeshan he has done a wonderful job on my website and when I published it I had a lot of queries of who had done this beautiful informative & user friendly web site.',
               author: 'Celine Crasto',
               avatar: 'C'
          },
          {
               text: "Very happy with the service and final product. ROI Spectrum we're very patient with me and accommodated all my requests. Looking forward to continuing the relationship.",
               author: 'Simon Kerr',
               avatar: 'S'
          },
          {
               text: 'Good communication and fast reply excellent service. I recommend everyone. Thanks for your excellent service.',
               author: 'Selvi Rajain',
               avatar: 'S'
          },
          {
               text: 'Great to work with from start to finish. Will be working with the again on future projects.',
               author: 'Sean',
               avatar: 'S'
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
               id="testimonials"
               className="md:min-h-screen flex flex-col">
               {/* Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">CLIENT TESTIMONIALS</h2>
                    </div>
               </div>

               {/* Main content */}
               <div className="px-4 sm:px-8 pb-3 sm:pb-6">
                    <h1 className="text-3xl sm:text-5xl text-center font-bold text-gray-900 mb-6 sm:mb-12">WHAT OUR CLIENTS SAY</h1>

                    {/* Testimonials list */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 max-w-7xl mx-auto mb-6 sm:mb-10">
                         {testimonials.map((testimonial, index) => (
                              <div
                                   key={index}
                                   className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border-2 border-gray-300 hover:shadow-md transition-shadow">
                                   {/* Quote icon */}
                                   <div className="flex justify-end mb-2">
                                        <Quote
                                             size={24}
                                             className="text-orange-300"
                                        />
                                   </div>

                                   {/* Testimonial text */}
                                   <p className="text-gray-700 mb-4 sm:mb-6 text-base sm:text-lg italic">{testimonial.text}</p>

                                   {/* Author info with avatar */}
                                   <div className="flex items-center border-t border-gray-100 pt-4">
                                        <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-medium mr-3">
                                             {testimonial.avatar}
                                        </div>
                                        <span className="font-medium text-gray-900 text-sm sm:text-base">{testimonial.author}</span>
                                   </div>
                              </div>
                         ))}
                    </div>

                    {/* Call to action */}
                    <div className="max-w-3xl mx-auto bg-white p-4 sm:p-6 rounded-xl shadow-sm border-l-4 border-orange-500 mb-6 sm:mb-12">
                         <p className="text-lg sm:text-xl text-gray-800 text-center">
                              Join over 200+ businesses that have trusted us with their digital growth.
                         </p>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="px-8 mt-auto">
        <div className="flex justify-end mt-8 mb-6">
          <span className="text-gray-500 text-sm">Page 010</span>
        </div>
      </div> */}
          </div>
     )
}

export default Testimonials
