import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import RoiLogo from '@/assets/RoiLogo.png'
import { Printer, MoreHorizontal, X, DollarSign, FileText, Phone } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { useState } from 'react'
import toast from 'react-hot-toast'

// Floating Social Icons Component
const FloatingSocialIcons = () => {
     const [isOpen, setIsOpen] = useState(false)

     const handlePrint = () => {
          window.print()
     }

     const handleShare = (platform) => {
          const url = window.location.href
          const text = 'Check out this campaign!'

          switch (platform) {
               case 'facebook': {
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
                    toast.success('Opening Facebook...')
                    break
               }
               case 'instagram': {
                    // Try to open Instagram app on mobile, copy link on desktop
                    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

                    if (isMobile) {
                         // Try to open Instagram app
                         window.location.href = 'instagram://share'

                         // Fallback: copy link after a short delay if app doesn't open
                         setTimeout(() => {
                              navigator.clipboard.writeText(url).then(() => {
                                   toast.success('Link copied! Open Instagram and paste it in your post or story.', {
                                        duration: 4000
                                   })
                              })
                         }, 1000)
                    } else {
                         // Desktop: Just copy the link
                         navigator.clipboard
                              .writeText(url)
                              .then(() => {
                                   toast.success('Link copied! Open Instagram on your phone and paste it.', {
                                        duration: 4000
                                   })
                              })
                              .catch(() => {
                                   toast.error('Failed to copy link.')
                              })
                    }
                    break
               }
               case 'whatsapp': {
                    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank')
                    toast.success('Opening WhatsApp...')
                    break
               }
               default:
                    break
          }
          setIsOpen(false)
     }

     const handleAction = (action) => {
          action()
          setIsOpen(false)
     }

     return (
          <div className="fixed left-6 bottom-6 z-40 flex flex-col items-center gap-3 no-print">
               {/* Main Toggle Button - Three Dots Horizontal Menu Icon */}
               <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-14 h-14 rounded-full bg-primary-color hover:bg-orange-600 text-white flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-110 ${isOpen ? 'rotate-90' : 'rotate-0'}`}
                    title={isOpen ? 'Close' : 'Share and Print'}>
                    {isOpen ? (
                         <X
                              size={24}
                              className="transition-transform duration-300"
                         />
                    ) : (
                         <MoreHorizontal
                              size={24}
                              className="transition-transform duration-300"
                         />
                    )}
               </button>

               {/* Social Icons - Open UPWARD from bottom button */}
               <div
                    className={`flex flex-col gap-3 transition-all duration-300 absolute bottom-16 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}>
                    {/* Print */}
                    <button
                         onClick={() => handleAction(handlePrint)}
                         className="w-12 h-12 rounded-full bg-[#6B7280] hover:bg-[#4B5563] text-white flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
                         title="Print Page">
                         <Printer size={20} />
                    </button>

                    {/* WhatsApp */}
                    <button
                         onClick={() => handleShare('whatsapp')}
                         className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1fb855] text-white flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
                         title="Share on WhatsApp">
                         <FaWhatsapp size={22} />
                    </button>

                    {/* Instagram */}
                    <button
                         onClick={() => handleShare('instagram')}
                         className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#833AB4] via-[#E1306C] to-[#FD1D1D] hover:opacity-90 text-white flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
                         title="Share on Instagram">
                         <FaInstagram size={22} />
                    </button>

                    {/* Facebook */}
                    <button
                         onClick={() => handleShare('facebook')}
                         className="w-12 h-12 rounded-full bg-[#1877F2] hover:bg-[#0d66d0] text-white flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
                         title="Share on Facebook">
                         <FaFacebook size={22} />
                    </button>
               </div>
          </div>
     )
}

// Call and WhatsApp Buttons Component - Bottom Right
const ContactButtons = () => {
     const phoneNumber = '+1 778 946 0283' // Actual contact number

     const handleCall = () => {
          window.location.href = `tel:${phoneNumber}`
          toast.success('Opening dialer...')
     }

     const handleWhatsApp = () => {
          // Remove + and spaces from phone number for WhatsApp
          const cleanNumber = phoneNumber.replace(/[^0-9]/g, '')
          window.open(`https://wa.me/${cleanNumber}`, '_blank')
          toast.success('Opening WhatsApp...')
     }

     return (
          <div className="fixed right-6 bottom-6 z-40 flex flex-col gap-3 no-print">
               {/* Call Button - Bright Orange/Gold */}
               <button
                    onClick={handleCall}
                    className="w-14 h-14 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-white flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-110"
                    title="Call Us">
                    <Phone size={24} />
               </button>

               {/* WhatsApp Button - Bright Green */}
               <button
                    onClick={handleWhatsApp}
                    className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-110"
                    title="Chat on WhatsApp">
                    <FaWhatsapp size={26} />
               </button>
          </div>
     )
}
// Bottom Center Quick Navigation Buttons Component
const QuickNavigationButtons = () => {
     const scrollToSection = (sectionId) => {
          const section = document.getElementById(sectionId)
          if (section) {
               section.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
     }

     return (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 flex gap-3 no-print">
               {/* Pricing and Activity Button - Yellow to Orange Gradient */}
               <button
                    onClick={() => scrollToSection('seo-activities')}
                    className="flex items-center gap-2 px-4 py-3 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-yellow-200 via-yellow-200 to-orange-300 hover:from-yellow-300 hover:via-yellow-300 hover:to-orange-400 text-gray-800 shadow-xl transition-all duration-300 hover:scale-105 font-semibold text-sm sm:text-base"
                    title="View Pricing and Activities">
                    <DollarSign size={20} />
                    <span className="hidden sm:inline">Pricing & Activities</span>
                    <span className="sm:hidden">Pricing</span>
               </button>

               {/* Case Study Button - Cyan to Green Gradient */}
               <button
                    onClick={() => scrollToSection('case-study')}
                    className="flex items-center gap-2 px-4 py-3 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-cyan-200 via-cyan-200 to-green-300 hover:from-cyan-300 hover:via-cyan-300 hover:to-green-400 text-gray-800 shadow-xl transition-all duration-300 hover:scale-105 font-semibold text-sm sm:text-base"
                    title="View Case Study">
                    <FileText size={20} />
                    <span>Case Studies</span>
               </button>
          </div>
     )
}

// Fixed Header Component
const FixedHeader = () => {
     const { user } = useAuth()
     const navigate = useNavigate()

     return (
          <header className="fixed top-0 left-0 right-0 bg-gradient-to-tr from-white to-orange-200 z-50 w-full p-2 px-3 sm:p-4 sm:px-6 md:px-8 flex justify-between items-center no-print">
               {/* Logo on the left */}
               <div className="w-24 sm:w-32 md:w-40 flex-shrink-0">
                    <img
                         src={RoiLogo}
                         alt="ROI Spectrum Logo"
                         className="w-full h-auto"
                    />
               </div>

               {/* Buttons on the right */}
               <div className="flex gap-1 sm:gap-2 md:gap-4 flex-shrink-0">
                    <Button
                         className="border border-primary-color text-white hover:bg-primary-color hover:text-white text-xs sm:text-sm md:text-base px-2 py-1 sm:px-3 sm:py-2 md:px-4 md:py-2"
                         onClick={() => navigate('/')}>
                         <span className="hidden sm:inline">Start New Campaign</span>
                         <span className="sm:hidden">New Campaign</span>
                    </Button>
                    {user && (
                         <Button
                              className="bg-primary-color hover:bg-gray-800 text-white text-xs sm:text-sm md:text-base px-2 py-1 sm:px-3 sm:py-2 md:px-4 md:py-2"
                              onClick={() => navigate('/dashboard')}>
                              Dashboard
                         </Button>
                    )}
               </div>
          </header>
     )
}

// Layout component that includes the fixed header and floating icons
const Layout = ({ children }) => {
     return (
          <div className="flex flex-col min-h-screen">
               <FixedHeader />
               <FloatingSocialIcons />
               <ContactButtons />
               <QuickNavigationButtons />

               {/* Responsive padding-top to account for header height */}
               {/* Added padding-bottom to account for bottom buttons */}
               <main className="flex-grow pt-14 sm:pt-16 md:pt-18 lg:pt-20 pb-20">{children}</main>

               {/* Add print-specific styles */}
               <style>{`
                    @media print {
                         .no-print {
                              display: none !important;
                         }
                         body {
                              margin: 0;
                              padding: 0;
                         }
                         main {
                              padding-top: 0 !important;
                              padding-bottom: 0 !important;
                         }
                    }
               `}</style>
          </div>
     )
}

export default Layout
