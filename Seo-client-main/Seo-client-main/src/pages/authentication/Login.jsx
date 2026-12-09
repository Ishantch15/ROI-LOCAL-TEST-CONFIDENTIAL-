import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { usePrice } from '@/context/PriceContext'
import toast from 'react-hot-toast'
import RoiLogo from '@/assets/RoiLogo.png'
import video from '@/assets/video.mp4'
import { EyeIcon, EyeOffIcon } from 'lucide-react'

// Reusable InputField Component
const InputField = ({ label, type, value, onChange, placeholder, rightIcon }) => (
     <div className="flex flex-col gap-2 mb-4">
          <label className="text-sm font-medium text-gray-700">{label}</label>
          <div className="relative">
               <input
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="w-full border border-gray-300 
                    rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                    aria-label={label}
               />
               {rightIcon && <div className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer">{rightIcon}</div>}
          </div>
     </div>
)

const Login = () => {
     const navigate = useNavigate()
     const location = useLocation()
     const queryParams = new URLSearchParams(location.search)
     const redirectTo = queryParams.get('redirectTo')

     const { api, login, clearError } = useAuth()
     const { formData: projectData, removeActivities, clearFormData } = usePrice()

     const [loading, setLoading] = useState(false)
     const [error, setError] = useState(null)
     const [email, setEmail] = useState('')
     const [password, setPassword] = useState('')
     const [showPassword, setShowPassword] = useState(false)

     const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

     const handleLogin = async (e) => {
          e.preventDefault()
          clearError()
          setError(null)

          if (!isValidEmail(email)) {
               setError('Please enter a valid email address.')
               return
          }
          if (!password) {
               setError('Please enter your password.')
               return
          }

          try {
               setLoading(true)
               const { error, response } = await login(email, password, !!redirectTo)

               if (error) {
                    setError(error.response?.data?.message)
                    toast.error(error.response?.data?.message)
               } else if (response && redirectTo) {
                    // Handle redirectTo logic similar to signup page
                    try {
                         const createdProject = await api.post('/api/v1/projects', projectData)
                         if (createdProject.data.success) {
                              toast.success(createdProject.data.message)

                              if (redirectTo === 'campaign') {
                                   // Clear data before navigating to campaign
                                   removeActivities()
                                   clearFormData()
                                   navigate(`/campaign/${createdProject.data.data._id}`)
                              } else if (redirectTo === 'checkout') {
                                   const paymentResponse = await api.post(`/api/v1/create-checkout-session/${createdProject.data.data._id}`)
                                   if (paymentResponse.data.success) {
                                        // Clear data before redirecting to checkout
                                        removeActivities()
                                        clearFormData()
                                        window.location.href = paymentResponse.data.data.url
                                   } else {
                                        toast.error(paymentResponse.data.message || 'Failed to create checkout session')
                                   }
                              } else {
                                   // Clear data before navigating to homepage
                                   removeActivities()
                                   clearFormData()
                                   navigate('/')
                              }
                         } else {
                              toast.error('Failed to create project')
                         }
                    } catch (error) {
                         toast.error(error.response.data.message || 'Failed to create project after login')
                    }
               }
               // If no redirectTo or no error, the login function already handles role-based navigation
          } catch (error) {
               setError(error?.response?.data?.message || 'Login failed')
               toast.error(error?.response?.data?.message || 'Login failed')
          } finally {
               setLoading(false)
          }
     }

     const togglePasswordVisibility = () => {
          setShowPassword(!showPassword)
     }

     // Preserve query parameters for signup link
     const signupUrl = redirectTo ? `/auth/signup?redirectTo=${redirectTo}` : '/auth/signup'

     return (
          <div className="flex min-h-screen">
               {/* Left side - Cover Image */}
               <div className="hidden sm:block col-span-12 sm:col-span-5 rounded relative w-1/2">
                    <video
                         className="absolute inset-0 w-full h-[100vh] object-cover -z-10"
                         autoPlay
                         loop
                         muted
                         playsInline
                         src={video}></video>
               </div>

               {/* Right side - Login Form */}
               <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 p-4 sm:p-8 md:p-12">
                    <div className="w-full max-w-md space-y-6 sm:space-y-8 border border-gray-200 bg-white p-6 sm:p-8 rounded-lg shadow-lg">
                         {/* Logo */}
                         <div className="flex">
                              <img
                                   className="h-10 sm:h-12 w-auto"
                                   src={RoiLogo}
                                   alt="Logo"
                              />
                         </div>

                         {/* Title and Subtitle */}
                         <div className="text-left space-y-1 sm:space-y-2">
                              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Login</h1>
                              <p className="text-sm sm:text-base text-gray-500">Enter your credentials for a login process</p>
                         </div>

                         {/* Form */}
                         <form
                              onSubmit={handleLogin}
                              className="space-y-4 sm:space-y-6">
                              <InputField
                                   label="Email"
                                   type="email"
                                   value={email}
                                   onChange={(e) => setEmail(e.target.value)}
                                   placeholder="example@gmail.com"
                              />

                              <InputField
                                   label="Password"
                                   type={showPassword ? 'text' : 'password'}
                                   value={password}
                                   onChange={(e) => setPassword(e.target.value)}
                                   placeholder="Enter your password"
                                   rightIcon={
                                        showPassword ? (
                                             <EyeOffIcon
                                                  size={20}
                                                  onClick={togglePasswordVisibility}
                                                  className="text-gray-500 hover:text-gray-700"
                                             />
                                        ) : (
                                             <EyeIcon
                                                  size={20}
                                                  onClick={togglePasswordVisibility}
                                                  className="text-gray-500 hover:text-gray-700"
                                             />
                                        )
                                   }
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
                                   className={`w-full py-2.5 sm:py-3 px-4 border border-transparent rounded-md shadow-sm text-sm sm:text-base text-white font-medium bg-primary-color focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 ${
                                        loading ? 'opacity-50 cursor-not-allowed' : ''
                                   }`}>
                                   {loading ? 'Logging in...' : 'Login'}
                              </button>
                         </form>

                         {/* Footer */}
                         <div className="text-center text-sm text-gray-600">
                              Don&apos;t have an account?{' '}
                              <Link
                                   to={signupUrl}
                                   className="font-medium text-orange-600 hover:text-orange-500">
                                   Create Campaign
                              </Link>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default Login
