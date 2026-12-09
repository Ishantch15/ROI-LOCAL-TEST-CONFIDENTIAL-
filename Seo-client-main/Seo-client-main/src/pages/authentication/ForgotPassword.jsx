import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import RoiLogo from '@/assets/RoiLogo.png'
import video from '@/assets/video.mp4'
import { Eye, EyeOff } from 'lucide-react'

// Reusable InputField Component with Password Toggle
const InputField = ({ label, type, value, onChange, placeholder, error }) => {
     const [showPassword, setShowPassword] = useState(false)

     // Only modify input type if it's a password field
     const inputType = type === 'password' && showPassword ? 'text' : type

     return (
          <div className="flex flex-col gap-2 mb-4">
               <label className="text-sm font-medium text-gray-700">{label}</label>
               <div className="relative">
                    <input
                         type={inputType}
                         value={value}
                         onChange={onChange}
                         placeholder={placeholder}
                         className={`border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-orange-400`}
                         aria-label={label}
                    />
                    {type === 'password' && (
                         <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}>
                              {showPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                         </button>
                    )}
               </div>
               {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
     )
}

// OTP Input Component
const OTPInput = ({ otp, setOtp, isDisabled }) => {
     const handleChange = (e, index) => {
          const value = e.target.value
          if (isNaN(value)) return

          const newOtp = [...otp]
          newOtp[index] = value
          setOtp(newOtp)

          // Auto-focus next input
          if (value && index < 5) {
               const nextInput = document.getElementById(`otp-${index + 1}`)
               nextInput?.focus()
          }
     }

     return (
          <div className="flex justify-center gap-2">
               {[0, 1, 2, 3, 4, 5].map((index) => (
                    <input
                         key={index}
                         id={`otp-${index}`}
                         type="text"
                         maxLength="1"
                         value={otp[index] || ''}
                         onChange={(e) => handleChange(e, index)}
                         disabled={isDisabled}
                         className="w-12 h-12 text-center border border-gray-300 rounded-lg text-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
               ))}
          </div>
     )
}

const ForgotPassword = () => {
     const { clearError } = useAuth()
     const [verifyLoading, setVerifyLoading] = useState(false)
     const [resendLoading, setResendLoading] = useState(false)
     const [email, setEmail] = useState('')
     const [step, setStep] = useState('forgotPassword')
     const [otp, setOtp] = useState(['', '', '', '', '', ''])
     const [newPassword, setNewPassword] = useState('')
     const [errors, setErrors] = useState({})
     const [resendCooldown, setResendCooldown] = useState(0)
     const { api } = useAuth()
     const navigate = useNavigate()
     const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

     const handleSendOtp = async (e) => {
          e.preventDefault()
          clearError()
          setErrors({})

          if (!isValidEmail(email)) {
               setErrors({ email: 'Please enter a valid email address.' })
               return
          }

          try {
               setVerifyLoading(true)
               const response = await api.post(`/api/v1/forgot-password/send-otp`, {
                    email
               })
               toast.success(response.data.message)
               setStep('verification')
               startResendCooldown()
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to send OTP')
               setErrors({ submit: error.response?.data?.message })
          } finally {
               setVerifyLoading(false)
          }
     }

     const handleVerifyOtp = async (e) => {
          e.preventDefault()
          setErrors({})

          const otpString = otp.join('')
          if (otpString.length !== 6) {
               setErrors({ otp: 'Please enter a valid 6-digit OTP' })
               return
          }

          if (!newPassword) {
               setErrors({ newPassword: 'Please enter a new password' })
               return
          }

          try {
               setVerifyLoading(true)
               const response = await api.put(`/api/v1/forgot-password/verify-otp`, {
                    email,
                    otp: otpString,
                    newPassword
               })
               toast.success(response.data.message)
               navigate('/auth/login')
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to verify OTP')
               setErrors({ submit: error.response?.data?.message })
          } finally {
               setVerifyLoading(false)
          }
     }

     const handleResendOtp = async () => {
          try {
               setResendLoading(true)
               await api.post(`/api/v1/resend-otp`, {
                    email
               })
               toast.success('OTP resent successfully!')
               startResendCooldown()
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to resend OTP')
          } finally {
               setResendLoading(false)
          }
     }

     const handleGoBack = () => {
          setStep('forgotPassword')
          setOtp(['', '', '', '', '', ''])
          setErrors({})
     }

     const startResendCooldown = () => {
          setResendCooldown(30)
          const timer = setInterval(() => {
               setResendCooldown((prev) => {
                    if (prev <= 1) {
                         clearInterval(timer)
                         return 0
                    }
                    return prev - 1
               })
          }, 1000)
     }

     return (
          <div className="flex min-h-screen">
               <div className="hidden sm:block col-span-12 sm:col-span-5 min-s4 p-4 rounded relative w-1/2 ">
                    <video
                         className="absolute inset-0 w-full h-[100vh] object-cover -z-10"
                         autoPlay
                         loop
                         muted
                         playsInline
                         src={video}></video>
               </div>

               {/* Right side - Form */}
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

                         {/* Title */}
                         <div className="text-left space-y-2">
                              <h1 className="text-3xl font-bold text-gray-900">
                                   {step === 'forgotPassword' ? 'Reset Password' : step === 'verification' ? 'Verify OTP' : 'Set New Password'}
                              </h1>
                         </div>

                         {step === 'forgotPassword' && (
                              <form
                                   onSubmit={handleSendOtp}
                                   className="space-y-6">
                                   <InputField
                                        label="Email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="example@gmail.com"
                                        error={errors.email}
                                   />

                                   <button
                                        type="submit"
                                        disabled={verifyLoading}
                                        className={`w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-white font-medium bg-primary-color focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 ${
                                             verifyLoading ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}>
                                        {verifyLoading ? 'Sending OTP...' : 'Send OTP'}
                                   </button>

                                   <div className="flex justify-center">
                                        <Link
                                             navigate
                                             to="/auth/login"
                                             className="text-sm text-orange-600 hover:text-orange-500">
                                             Back to Login?
                                        </Link>
                                   </div>
                              </form>
                         )}

                         {step === 'verification' && (
                              <form
                                   onSubmit={handleVerifyOtp}
                                   className="space-y-6">
                                   <div className="space-y-4">
                                        <p className="text-sm text-gray-500 text-center">
                                             Enter the verification code sent to <span className="font-medium">{email}</span>
                                        </p>

                                        <OTPInput
                                             otp={otp}
                                             setOtp={setOtp}
                                             error={errors.otp}
                                             isDisabled={verifyLoading || resendLoading}
                                        />

                                        <InputField
                                             label="New Password"
                                             type="password"
                                             value={newPassword}
                                             onChange={(e) => setNewPassword(e.target.value)}
                                             placeholder="Enter your new password"
                                             error={errors.newPassword}
                                        />

                                        {errors.otp && <p className="text-red-500 text-sm text-center">{errors.otp}</p>}
                                   </div>

                                   <button
                                        type="submit"
                                        disabled={verifyLoading}
                                        className="w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-white font-medium bg-primary-color focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed">
                                        {verifyLoading ? 'Verifying...' : 'Verify & Reset Password'}
                                   </button>

                                   <div className="flex flex-col items-center gap-3">
                                        <button
                                             type="button"
                                             onClick={handleResendOtp}
                                             disabled={resendCooldown > 0 || resendLoading}
                                             className="text-primary-color hover:text-primary-color/80 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                                             {resendLoading
                                                  ? 'Resending...'
                                                  : resendCooldown > 0
                                                    ? `Resend OTP in ${resendCooldown}s`
                                                    : "Didn't receive the code? Resend"}
                                        </button>

                                        <button
                                             type="button"
                                             onClick={handleGoBack}
                                             className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center gap-1">
                                             <svg
                                                  xmlns="http://www.w3.org/2000/svg"
                                                  className="h-4 w-4"
                                                  fill="none"
                                                  viewBox="0 0 24 24"
                                                  stroke="currentColor">
                                                  <path
                                                       strokeLinecap="round"
                                                       strokeLinejoin="round"
                                                       strokeWidth={2}
                                                       d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                                  />
                                             </svg>
                                             Change email? Re-enter
                                        </button>
                                   </div>
                              </form>
                         )}

                         {errors.submit && <p className="text-red-500 text-sm text-center mt-4">{errors.submit}</p>}
                    </div>
               </div>
          </div>
     )
}

export default ForgotPassword
