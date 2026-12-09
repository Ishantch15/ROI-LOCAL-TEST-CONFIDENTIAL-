// src/pages/authentication/AdminLogin.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import RoiLogo from '@/assets/RoiLogo.png'
import video from '@/assets/video.mp4'

// Reusable InputField Component
const InputField = ({ label, type, value, onChange, placeholder }) => (
     <div className="flex flex-col gap-2 mb-4">
          <label className="text-sm font-medium text-gray-700">{label}</label>
          <input
               type={type}
               value={value}
               onChange={onChange}
               placeholder={placeholder}
               className="border border-gray-300 rounded-md
               px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
               aria-label={label}
          />
     </div>
)

const AdminLogin = () => {
     const navigate = useNavigate()
     const location = useLocation()
     const { login, loading, clearError } = useAuth()
     const [error, setError] = useState(null)
     const [email, setEmail] = useState('')
     const [password, setPassword] = useState('')

     // रीडायरेक्ट पथ गेट करें (यदि आवश्यक हो)
     const from = location.state?.from?.pathname || '/admin/dashboard'

     const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

     const handleLogin = async (e) => {
          e.preventDefault()
          clearError()

          if (!isValidEmail(email)) {
               setError('Please enter a valid email address.')
               return
          }
          if (!password) {
               setError('Please enter your password.')
               return
          }

          // admin login type पास करें
          const { response, error } = await login(email, password)

          if (error) {
               setError(error.response?.data?.message || 'Login failed')
               toast.error(error.response?.data?.message || 'Login failed')
          } else {
               // सफल लॉगिन पर
               if (response.data.data.role !== 'admin') {
                    setError('Regular users should use the user login page')
                    toast.error('Regular users should use the user login page')
                    // रेगुलर यूज़र्स को रेगुलर लॉगिन पेज पर भेजें
                    navigate('/auth/login', { replace: true })
               } else {
                    // एडमिन को डैशबोर्ड पर भेजें
                    navigate(from, { replace: true })
               }
          }
     }

     return (
          <div className="flex min-h-screen">
               {/* Left side - Cover Image */}
               <div className="hidden sm:block col-span-12 sm:col-span-5 rounded relative w-1/2 ">
                    <video
                         className="absolute inset-0 w-full h-[100vh] object-cover -z-10"
                         autoPlay
                         loop
                         muted
                         playsInline
                         src={video}></video>
               </div>

               {/* Right side - Login Form */}
               <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 p-12">
                    <div className="max-w-md space-y-8 w-[520px] h-[620px] border border-gray-200 bg-white p-8 rounded-lg shadow-lg">
                         {/* Logo */}
                         <div className="flex">
                              <img
                                   className="h-12 w-auto"
                                   src={RoiLogo}
                                   alt="Logo"
                              />
                         </div>

                         {/* Title and Subtitle */}
                         <div className="text-left space-y-2">
                              <h1 className="text-3xl font-bold text-gray-900">Admin Login</h1>
                              <p className="text-gray-500">Administrative access only</p>
                         </div>

                         {/* Form */}
                         <form
                              onSubmit={handleLogin}
                              className="space-y-6">
                              <InputField
                                   label="Email"
                                   type="email"
                                   value={email}
                                   onChange={(e) => setEmail(e.target.value)}
                                   placeholder="admin@example.com"
                              />

                              <InputField
                                   label="Password"
                                   type="password"
                                   value={password}
                                   onChange={(e) => setPassword(e.target.value)}
                                   placeholder="Enter your password"
                              />

                              <div className="flex justify-end">
                                   <Link
                                        to="/auth/forgotpassword"
                                        className="text-sm text-orange-600 hover:text-orange-500">
                                        Forgot Password?
                                   </Link>
                              </div>

                              {error && <div className="text-sm text-red-600">{error}</div>}

                              <button
                                   type="submit"
                                   disabled={loading}
                                   className={`w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-white font-medium bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-700 ${
                                        loading ? 'opacity-50 cursor-not-allowed' : ''
                                   }`}>
                                   {loading ? 'Logging in...' : 'Admin Login'}
                              </button>
                         </form>

                         {/* Footer with link to user login */}
                         <div className="text-center text-sm text-gray-600">
                              Regular user?{' '}
                              <Link
                                   to="/auth/login"
                                   className="font-medium text-orange-600 hover:text-orange-500">
                                   Go to User Login
                              </Link>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default AdminLogin
