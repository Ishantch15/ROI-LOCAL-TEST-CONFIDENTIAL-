// import { useState } from 'react'
import { motion } from 'framer-motion'

const Updates = () => {
     const containerVariants = {
          hidden: { opacity: 0, y: 30 },
          visible: {
               opacity: 1,
               y: 0,
               transition: {
                    duration: 0.8,
                    ease: 'easeOut'
               }
          }
     }

     const iconVariants = {
          hidden: { scale: 0 },
          visible: {
               scale: 1,
               transition: {
                    delay: 0.3,
                    duration: 0.5,
                    ease: 'easeOut'
               }
          }
     }

     return (
          <div className="relative mx-auto max-w-7xl py-16 px-4">
               <motion.div
                    className="text-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible">
                    {/* News Icon */}
                    <motion.div
                         className="flex justify-center mb-6"
                         variants={iconVariants}>
                         <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
                              <svg
                                   className="w-8 h-8 text-white"
                                   fill="none"
                                   stroke="currentColor"
                                   viewBox="0 0 24 24"
                                   xmlns="http://www.w3.org/2000/svg">
                                   <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                                   />
                              </svg>
                         </div>
                    </motion.div>

                    {/* Heading */}
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Latest News & Updates</h2>

                    {/* Description */}
                    <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                         Stay informed with our latest insights, industry trends, and company updates. Discover expert perspectives on technology,
                         innovation, and business solutions.
                    </p>

                    {/* Call to Action */}
                    <motion.div
                         className="space-y-4"
                         initial={{ opacity: 0 }}
                         animate={{ opacity: 1 }}
                         transition={{ delay: 0.6, duration: 0.6 }}>
                         <p className="text-gray-700 font-medium">For the latest news and updates, please visit our blog</p>

                         <motion.a
                              href="https://roispectrum.com/blogs"
                              target="_blank"
                              className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}>
                              <span>Visit Our Blog</span>
                              <svg
                                   className="ml-2 w-5 h-5"
                                   fill="none"
                                   stroke="currentColor"
                                   viewBox="0 0 24 24">
                                   <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                   />
                              </svg>
                         </motion.a>
                    </motion.div>

                    {/* Decorative elements */}
                    <div className="absolute top-8 left-8 w-20 h-20 bg-blue-100 rounded-full opacity-20 animate-pulse"></div>
                    <div
                         className="absolute bottom-8 right-8 w-16 h-16 bg-blue-200 rounded-full opacity-30 animate-pulse"
                         style={{ animationDelay: '1s' }}></div>
               </motion.div>
          </div>
     )
}

export default Updates
