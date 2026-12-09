'use client'

import { IoMdLogIn } from 'react-icons/io'
import { MdDashboard } from 'react-icons/md' // Adding dashboard icon
import RoiLogo from '@/assets/RoiLogo.png' // Import the logo directly

const Header = ({ user, logout, navigate }) => {
     return (
          <div className="relative p-2 shadow-md border-b border-gray-200">
               <div className="flex justify-between items-center max-w-7xl mx-auto p-1">
                    <div className="flex items-center">
                         <div className="h-14 flex items-center">
                              <img
                                   src={RoiLogo}
                                   alt="CircleMount"
                                   className="h-36 w-36 object-contain"
                              />
                         </div>
                    </div>
                    <div className="flex items-center gap-4 md:gap-10">
                         <p className="text-gray-600 text-xl hidden lg:block">Business not growing? let&apos;s fix that</p>
                         {/* Login Button or User Welcome + Dashboard & Logout */}
                         {user ? (
                              <div className="flex items-center gap-2">
                                   {/* Hide welcome message on mobile, show on md and up */}
                                   <h2 className="text-base font-bold text-left text-gray-800 hidden md:block mr-2">
                                        Welcome Back,{' '}
                                        <span className="font-medium text-orange-600">
                                             {user.fullName
                                                  .split(' ')
                                                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                                  .join(' ')}
                                             !
                                        </span>
                                   </h2>
                                   {/* Dashboard button - hide on small screens, show on md+ */}
                                   <button
                                        onClick={() => navigate('/dashboard')}
                                        className="hidden md:flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2 px-4 rounded-md shadow-md transition-all">
                                        <MdDashboard className="h-4 w-4" /> Dashboard
                                   </button>
                                   {/* Dashboard icon only for mobile */}
                                   <button
                                        onClick={() => navigate('/dashboard')}
                                        className="md:hidden flex items-center justify-center bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium p-2 rounded-md shadow-md transition-all">
                                        <MdDashboard className="h-4 w-4" />
                                   </button>
                                   {/* Logout button with border */}
                                   <button
                                        onClick={logout}
                                        className="flex items-center justify-center bg-white hover:bg-gray-50 text-gray-700 font-medium py-2 px-3 md:px-4 rounded-md border-2 border-gray-300 hover:border-gray-400 shadow-sm transition-all whitespace-nowrap">
                                        Log Out
                                   </button>
                              </div>
                         ) : (
                              <button
                                   className="flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2.5 px-5 rounded-md shadow-md transition-all border-2 border-orange-600"
                                   onClick={() => navigate('/auth/login')}>
                                   <IoMdLogIn className="h-4 w-4" /> Login
                              </button>
                         )}
                    </div>
               </div>
          </div>
     )
}

export default Header
