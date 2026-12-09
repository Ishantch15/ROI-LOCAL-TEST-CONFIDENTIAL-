import React, { useState, useEffect, useCallback, memo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import RoiLogo from '@/assets/RoiLogo.png'
import video from '@/assets/video.mp4'

// Error Boundary Component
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

// Reusable Input Component
const InputField = memo(({ label, type, value, onChange, placeholder, error, required = false, disabled = false, autoComplete = 'on' }) => (
     <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
               {label} {required && <span className="text-red-500">*</span>}
          </label>
          <input
               type={type}
               value={value}
               onChange={onChange}
               placeholder={placeholder}
               required={required}
               disabled={disabled}
               autoComplete={autoComplete}
               className={`border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
               aria-label={label}
               aria-invalid={error ? 'true' : 'false'}
               aria-describedby={error ? `${label}-error` : undefined}
          />
          {error && (
               <span
                    id={`${label}-error`}
                    className="text-red-500 text-xs"
                    role="alert">
                    {error}
               </span>
          )}
     </div>
))
InputField.displayName = 'InputField'

// Reusable Password Input Component
const PasswordField = memo(({ label, value, onChange, placeholder, error, required = false, autoComplete = 'new-password' }) => {
     const [showPassword, setShowPassword] = useState(false)

     const togglePasswordVisibility = () => {
          setShowPassword(!showPassword)
     }

     return (
          <div className="flex flex-col gap-2">
               <label className="text-sm font-medium">
                    {label} {required && <span className="text-red-500">*</span>}
               </label>
               <div className="relative">
                    <input
                         type={showPassword ? 'text' : 'password'}
                         value={value}
                         onChange={onChange}
                         placeholder={placeholder}
                         required={required}
                         autoComplete={autoComplete}
                         className={`border w-full ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500`}
                         aria-label={label}
                         aria-invalid={error ? 'true' : 'false'}
                         aria-describedby={error ? `${label}-error` : undefined}
                    />
                    <button
                         type="button"
                         onClick={togglePasswordVisibility}
                         className="absolute inset-y-0 right-0 pr-3 flex items-center"
                         aria-label={showPassword ? 'Hide password' : 'Show password'}>
                         {showPassword ? (
                              <svg
                                   xmlns="http://www.w3.org/2000/svg"
                                   width="20"
                                   height="20"
                                   viewBox="0 0 24 24"
                                   fill="none"
                                   stroke="currentColor"
                                   strokeWidth="2"
                                   strokeLinecap="round"
                                   strokeLinejoin="round">
                                   <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                   <line
                                        x1="1"
                                        y1="1"
                                        x2="23"
                                        y2="23"
                                   />
                              </svg>
                         ) : (
                              <svg
                                   xmlns="http://www.w3.org/2000/svg"
                                   width="20"
                                   height="20"
                                   viewBox="0 0 24 24"
                                   fill="none"
                                   stroke="currentColor"
                                   strokeWidth="2"
                                   strokeLinecap="round"
                                   strokeLinejoin="round">
                                   <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                   <circle
                                        cx="12"
                                        cy="12"
                                        r="3"
                                   />
                              </svg>
                         )}
                    </button>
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
PasswordField.displayName = 'PasswordField'

// Main Component
const InvitationRegistration = () => {
     const navigate = useNavigate()
     const location = useLocation()
     const queryParams = new URLSearchParams(location.search)
     const token = queryParams.get('token')
     const { api, clearError } = useAuth()

     const [loading, setLoading] = useState(true)
     const [registering, setRegistering] = useState(false)
     const [verificationError, setVerificationError] = useState('')
     const [localError, setLocalError] = useState('')
     const [invitationData, setInvitationData] = useState(null)

     const [formData, setFormData] = useState({
          fullName: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: ''
     })

     const [formErrors, setFormErrors] = useState({})

     // Validate invitation token
     useEffect(() => {
          const verifyInvitation = async () => {
               if (!token) {
                    setVerificationError('Invitation token is missing')
                    setLoading(false)
                    return
               }

               clearError()
               try {
                    const response = await api.get(`/api/v1/admin/invitation/verify?token=${token}`)

                    if (response.data.success) {
                         setInvitationData(response.data.data)
                         // Pre-fill form data with email and role from invitation
                         setFormData((prev) => ({
                              ...prev,
                              email: response.data.data.email,
                              role: response.data.data.role
                         }))
                    } else {
                         setVerificationError(response.data.message || 'Invalid or expired invitation')
                    }
               } catch (error) {
                    setVerificationError(error.response?.data?.message || 'Failed to verify invitation. Please try again.')
               } finally {
                    setLoading(false)
               }
          }

          verifyInvitation()
     }, [token, api, clearError])

     const validatePassword = useCallback((password) => {
          const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9])[A-Za-z\d\W_]{8,}$/
          if (!passwordRegex.test(password)) {
               return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
          }
          return ''
     }, [])

     const validateForm = useCallback(() => {
          const errors = {}
          const passwordError = validatePassword(formData.password)

          if (!formData.fullName.trim()) {
               errors.fullName = 'Name is required'
          }

          if (passwordError) {
               errors.password = passwordError
          }

          if (formData.password !== formData.confirmPassword) {
               errors.confirmPassword = 'Passwords do not match'
          }

          setFormErrors(errors)
          return Object.keys(errors).length === 0
     }, [formData, validatePassword])

     const handleSubmit = async (e) => {
          e.preventDefault()

          if (!validateForm()) {
               return
          }

          setRegistering(true)
          clearError()

          try {
               // Get user's timezone
               const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

               // Use the header approach with the specific "User-Timezone" header name
               const response = await api.post(
                    `/api/v1/admin/register-from-invitation?token=${token}`,
                    {
                         fullName: formData.fullName,
                         password: formData.password
                    },
                    {
                         headers: {
                              'User-Timezone': userTimezone // Custom header to send timezone with specific name
                         }
                    }
               )

               if (response.data.success) {
                    toast.success(response.data.message || 'Registration successful')

                    // Check if the user object is returned in the response
                    if (response.data.data) {
                         // Store user data in localStorage
                         localStorage.setItem('user', JSON.stringify(response.data.data))

                         // Define role-based redirects
                         const roleBasedRedirects = {
                              user: '/dashboard',
                              admin: '/admin/dashboard',
                              manager: '/admin/dashboard',
                              'team-lead': '/admin/dashboard',
                              executive: '/admin/dashboard'
                         }

                         // Get user role from response
                         const userRole = response.data.data.role

                         // Redirect based on user role
                         const redirectPath = roleBasedRedirects[userRole] || '/auth/login'
                         navigate(redirectPath)
                    } else {
                         // If no user data, redirect to login
                         navigate('/auth/login')
                    }
               } else {
                    toast.error(response.data.message || 'Registration failed')
                    setLocalError(response.data.message || 'Registration failed. Please try again.')
               }
          } catch (error) {
               // Improved error handling with more detailed logging
               if (error.response) {
                    // The request was made and the server responded with a status code
                    // that falls out of the range of 2xx

                    const errorMessage = error.response.data?.message || `Server error (${error.response.status}): Please try again later`
                    toast.error(errorMessage)
                    setLocalError(errorMessage)
               } else if (error.request) {
                    // The request was made but no response was received

                    toast.error('No response from server. Please check your connection and try again.')
                    setLocalError('Network error: Unable to connect to the server. Please check your internet connection.')
               } else {
                    // Something happened in setting up the request that triggered an Error

                    toast.error('An unexpected error occurred')
                    setLocalError(`Something went wrong: ${error.message}`)
               }
          } finally {
               setRegistering(false)
          }
     }

     if (loading) {
          return (
               <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
               </div>
          )
     }

     return (
          <ErrorBoundary>
               <div className="min-h-screen flex flex-col md:flex-row">
                    <div className="hidden sm:block col-span-12 sm:col-span-5 p-4 rounded relative w-1/2">
                         <video
                              className="absolute inset-0 w-full min-h-screen object-cover -z-10"
                              autoPlay
                              loop
                              muted
                              playsInline
                              src={video}></video>
                    </div>

                    <div className="w-full md:w-1/2 flex items-center justify-center p-3 bg-white overflow-y-auto">
                         <div className="w-full max-w-[620px]">
                              <div className="flex items-center gap-2 mb-6">
                                   <img
                                        className="h-12 w-auto"
                                        src={RoiLogo}
                                        alt="logo"
                                   />
                              </div>

                              {verificationError ? (
                                   <div className="text-center">
                                        <h1 className="text-2xl font-semibold mb-4">Invitation Error</h1>
                                        <div className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">
                                             <p>{verificationError}</p>
                                        </div>
                                        <button
                                             onClick={() => navigate('/auth/login')}
                                             className="mt-4 px-4 py-2 bg-primary-color text-white font-semibold rounded-lg hover:bg-primary-color/90 transition-colors">
                                             Go to Login
                                        </button>
                                   </div>
                              ) : (
                                   <>
                                        <div className="mb-8">
                                             <h1 className="text-2xl font-semibold text-center tracking-tight">Complete Your Registration</h1>
                                             <p className="text-sm text-gray-500 text-center">
                                                  You have been invited to join as a {invitationData?.role || 'team member'}
                                             </p>
                                        </div>

                                        <form
                                             onSubmit={handleSubmit}
                                             className="space-y-6">
                                             <InputField
                                                  label="Full Name"
                                                  type="text"
                                                  value={formData.fullName}
                                                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                  placeholder="Your Full Name"
                                                  error={formErrors.fullName}
                                                  autoComplete="off"
                                                  required
                                             />

                                             <InputField
                                                  label="Email Address"
                                                  type="email"
                                                  value={formData.email}
                                                  onChange={() => {}} // Email is not editable
                                                  placeholder="you@example.com"
                                                  disabled={true}
                                                  autoComplete="off"
                                                  required
                                             />

                                             <PasswordField
                                                  label="Password"
                                                  value={formData.password}
                                                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                  placeholder="Create Your Password"
                                                  error={formErrors.password}
                                                  autoComplete="new-password"
                                                  required
                                             />

                                             <PasswordField
                                                  label="Confirm Password"
                                                  value={formData.confirmPassword}
                                                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                  placeholder="Confirm Your Password"
                                                  error={formErrors.confirmPassword}
                                                  autoComplete="new-password"
                                                  required
                                             />

                                             {/* Display only local errors */}
                                             {localError && (
                                                  <div
                                                       className="p-3 bg-red-50 text-red-700 rounded-lg my-4"
                                                       role="alert">
                                                       {localError}
                                                  </div>
                                             )}

                                             <button
                                                  type="submit"
                                                  disabled={registering}
                                                  className={`w-full py-2 bg-primary-color text-white font-semibold rounded-lg hover:bg-primary-color/90 transition-colors ${
                                                       registering ? 'opacity-50 cursor-not-allowed' : ''
                                                  }`}>
                                                  {registering ? 'Completing Registration...' : 'Complete Registration'}
                                             </button>
                                        </form>
                                        <div className="flex items-center justify-center mt-5">
                                             <p className="text-sm">
                                                  Already have an account?
                                                  <span>
                                                       <button
                                                            className="text-sm font-bold text-orange-600 py-2 px-3 rounded-md"
                                                            onClick={() => navigate('/auth/login')}>
                                                            Login
                                                       </button>
                                                  </span>
                                             </p>
                                        </div>
                                   </>
                              )}
                         </div>
                    </div>
               </div>
          </ErrorBoundary>
     )
}

export default InvitationRegistration
