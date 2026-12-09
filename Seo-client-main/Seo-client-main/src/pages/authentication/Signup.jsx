import React, { useState, useRef, useEffect, useCallback, memo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'

import { useAuth } from '@/context/AuthContext'
import { usePrice } from '@/context/PriceContext'
import toast from 'react-hot-toast'
import RoiLogo from '@/assets/RoiLogo.png'
import video from '@/assets/video.mp4'

// Constants
const FORM_CONSTANTS = {
     MIN_PASSWORD_LENGTH: 8,
     OTP_LENGTH: 6,
     RESEND_COOLDOWN: 30,
     MAX_ATTEMPTS: 3
}

class ErrorBoundary extends React.Component {
     constructor(props) {
          super(props)
          this.state = { hasError: false, error: null, errorInfo: null }
     }

     static getDerivedStateFromError(error) {
          return { hasError: true, error }
     }

     componentDidCatch(error, errorInfo) {
          this.setState({ errorInfo })
     }

     render() {
          if (this.state.hasError) {
               return (
                    <div
                         role="alert"
                         className="text-center p-4 bg-red-50 text-red-700 rounded-lg">
                         <h2 className="text-lg font-semibold">Oops! Something went wrong</h2>
                         <p>Please refresh the page and try again</p>
                         <p className="text-sm text-gray-500">Error: {this.state.error?.toString()}</p>
                    </div>
               )
          }
          return this.props.children
     }
}

// Reusable Input Component with Password Toggle
const InputField = memo(({ label, type, value, onChange, placeholder, error, required = false }) => {
     const [showPassword, setShowPassword] = useState(false)

     // Only show the eye icon for password fields
     const isPassword = type === 'password'

     // Determine the actual input type based on showPassword state
     const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

     return (
          <div className="flex flex-col gap-2">
               <label className="text-sm font-medium">
                    {label} {required && <span className="text-red-500">*</span>}
               </label>
               <div className="relative">
                    <input
                         type={inputType}
                         value={value}
                         onChange={onChange}
                         placeholder={placeholder}
                         required={required}
                         className={`border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 w-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500`}
                         aria-label={label}
                         aria-invalid={error ? 'true' : 'false'}
                         aria-describedby={error ? `${label}-error` : undefined}
                    />
                    {isPassword && (
                         <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}>
                              {showPassword ? (
                                   <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-5 h-5">
                                        <path
                                             strokeLinecap="round"
                                             strokeLinejoin="round"
                                             d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                                        />
                                   </svg>
                              ) : (
                                   <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-5 h-5">
                                        <path
                                             strokeLinecap="round"
                                             strokeLinejoin="round"
                                             d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                                        />
                                        <path
                                             strokeLinecap="round"
                                             strokeLinejoin="round"
                                             d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                        />
                                   </svg>
                              )}
                         </button>
                    )}
               </div>
               {error && (
                    <span
                         id={`${label}-error`}
                         className="text-red-500 text-xs"
                         role="alert">
                         {error}
                    </span>
               )}
          </div>
     )
})
InputField.displayName = 'InputField'

// Reusable Phone Input Component
const PhoneInputField = memo(({ value, onChange, error, required = false }) => (
     <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Phone Number {required && <span className="text-red-500">*</span>}</label>
          <div className="w-full">
               <PhoneInput
                    defaultCountry="in"
                    value={value}
                    onChange={onChange}
                    className={`w-full ${error ? 'border-red-500' : 'border-gray-300'}`}
                    inputClassName="w-full py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby={error ? 'phone-error' : undefined}
                    countrySelectorStyleProps={{
                         buttonStyle: {
                              borderRight: '1px solid #e2e8f0'
                         }
                    }}
                    hideDropdown={false}
                    disableCountryCode={false}
                    disableDialCodeAndPrefix={false}
                    forceDialCode={true}
                    placeholder="Phone number"
                    onFocus={(e) => {
                         // If empty, pre-fill with just the country code
                         if (!e.target.value) {
                              onChange('+91')
                         }
                    }}
               />
               {error && (
                    <span
                         id="phone-error"
                         className="text-red-500 text-xs mt-1"
                         role="alert">
                         {error}
                    </span>
               )}
          </div>
     </div>
))
PhoneInputField.displayName = 'PhoneInputField'

// OTP Input Component
const OTPInput = memo(({ otp, setOtp, error, isDisabled }) => {
     const inputRefs = useRef([...Array(FORM_CONSTANTS.OTP_LENGTH)].map(() => React.createRef()))

     useEffect(() => {
          inputRefs.current[0]?.current?.focus()
     }, [])

     const handleChange = useCallback(
          (element, index) => {
               if (isDisabled) return
               if (isNaN(element.value)) return

               const newOtp = [...otp]
               newOtp[index] = element.value
               setOtp(newOtp)

               if (element.value && index < FORM_CONSTANTS.OTP_LENGTH - 1) {
                    inputRefs.current[index + 1]?.current?.focus()
               }
          },
          [otp, setOtp, isDisabled]
     )

     const handleKeyDown = useCallback(
          (e, index) => {
               if (isDisabled) return

               switch (e.key) {
                    case 'Backspace':
                         if (!otp[index] && index > 0) {
                              inputRefs.current[index - 1]?.current?.focus()
                         }
                         break
                    case 'ArrowLeft':
                         if (index > 0) {
                              e.preventDefault()
                              inputRefs.current[index - 1]?.current?.focus()
                         }
                         break
                    case 'ArrowRight':
                         if (index < FORM_CONSTANTS.OTP_LENGTH - 1) {
                              e.preventDefault()
                              inputRefs.current[index + 1]?.current?.focus()
                         }
                         break
                    default:
                         break
               }
          },
          [otp, isDisabled]
     )

     const handlePaste = useCallback(
          (e) => {
               e.preventDefault()
               if (isDisabled) return

               const pastedData = e.clipboardData.getData('text').slice(0, FORM_CONSTANTS.OTP_LENGTH)
               if (/^\d+$/.test(pastedData)) {
                    const newOtp = [...otp]
                    pastedData.split('').forEach((value, index) => {
                         if (index < FORM_CONSTANTS.OTP_LENGTH) newOtp[index] = value
                    })
                    setOtp(newOtp)
                    inputRefs.current[Math.min(pastedData.length, FORM_CONSTANTS.OTP_LENGTH - 1)]?.current?.focus()
               }
          },
          [otp, setOtp, isDisabled]
     )

     return (
          <div
               className="flex justify-between gap-1.5 sm:gap-2 my-6 sm:my-8"
               role="group"
               aria-label="OTP input field"
               aria-describedby={error ? 'otp-error' : undefined}>
               {otp.map((digit, index) => (
                    <input
                         key={index}
                         ref={inputRefs.current[index]}
                         type="text"
                         inputMode="numeric"
                         maxLength={1}
                         value={digit}
                         onChange={(e) => handleChange(e.target, index)}
                         onKeyDown={(e) => handleKeyDown(e, index)}
                         onPaste={handlePaste}
                         disabled={isDisabled}
                         aria-label={`Digit ${index + 1} of ${FORM_CONSTANTS.OTP_LENGTH}`}
                         className={`w-10 h-10 sm:w-12 sm:h-12 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg text-center text-lg sm:text-xl focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                              isDisabled ? 'bg-gray-100 cursor-not-allowed' : ''
                         } transition-colors duration-200`}
                    />
               ))}
               {error && (
                    <div
                         id="otp-error"
                         className="sr-only"
                         role="alert">
                         {error}
                    </div>
               )}
          </div>
     )
})
OTPInput.displayName = 'OTPInput'

// Main Component
const Signup = () => {
     const navigate = useNavigate()
     const location = useLocation()
     const queryParams = new URLSearchParams(location.search)
     const redirectTo = queryParams.get('redirectTo')
     const { api, loading: error, clearError, verifyOTP } = useAuth()
     const { formData: projectData, removeActivities, clearFormData } = usePrice()
     clearError()

     const [step, setStep] = useState('signup')
     const [formData, setFormData] = useState({
          fullName: '',
          phoneNumber: '',
          email: '',
          password: '',
          role: 'user'
     })
     const [formErrors, setFormErrors] = useState({})
     const [otp, setOtp] = useState(Array(FORM_CONSTANTS.OTP_LENGTH).fill(''))
     const [resendCooldown, setResendCooldown] = useState(0)
     const [attempts, setAttempts] = useState(0)
     const cooldownRef = useRef(null)

     // Add loading states
     const [isCreatingAccount, setIsCreatingAccount] = useState(false)
     const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
     const [isResendingOtp, setIsResendingOtp] = useState(false)

     useEffect(() => {
          return () => {
               if (cooldownRef.current) {
                    clearInterval(cooldownRef.current)
               }
          }
     }, [])

     const startResendCooldown = useCallback(() => {
          setResendCooldown(FORM_CONSTANTS.RESEND_COOLDOWN)
          cooldownRef.current = setInterval(() => {
               setResendCooldown((prev) => {
                    if (prev <= 1) {
                         clearInterval(cooldownRef.current)
                         return 0
                    }
                    return prev - 1
               })
          }, 1000)
     }, [])

     const validatePhone = useCallback((phone) => {
          const digitsOnly = phone.replace(/\D/g, '')
          return digitsOnly.length >= 10 && digitsOnly.length <= 15
     }, [])

     const validatePassword = useCallback((password) => {
          // Check for minimum length of 8
          if (password.length < 8) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }

          // Check for uppercase letter
          if (!/[A-Z]/.test(password)) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }

          // Check for lowercase letter
          if (!/[a-z]/.test(password)) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }

          // Check for at least one number
          if (!/\d/.test(password)) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }

          // Check for special character - be more inclusive with special characters
          // Check for special character - includes . and _ without unnecessary escapes
          if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }
          // If we passed all checks, return empty string (no error)
          return ''
     }, [])

     // Handle input changes and validate in real-time
     const handleInputChange = useCallback(
          (field, value) => {
               // Update form data
               setFormData((prev) => ({ ...prev, [field]: value }))

               // For password field, validate as user types but with special handling
               if (field === 'password') {
                    // Clear password error immediately when user types a valid password
                    const passwordError = validatePassword(value)
                    if (!passwordError) {
                         setFormErrors((prev) => ({ ...prev, password: '' }))
                    } else if (value.length >= 4) {
                         // Only show error after user has typed at least 4 characters
                         setFormErrors((prev) => ({ ...prev, password: passwordError }))
                    }
               } else {
                    // For non-password fields, clear error when user types
                    if (formErrors[field]) {
                         setFormErrors((prev) => ({ ...prev, [field]: '' }))
                    }
               }
          },
          [formErrors, validatePassword]
     )

     const validateForm = useCallback(() => {
          const errors = {}
          const passwordError = validatePassword(formData.password)

          if (!formData.fullName.trim()) {
               errors.fullName = 'Name is required'
          }

          if (!validatePhone(formData.phoneNumber)) {
               errors.phoneNumber = 'Please enter a valid phone number'
          }

          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
               errors.email = 'Please enter a valid email address'
          }

          if (passwordError) {
               errors.password = passwordError
          }

          setFormErrors(errors)
          return Object.keys(errors).length === 0
     }, [formData, validatePassword, validatePhone])

     const handleSignup = useCallback(
          async (e) => {
               e.preventDefault()

               if (!validateForm()) {
                    return
               }
               clearError()
               setIsCreatingAccount(true)
               try {
                    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
                    const response = await api.post('/api/v1/signup', formData, {
                         headers: {
                              'User-Timezone': userTimezone
                         }
                    })
                    if (response.data.success) {
                         toast.success(response.data.message)
                         setStep('verification')
                         startResendCooldown()
                    } else {
                         toast.error(response.data.message || 'Failed to sign up')
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'An error occurred while signing up')
               } finally {
                    setIsCreatingAccount(false)
               }
          },
          [api, clearError, formData, startResendCooldown, validateForm]
     )

     const handleVerifyOtp = useCallback(
          async (e) => {
               e.preventDefault()

               if (attempts >= FORM_CONSTANTS.MAX_ATTEMPTS) {
                    setFormErrors({ otp: 'Maximum attempts reached. Please request a new OTP.' })
                    return
               }

               if (otp.some((digit) => digit === '')) {
                    setFormErrors({ otp: 'Please fill all the OTP fields' })
                    return
               }

               clearError()
               setIsVerifyingOtp(true)
               try {
                    const verifyResponse = await verifyOTP(formData.email, otp.join(''))

                    if (verifyResponse.success) {
                         toast.success(verifyResponse.message)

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
                    } else {
                         setFormErrors({
                              otp: `Invalid OTP. ${FORM_CONSTANTS.MAX_ATTEMPTS - attempts - 1} attempts remaining.`
                         })
                         setAttempts((prev) => prev + 1)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'An error occurred while verifying OTP')
               } finally {
                    setIsVerifyingOtp(false)
               }
          },
          [api, attempts, clearError, formData.email, navigate, otp, projectData, redirectTo, removeActivities, clearFormData]
     )

     const handleResendOtp = useCallback(async () => {
          if (resendCooldown > 0) return

          clearError()
          setIsResendingOtp(true)
          try {
               const response = await api.post('/api/v1/resend-otp', {
                    email: formData.email
               })
               if (response.data.success) {
                    setOtp(Array(FORM_CONSTANTS.OTP_LENGTH).fill(''))
                    startResendCooldown()
                    setAttempts(0)
                    setFormErrors({})
                    toast.success(response.data.message)
               } else {
                    toast.error(response.data.message || 'Failed to resend OTP')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'An error occurred while resending OTP')
          } finally {
               setIsResendingOtp(false)
          }
     }, [api, clearError, formData.email, resendCooldown, startResendCooldown])

     if (redirectTo === null || redirectTo === undefined || redirectTo === '') {
          navigate('/')
     }

     const handleNavigateToLogin = useCallback(() => {
          const loginUrl = redirectTo ? `/auth/login?redirectTo=${redirectTo}` : '/auth/login'
          navigate(loginUrl)
     }, [navigate, redirectTo])
     return (
          <ErrorBoundary>
               <div className="flex min-h-screen flex-col md:flex-row">
                    <div className="hidden sm:block col-span-12 sm:col-span-5 min-s4 p-4 rounded relative w-1/2">
                         <video
                              className="absolute inset-0 w-full h-[100vh] object-cover -z-10"
                              autoPlay
                              loop
                              muted
                              playsInline
                              src={video}></video>
                    </div>

                    <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-12 bg-white">
                         <div className="w-full max-w-xl border border-gray-200 rounded-md p-5 sm:p-6 md:p-8">
                              {step === 'signup' && (
                                   <>
                                        <div className="mb-6 sm:mb-8">
                                             <div className="flex items-center gap-2 mb-4 sm:mb-6">
                                                  <img
                                                       className="h-10 sm:h-12 w-auto"
                                                       src={RoiLogo}
                                                       alt="logo"
                                                  />
                                             </div>
                                             <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Create an account</h1>
                                             <p className="text-xs sm:text-sm text-gray-500 mt-1">Enter your details below to create your account</p>
                                        </div>

                                        <form
                                             onSubmit={handleSignup}
                                             className="space-y-4 sm:space-y-6">
                                             <InputField
                                                  label="Full Name"
                                                  type="text"
                                                  value={formData.fullName}
                                                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                                                  placeholder="Your Full Name"
                                                  error={formErrors.fullName}
                                                  required
                                             />

                                             <PhoneInputField
                                                  value={formData.phoneNumber}
                                                  onChange={(phone) => handleInputChange('phoneNumber', phone)}
                                                  error={formErrors.phoneNumber}
                                                  required
                                             />

                                             <InputField
                                                  label="Email Address"
                                                  type="email"
                                                  value={formData.email}
                                                  onChange={(e) => handleInputChange('email', e.target.value)}
                                                  placeholder="you@example.com"
                                                  error={formErrors.email}
                                                  required
                                             />

                                             <InputField
                                                  label="Password"
                                                  type="password"
                                                  value={formData.password}
                                                  onChange={(e) => handleInputChange('password', e.target.value)}
                                                  placeholder="Create Your Password"
                                                  error={formErrors.password}
                                                  required
                                             />

                                             {error && (
                                                  <p
                                                       className="text-red-500 text-sm"
                                                       role="alert">
                                                       {error}
                                                  </p>
                                             )}

                                             <button
                                                  type="submit"
                                                  disabled={isCreatingAccount}
                                                  className={`w-full py-2 sm:py-2.5 bg-primary-color text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-primary-color/90 transition-colors ${
                                                       isCreatingAccount ? 'opacity-50 cursor-not-allowed' : ''
                                                  }`}>
                                                  {isCreatingAccount ? 'Creating Account...' : 'Create Account'}
                                             </button>
                                        </form>
                                        <div className="flex items-center justify-center mt-4 sm:mt-5">
                                             <p className="text-xs sm:text-sm">
                                                  Already have an account? Please
                                                  <span>
                                                       <button
                                                            className="text-xs sm:text-sm font-bold text-orange-600 py-2 px-2 sm:px-3 rounded-md"
                                                            onClick={handleNavigateToLogin}>
                                                            Login
                                                       </button>
                                                  </span>
                                             </p>
                                        </div>
                                   </>
                              )}

                              {step === 'verification' && (
                                   <form onSubmit={handleVerifyOtp}>
                                        <div className="flex items-center gap-2 mb-4">
                                             <img
                                                  className="h-10 sm:h-12 w-auto"
                                                  src={RoiLogo}
                                                  alt="Logo"
                                             />
                                        </div>
                                        <h2 className="text-xl sm:text-2xl font-semibold text-center">Enter Verification Code</h2>
                                        <p className="text-xs sm:text-sm text-gray-500 text-center mt-1 sm:mt-2">
                                             Enter the code sent to your email to verify your account.
                                        </p>
                                        <div className="mt-4">
                                             <OTPInput
                                                  otp={otp}
                                                  setOtp={setOtp}
                                                  error={formErrors.otp}
                                                  isDisabled={isVerifyingOtp}
                                             />
                                             {formErrors.otp && (
                                                  <p
                                                       className="text-red-500 text-sm mt-2 text-center"
                                                       role="alert">
                                                       {formErrors.otp}
                                                  </p>
                                             )}
                                             <button
                                                  type="submit"
                                                  disabled={isVerifyingOtp}
                                                  className="w-full mt-4 sm:mt-6 py-2 sm:py-2.5 bg-primary-color text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-primary-color/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                  {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
                                             </button>

                                             <div className="mt-3 sm:mt-4 text-center">
                                                  <button
                                                       type="button"
                                                       onClick={handleResendOtp}
                                                       disabled={resendCooldown > 0 || isResendingOtp}
                                                       className="text-primary-color hover:text-primary-color/80 text-xs sm:text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                                                       {resendCooldown > 0
                                                            ? `Resend OTP in ${resendCooldown}s`
                                                            : isResendingOtp
                                                              ? 'Resending OTP...'
                                                              : "Didn't receive the code? Resend"}
                                                  </button>
                                             </div>
                                        </div>
                                   </form>
                              )}
                         </div>
                    </div>
               </div>
          </ErrorBoundary>
     )
}

export default Signup
