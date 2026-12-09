import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'

const SupportSection = () => {
     const { api } = useAuth() // Just get api instance

     const [formData, setFormData] = useState({
          name: '',
          email: '',
          subject: '',
          message: '',
          image: []
     })

     const [isSubmitting, setIsSubmitting] = useState(false)
     const [submitted, setSubmitted] = useState(false)
     const [error, setError] = useState(null)

     const handleInputChange = (e) => {
          const { name, value } = e.target
          setFormData((prev) => ({
               ...prev,
               [name]: value
          }))
     }

     const handleFileUpload = (e) => {
          const files = Array.from(e.target.files)
          setFormData((prev) => ({
               ...prev,
               image: [...prev.image, ...files]
          }))
     }

     const removeFile = (index) => {
          setFormData((prev) => ({
               ...prev,
               image: prev.image.filter((_, i) => i !== index)
          }))
     }

     const handleSubmit = async () => {
          setIsSubmitting(true)
          setError(null)

          try {
               const formDataToSend = new FormData()
               formDataToSend.append('name', formData.name)
               formDataToSend.append('email', formData.email)
               formDataToSend.append('subject', formData.subject)
               formDataToSend.append('message', formData.message)

               // Add attachments
               formData.image.forEach((file) => {
                    formDataToSend.append('image', file)
               })

               await api.post('/api/v1/support', formDataToSend, {
                    headers: {
                         'Content-Type': 'multipart/form-data'
                    }
               })

               setSubmitted(true)

               // Reset form after 3 seconds
               setTimeout(() => {
                    setSubmitted(false)
                    setFormData({
                         name: '',
                         email: '',
                         subject: '',
                         message: '',
                         image: []
                    })
               }, 3000)
          } catch (err) {
               throw new Error(err)
               //  setError(err.response?.data?.message || 'Failed to submit support request. Please try again.')
          } finally {
               setIsSubmitting(false)
          }
     }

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

     const formVariants = {
          hidden: { opacity: 0 },
          visible: {
               opacity: 1,
               transition: {
                    delay: 0.3,
                    duration: 0.6
               }
          }
     }

     if (submitted) {
          return (
               <motion.div
                    className="max-w-4xl mx-auto py-16 px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}>
                    <div className="text-center bg-green-50 border border-green-200 rounded-xl p-8">
                         <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                              <svg
                                   className="w-8 h-8 text-white"
                                   fill="none"
                                   stroke="currentColor"
                                   viewBox="0 0 24 24">
                                   <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                   />
                              </svg>
                         </div>
                         <h3 className="text-2xl font-bold text-green-800 mb-2">Support Request Submitted!</h3>
                         <p className="text-green-700">We&apos;ve received your query and will get back to you within 24 hours.</p>
                    </div>
               </motion.div>
          )
     }

     return (
          <div className="max-w-4xl mx-auto py-16 px-4">
               <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible">
                    {/* Header */}
                    <div className="text-center mb-10">
                         <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Get Support</h2>
                         <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                              Need help? Submit your query and our expert team will assist you promptly.
                         </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                         <motion.div
                              className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4"
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}>
                              <div className="flex items-center">
                                   <svg
                                        className="w-5 h-5 text-red-500 mr-2"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24">
                                        <path
                                             strokeLinecap="round"
                                             strokeLinejoin="round"
                                             strokeWidth={2}
                                             d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                   </svg>
                                   <p className="text-red-700">{error}</p>
                                   <button
                                        onClick={() => setError(null)}
                                        className="ml-auto text-red-500 hover:text-red-700">
                                        <svg
                                             className="w-4 h-4"
                                             fill="none"
                                             stroke="currentColor"
                                             viewBox="0 0 24 24">
                                             <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M6 18L18 6M6 6l12 12"
                                             />
                                        </svg>
                                   </button>
                              </div>
                         </motion.div>
                    )}

                    {/* Support Form */}
                    <motion.div
                         className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
                         variants={formVariants}>
                         <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-gray-100">
                              <h3 className="text-xl font-semibold text-gray-900">Submit Your Query</h3>
                              <p className="text-gray-600 mt-1">Fill out the details below and we&apos;ll get back to you soon</p>
                         </div>

                         <div className="p-8">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                   {/* Name */}
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                                        <input
                                             type="text"
                                             name="name"
                                             value={formData.name}
                                             onChange={handleInputChange}
                                             className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                             placeholder="Enter your full name"
                                        />
                                   </div>

                                   {/* Email */}
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                                        <input
                                             type="email"
                                             name="email"
                                             value={formData.email}
                                             onChange={handleInputChange}
                                             className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                             placeholder="Enter your email"
                                        />
                                   </div>
                              </div>

                              {/* Subject */}
                              <div className="mb-6">
                                   <label className="block text-sm font-medium text-gray-700 mb-2">Subject/Headline *</label>
                                   <input
                                        type="text"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        placeholder="Brief description of your query"
                                   />
                              </div>

                              {/* Message */}
                              <div className="mb-6">
                                   <label className="block text-sm font-medium text-gray-700 mb-2">Detailed Message *</label>
                                   <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        rows={6}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                                        placeholder="Please provide detailed information about your query..."
                                   />
                              </div>

                              {/* File Upload */}
                              <div className="mb-8">
                                   <label className="block text-sm font-medium text-gray-700 mb-2">Attachments</label>
                                   <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors duration-200">
                                        <input
                                             type="file"
                                             multiple
                                             onChange={handleFileUpload}
                                             className="hidden"
                                             id="file-upload"
                                             accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                                        />
                                        <label
                                             htmlFor="file-upload"
                                             className="cursor-pointer">
                                             <div className="flex flex-col items-center">
                                                  <svg
                                                       className="w-12 h-12 text-gray-400 mb-3"
                                                       fill="none"
                                                       stroke="currentColor"
                                                       viewBox="0 0 24 24">
                                                       <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                                       />
                                                  </svg>
                                                  <p className="text-gray-600 font-medium">Click to upload files</p>
                                                  <p className="text-gray-400 text-sm mt-1">PDF, DOC, JPG, PNG, ZIP (Max 10MB each)</p>
                                             </div>
                                        </label>
                                   </div>

                                   {/* Uploaded Files */}
                                   {formData.image.length > 0 && (
                                        <div className="mt-4">
                                             <h4 className="text-sm font-medium text-gray-700 mb-2">Uploaded Files:</h4>
                                             <div className="space-y-2">
                                                  {formData.image.map((file, index) => (
                                                       <div
                                                            key={index}
                                                            className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                                            <div className="flex items-center">
                                                                 <svg
                                                                      className="w-5 h-5 text-gray-400 mr-2"
                                                                      fill="none"
                                                                      stroke="currentColor"
                                                                      viewBox="0 0 24 24">
                                                                      <path
                                                                           strokeLinecap="round"
                                                                           strokeLinejoin="round"
                                                                           strokeWidth={2}
                                                                           d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                                      />
                                                                 </svg>
                                                                 <span className="text-sm text-gray-700">{file.name}</span>
                                                            </div>
                                                            <button
                                                                 type="button"
                                                                 onClick={() => removeFile(index)}
                                                                 className="text-red-500 hover:text-red-700 transition-colors duration-200">
                                                                 <svg
                                                                      className="w-4 h-4"
                                                                      fill="none"
                                                                      stroke="currentColor"
                                                                      viewBox="0 0 24 24">
                                                                      <path
                                                                           strokeLinecap="round"
                                                                           strokeLinejoin="round"
                                                                           strokeWidth={2}
                                                                           d="M6 18L18 6M6 6l12 12"
                                                                      />
                                                                 </svg>
                                                            </button>
                                                       </div>
                                                  ))}
                                             </div>
                                        </div>
                                   )}
                              </div>

                              {/* Submit Button */}
                              <div className="flex justify-end">
                                   <motion.button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className={`px-8 py-3 rounded-lg font-semibold text-white transition-all duration-300 ${
                                             isSubmitting
                                                  ? 'bg-gray-400 cursor-not-allowed'
                                                  : 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                                        }`}
                                        whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                                        whileTap={!isSubmitting ? { scale: 0.98 } : {}}>
                                        {isSubmitting ? (
                                             <div className="flex items-center">
                                                  <svg
                                                       className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                                                       xmlns="http://www.w3.org/2000/svg"
                                                       fill="none"
                                                       viewBox="0 0 24 24">
                                                       <circle
                                                            className="opacity-25"
                                                            cx="12"
                                                            cy="12"
                                                            r="10"
                                                            stroke="currentColor"
                                                            strokeWidth="4"></circle>
                                                       <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                  </svg>
                                                  Submitting...
                                             </div>
                                        ) : (
                                             'Submit Query'
                                        )}
                                   </motion.button>
                              </div>
                         </div>
                    </motion.div>
               </motion.div>
          </div>
     )
}

export default SupportSection
