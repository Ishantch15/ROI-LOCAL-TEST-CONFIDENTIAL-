import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'

import { Eye, EyeOff } from 'lucide-react'

const ChangePassword = () => {
     const navigate = useNavigate()
     const { api } = useAuth()
     const [formData, setFormData] = useState({
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
     })
     const [error, setError] = useState('')
     const [success, setSuccess] = useState('')
     const [loading, setLoading] = useState(false)
     const [passwordValidation, setPasswordValidation] = useState({
          length: false,
          uppercase: false,
          number: false,
          special: false
     })
     const [showPassword, setShowPassword] = useState({
          oldPassword: false,
          newPassword: false,
          confirmPassword: false
     })

     const handleChange = (e) => {
          const { name, value } = e.target
          setFormData({
               ...formData,
               [name]: value
          })

          // Update password validation state when new password changes
          if (name === 'newPassword') {
               validatePassword(value)
          }
     }

     const validatePassword = (password) => {
          setPasswordValidation({
               length: password.length >= 8,
               uppercase: /[A-Z]/.test(password),
               number: /[0-9]/.test(password),
               special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
          })
     }

     const isPasswordValid = () => {
          return Object.values(passwordValidation).every(Boolean)
     }

     const handleSubmit = async (e) => {
          e.preventDefault()
          setError('')
          setSuccess('')

          // Validate passwords match
          if (formData.newPassword !== formData.confirmPassword) {
               setError('New passwords do not match')
               return
          }

          // Validate password meets all requirements
          if (!isPasswordValid()) {
               setError('Password does not meet all requirements')
               return
          }

          setLoading(true)

          try {
               // eslint-disable-next-line no-unused-vars
               const response = await api.put('/api/v1/reset-password', {
                    oldPassword: formData.oldPassword,
                    newPassword: formData.newPassword
               })

               setSuccess('Password updated successfully!')
               // Clear form
               setFormData({
                    oldPassword: '',
                    newPassword: '',
                    confirmPassword: ''
               })

               // Redirect to dashboard after successful password change
               setTimeout(() => {
                    navigate('/dashboard')
               }, 2000)
          } catch (err) {
               // Display the exact error message from the server
               setError(err.response?.data?.message || 'An error occurred. Please try again.')
          } finally {
               setLoading(false)
          }
     }

     return (
          <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
               <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
                    {/* <div className="flex justify-center mb-8">
          <img src={RoiLogo} alt="ROI Spectrum Logo" className="h-12" />
        </div> */}

                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Change Password</h1>
                    <p className="text-gray-600 mb-6">Update your account password</p>

                    {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

                    {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">{success}</div>}

                    <form onSubmit={handleSubmit}>
                         <div className="mb-4">
                              <label
                                   htmlFor="oldPassword"
                                   className="block text-gray-700 mb-2">
                                   Current Password
                              </label>
                              <div className="relative">
                                   <input
                                        type={showPassword.oldPassword ? 'text' : 'password'}
                                        id="oldPassword"
                                        name="oldPassword"
                                        value={formData.oldPassword}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                   />
                                   <button
                                        type="button"
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        onClick={() => setShowPassword({ ...showPassword, oldPassword: !showPassword.oldPassword })}>
                                        {showPassword.oldPassword ? (
                                             <EyeOff className="h-5 w-5 text-gray-500" />
                                        ) : (
                                             <Eye className="h-5 w-5 text-gray-500" />
                                        )}
                                   </button>
                              </div>
                         </div>

                         <div className="mb-4">
                              <label
                                   htmlFor="newPassword"
                                   className="block text-gray-700 mb-2">
                                   New Password
                              </label>
                              <div className="relative">
                                   <input
                                        type={showPassword.newPassword ? 'text' : 'password'}
                                        id="newPassword"
                                        name="newPassword"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                   />
                                   <button
                                        type="button"
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        onClick={() => setShowPassword({ ...showPassword, newPassword: !showPassword.newPassword })}>
                                        {showPassword.newPassword ? (
                                             <EyeOff className="h-5 w-5 text-gray-500" />
                                        ) : (
                                             <Eye className="h-5 w-5 text-gray-500" />
                                        )}
                                   </button>
                              </div>

                              {/* Password requirements indicator */}
                              <div className="mt-2 text-sm">
                                   <p className="font-medium text-gray-700 mb-1">Password must contain:</p>
                                   <ul className="space-y-1 pl-2">
                                        <li className={passwordValidation.length ? 'text-green-600' : 'text-gray-500'}>✓ At least 8 characters</li>
                                        <li className={passwordValidation.uppercase ? 'text-green-600' : 'text-gray-500'}>
                                             ✓ At least one capital letter
                                        </li>
                                        <li className={passwordValidation.number ? 'text-green-600' : 'text-gray-500'}>✓ At least one number</li>
                                        <li className={passwordValidation.special ? 'text-green-600' : 'text-gray-500'}>
                                             ✓ At least one special character (!@#$%^&*...)
                                        </li>
                                   </ul>
                              </div>
                         </div>

                         <div className="mb-6">
                              <label
                                   htmlFor="confirmPassword"
                                   className="block text-gray-700 mb-2">
                                   Confirm New Password
                              </label>
                              <div className="relative">
                                   <input
                                        type={showPassword.confirmPassword ? 'text' : 'password'}
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                   />
                                   <button
                                        type="button"
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        onClick={() => setShowPassword({ ...showPassword, confirmPassword: !showPassword.confirmPassword })}>
                                        {showPassword.confirmPassword ? (
                                             <EyeOff className="h-5 w-5 text-gray-500" />
                                        ) : (
                                             <Eye className="h-5 w-5 text-gray-500" />
                                        )}
                                   </button>
                              </div>
                              {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                                   <p className="mt-1 text-sm text-red-600">Passwords do not match</p>
                              )}
                         </div>

                         <button
                              type="submit"
                              disabled={loading || !isPasswordValid() || formData.newPassword !== formData.confirmPassword}
                              className={`w-full ${
                                   loading || !isPasswordValid() || formData.newPassword !== formData.confirmPassword
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-orange-600 hover:bg-orange-700'
                              } text-white font-medium py-2 px-4 rounded-md transition duration-300 mb-4`}>
                              {loading ? 'Updating...' : 'Update Password'}
                         </button>
                    </form>

                    <div className="text-center mt-4">
                         <button
                              onClick={() => navigate('/dashboard')}
                              className="text-orange-600 hover:text-orange-800">
                              Cancel
                         </button>
                    </div>
               </div>
          </div>
     )
}

export default ChangePassword
