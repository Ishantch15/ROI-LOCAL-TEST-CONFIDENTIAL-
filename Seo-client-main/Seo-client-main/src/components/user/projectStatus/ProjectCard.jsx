import { Card, CardContent } from '@/components/ui/card'
import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { CheckCircle, Smartphone, X, Pencil } from 'lucide-react'

const ProjectCard = ({ title, createdOn, website, nextBilling, status, projectId, size = 'default', variant = 'default', redirectPath }) => {
     // eslint-disable-next-line no-unused-vars
     const [isLoading, setIsLoading] = useState(false)
     const [isViewLoading, setIsViewLoading] = useState(false)
     const [isViewDetailsLoading, setIsViewDetailsLoading] = useState(false)
     const [showPopup, setShowPopup] = useState(false)
     const [showMobilePopup, setShowMobilePopup] = useState(false)
     const navigate = useNavigate()
     const { api } = useAuth()

     const PaidBadge = ({ size = 'default', variant = 'solid', customClass = '' }) => {
          const baseClasses = 'inline-flex items-center gap-1 font-medium rounded-full transition-all duration-200'
          const sizeClasses = {
               small: 'px-2 py-0.5 text-xs',
               default: 'px-3 py-1 text-sm',
               large: 'px-4 py-1.5 text-base'
          }
          const variantClasses = {
               default: 'bg-green-100 text-green-700 border border-green-200',
               solid: 'bg-green-600 text-white',
               outline: 'border-2 border-green-500 text-green-600'
          }

          return (
               <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${customClass}`}>
                    <CheckCircle className="w-4 h-4" />
                    Paid
               </span>
          )
     }

     const handleCheckout = useCallback(async () => {
          // Show popup immediately
          setShowPopup(true)

          try {
               const response = await api.post(`/api/v1/create-checkout-session/${projectId}`)
               if (response.data.success) {
                    // Close popup right before redirect
                    setShowPopup(false)
                    window.location.href = response.data.data.url
               } else {
                    throw new Error('Failed to create check out')
               }
          } catch (error) {
               // Close popup on error
               setShowPopup(false)
               toast.error(error.response?.data?.message || 'Failed to process payment')
          }
     }, [projectId, api])

     const handleViewDetails = async () => {
          // Check if screen is mobile (width < 768px)
          const isMobile = window.innerWidth < 768

          if (isMobile) {
               // Show mobile popup instead of navigating
               setShowMobilePopup(true)
               return
          }

          // Desktop behavior - navigate normally
          setIsViewLoading(true)
          try {
               // Use the redirectPath prop if provided, otherwise default to campaign route
               const path = redirectPath || `/campaign/${projectId}`

               // Simulate a delay or loading process
               await new Promise((resolve) => setTimeout(resolve, 500))

               navigate(path)
          } catch {
               // silent catch
          } finally {
               setIsViewLoading(false)
          }
     }

     return (
          <>
               <Card className="w-full">
                    <CardContent className="p-0">
                         <div className="bg-primary-color text-white p-4 rounded-t-lg">
                              {status === 'Pending' && (
                                   <button
                                        onClick={() => navigate(`/?edit=true&projectId=${projectId}`)}
                                        className="float-right p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                                        <Pencil className="w-5 h-5" />
                                   </button>
                              )}

                              {/* Show Paid badge for non-Pending status */}
                              {status !== 'Pending' && (
                                   <PaidBadge
                                        size={size}
                                        variant={variant}
                                        customClass="float-right"
                                   />
                              )}

                              <h3 className="text-lg font-medium">{title}</h3>
                         </div>
                         <div className="p-4 space-y-3 bg-white shadow-lg border-2 rounded-b-lg">
                              <div className="flex justify-between text-sm">
                                   <span className="text-gray-500">Created On</span>
                                   <span>{createdOn ? new Date(createdOn).toLocaleDateString() : 'N/A'}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                   <span className="text-gray-500">Website</span>
                                   <span
                                        className="truncate"
                                        title={website || 'N/A'}>
                                        {website || 'N/A'}
                                   </span>
                              </div>
                              {nextBilling && (
                                   <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Next Billing</span>
                                        <span>{new Date(nextBilling).toLocaleDateString()}</span>
                                   </div>
                              )}
                              {status === 'Pending' ? (
                                   <>
                                        <button
                                             onClick={handleViewDetails}
                                             disabled={isViewLoading}
                                             className="w-full mt-4 px-4 py-2 bg-[#334155] text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                             {isViewLoading ? 'Loading...' : 'View Details'}
                                        </button>
                                        <button
                                             onClick={handleCheckout}
                                             disabled={isLoading || showPopup}
                                             className="w-full mt-4 px-4 py-2 text-white bg-primary-color rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                             {showPopup ? 'Please wait...' : 'Make Payment'}
                                        </button>
                                   </>
                              ) : (
                                   <div className="flex gap-2 mt-4">
                                        <button
                                             onClick={async () => {
                                                  const isMobile = window.innerWidth < 768
                                                  if (isMobile) {
                                                       setShowMobilePopup(true)
                                                       return
                                                  }
                                                  setIsViewDetailsLoading(true)
                                                  try {
                                                       await new Promise((resolve) => setTimeout(resolve, 500))
                                                       navigate(`/campaign/${projectId}`)
                                                  } finally {
                                                       setIsViewDetailsLoading(false)
                                                  }
                                             }}
                                             disabled={isViewDetailsLoading}
                                             className="flex-1 px-4 py-2 bg-[#334155] text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                             {isViewDetailsLoading ? 'Loading...' : 'View Details'}
                                        </button>
                                        <button
                                             onClick={handleViewDetails}
                                             disabled={isViewLoading}
                                             className="flex-1 px-4 py-2 bg-[#334155] text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                             {isViewLoading ? 'Loading...' : 'View Campaign'}
                                        </button>
                                   </div>
                              )}
                         </div>
                    </CardContent>
               </Card>

               {/* Mobile Development Popup - Full Screen */}
               {showMobilePopup && (
                    <div className="fixed inset-0 bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center z-50 p-6">
                         <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 relative animate-in fade-in zoom-in duration-300">
                              <div className="p-8">
                                   <div className="text-center">
                                        {/* Icon */}
                                        <div className="mb-6">
                                             <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                                  <Smartphone className="w-10 h-10 text-orange-600" />
                                             </div>
                                        </div>

                                        {/* Title */}
                                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Mobile App Coming Soon! 📱</h3>

                                        {/* Message */}
                                        <div className="text-gray-600 leading-relaxed mb-6 space-y-3">
                                             <p className="text-base">
                                                  We&apos;re currently developing a <strong>mobile app</strong> for a better experience on your
                                                  device.
                                             </p>
                                             <p className="text-base">
                                                  For now, please access the full dashboard features on a <strong>desktop or tablet</strong>.
                                             </p>
                                        </div>

                                        {/* Info Box */}
                                        <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl mb-6">
                                             <p className="text-sm text-orange-800">
                                                  💡 <strong>Stay tuned!</strong> Our mobile app will be available soon with enhanced features and
                                                  better performance.
                                             </p>
                                        </div>

                                        {/* Button */}
                                        <button
                                             onClick={() => setShowMobilePopup(false)}
                                             className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
                                             OK, Got it! ✓
                                        </button>
                                   </div>
                              </div>

                              {/* Close button (optional) */}
                              <button
                                   onClick={() => setShowMobilePopup(false)}
                                   className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
                                   <X className="w-6 h-6" />
                              </button>
                         </div>
                    </div>
               )}

               {/* Payment Popup Modal */}
               {showPopup && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                         <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 relative animate-in fade-in duration-300">
                              <div className="p-6">
                                   <div className="text-center">
                                        <div className="mb-4">
                                             <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                  <CheckCircle className="w-8 h-8 text-orange-600" />
                                             </div>
                                        </div>

                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h3>

                                        <div className="text-sm text-gray-700 leading-relaxed">
                                             <p className="mb-2">
                                                  <strong>ROI Spectrum</strong>, developed and owned by <strong>X-Strategy Services LLP</strong>, is a
                                                  proprietary platform for delivering and managing client&apos;s Organic Growth Campaigns.
                                             </p>
                                             <p className="mb-2">
                                                  All billing and payments are securely handled by <strong>X-Strategy Services LLP</strong>.
                                             </p>
                                             <div className="bg-green-50 p-3 rounded-lg mt-4">
                                                  <p className="text-xs text-green-700">🔒 Secured with 256-bit SSL encryption</p>
                                             </div>
                                        </div>

                                        <div className="mt-6 text-xs text-gray-500">
                                             <div className="flex items-center justify-center gap-2">
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                                                  Preparing secure payment...
                                             </div>
                                        </div>
                                   </div>
                              </div>
                         </div>
                    </div>
               )}
          </>
     )
}

export default ProjectCard
