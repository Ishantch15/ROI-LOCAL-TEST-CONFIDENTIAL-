'use client'

import { ArrowRight, Clock, LayoutDashboard } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
const WelcomeStep = ({ goToNextStep, buttonHover, setButtonHover }) => {
     const navigate = useNavigate()
     const { user } = useAuth()

     const handleLogin = () => {
          navigate('/auth/login')
     }
     const handleDashboardNavigation = () => {
          if (!user) return
          const roleBasedRedirects = {
               user: '/dashboard',
               admin: '/admin/dashboard',
               manager: '/admin/dashboard',
               'team-lead': '/admin/dashboard',
               executive: '/admin/dashboard'
          }

          const redirectPath = roleBasedRedirects[user.role] || '/dashboard'
          navigate(redirectPath)
     }
     return (
          <div className="flex flex-col items-center justify-center text-center relative">
               {/* Logo */}
               <div className="mb-0 mt-16">
                    <img
                         src="/logos.png"
                         alt="Company Logo"
                         className="w-48 h-16 object-cover"
                    />
               </div>

               {/* Decorative elements */}
               <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                    <div className="absolute top-0 left-1/4 w-72 h-72 bg-orange-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-10 animate-blob"></div>
                    <div className="absolute top-0 right-1/4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-10 animate-blob animation-delay-2000"></div>
                    <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-red-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-10 animate-blob animation-delay-4000"></div>
               </div>

               <h1 className="text-4xl md:text-5xl font-bold mt-10 mb-5 text-gray-800 leading-tight">
                    Want <span className="text-orange-600">SEO</span> that actually moves the needle?
               </h1>
               <p className="text-3xl md:text-4xl font-bold italic mb-12 text-orange-600">So do we.</p>

               {/* Enhanced "I'M READY" button with effects */}
               <div className="relative group">
                    <button
                         onClick={goToNextStep}
                         onMouseEnter={() => setButtonHover(true)}
                         onMouseLeave={() => setButtonHover(false)}
                         className="relative flex items-center px-6 py-3 rounded-full space-x-2 bg-primary-color hover:bg-[#dc2626]/90 disabled:opacity-50 disabled:cursor-not-allowed">
                         <span className="text-lg tracking-wider text-white font-bold">LET&apos;S DO THIS</span>
                         <ArrowRight
                              size={22}
                              className={`text-white transition-transform duration-300 ${buttonHover ? 'translate-x-1' : ''}`}
                         />
                    </button>
               </div>

               <div className="flex items-center mt-8 text-gray-500 text-lg">
                    <Clock
                         size={20}
                         className="text-orange-400 mr-2"
                    />{' '}
                    Takes just 20 seconds
               </div>

               {/* Conditional section: User info or Login prompt */}
               <div className="mt-8">
                    {user ? (
                         // Logged in user section
                         <div className="text-gray-600">
                              <span className="text-base">Welcome back, </span>
                              <button
                                   onClick={handleDashboardNavigation}
                                   className="inline-flex items-center text-orange-600 hover:text-orange-700 font-medium transition-colors duration-200 space-x-2">
                                   <span>{user.fullName}</span>
                                   <LayoutDashboard
                                        size={18}
                                        className="text-orange-600"
                                   />
                              </button>
                         </div>
                    ) : (
                         // Not logged in section
                         <div className="text-gray-600">
                              <span className="text-base">Already registered? </span>
                              <button
                                   onClick={handleLogin}
                                   className="text-orange-600 hover:text-orange-700 font-medium underline transition-colors duration-200">
                                   Login here
                              </button>
                         </div>
                    )}
               </div>
          </div>
     )
}

export default WelcomeStep
