import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'

const InvitePanel = ({ isOpen, onClose, onInviteSuccess }) => {
     const [inviteForm, setInviteForm] = useState({
          email: '',
          role: ''
     })
     const [inviteLoading, setInviteLoading] = useState(false)
     const [inviteError, setInviteError] = useState('')
     const [inviteSuccess, setInviteSuccess] = useState('')
     const [availableRoles, setAvailableRoles] = useState([])

     const { api, user } = useAuth()

     // Set available roles based on current user's role
     useEffect(() => {
          if (user) {
               let roles = []

               switch (user.role) {
                    case 'admin':
                         // Admin can invite all roles
                         roles = ['team-lead', 'manager', 'admin', 'executive']
                         break
                    case 'manager':
                         // Manager can invite team leads and executives
                         roles = ['team-lead', 'executive']
                         break
                    case 'team-lead':
                         // Team lead can only invite executives
                         roles = ['executive']
                         break
                    default:
                         roles = []
               }

               setAvailableRoles(roles)

               // Set default role to first available role
               if (roles.length > 0 && !inviteForm.role) {
                    setInviteForm((prev) => ({
                         ...prev,
                         role: roles[0]
                    }))
               }
          }
     }, [user])

     // Handle input change for invite form
     const handleInviteInputChange = (e) => {
          const { name, value } = e.target
          setInviteForm((prev) => ({
               ...prev,
               [name]: value
          }))
     }

     // Handle invite form submission
     const handleInviteSubmit = async (e) => {
          e.preventDefault()

          // Don't proceed if user doesn't have permission
          if (availableRoles.length === 0) {
               setInviteError("You don't have permission to invite team members")
               return
          }

          setInviteLoading(true)
          setInviteError('')
          setInviteSuccess('')

          try {
               // Example API call to invite a new user
               const response = await api.post('/api/v1/admin/invite', inviteForm)

               if (response.data && response.data.success) {
                    setInviteSuccess('Invitation sent successfully!')
                    setInviteForm({
                         email: '',
                         role: availableRoles.length > 0 ? availableRoles[0] : ''
                    })

                    // Notify parent component about success
                    if (onInviteSuccess) {
                         onInviteSuccess()
                    }

                    // Close the panel after a delay
                    setTimeout(() => {
                         onClose()
                         setInviteSuccess('')
                    }, 2000)
               } else {
                    setInviteError(response.data?.message || 'Failed to send invitation')
               }
          } catch (err) {
               setInviteError(err.response?.data?.message || err.message || 'An error occurred')
          } finally {
               setInviteLoading(false)
          }
     }

     // Format role name for display
     const formatRoleName = (role) => {
          return role.charAt(0).toUpperCase() + role.slice(1).replace('-', ' ')
     }

     // Reset form when panel is closed
     const handleClose = () => {
          setInviteForm({
               email: '',
               role: availableRoles.length > 0 ? availableRoles[0] : ''
          })
          setInviteError('')
          setInviteSuccess('')
          onClose()
     }

     // Get role badge color class
     const getRoleBadgeClass = (role) => {
          switch (role) {
               case 'admin':
                    return 'bg-purple-100 text-purple-800'
               case 'manager':
                    return 'bg-blue-100 text-blue-800'
               case 'team-lead':
                    return 'bg-green-100 text-green-800'
               case 'executive':
                    return 'bg-yellow-100 text-yellow-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }

     return (
          <>
               {/* Slide-in Invite Panel */}
               <div
                    className={`fixed inset-y-0 right-0 w-[500px] bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
                         isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="h-full flex flex-col overflow-hidden">
                         {/* Header with gradient background */}
                         <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6">
                              <div className="flex justify-between items-center">
                                   <h2 className="text-xl font-bold text-white flex items-center">
                                        <svg
                                             xmlns="http://www.w3.org/2000/svg"
                                             className="h-6 w-6 mr-2"
                                             fill="none"
                                             viewBox="0 0 24 24"
                                             stroke="currentColor">
                                             <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                             />
                                        </svg>
                                        Invite Team Member
                                   </h2>
                                   <button
                                        onClick={handleClose}
                                        className="text-white hover:text-gray-200 p-1 rounded-full hover:bg-orange-700 transition-colors">
                                        <svg
                                             xmlns="http://www.w3.org/2000/svg"
                                             className="h-6 w-6"
                                             fill="none"
                                             viewBox="0 0 24 24"
                                             stroke="currentColor">
                                             <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M6 18L18 6M6 6l12 12"
                                             />
                                        </svg>
                                   </button>
                              </div>
                         </div>

                         <div className="flex-grow overflow-auto p-6">
                              {inviteError && (
                                   <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded shadow-sm">
                                        <div className="flex">
                                             <svg
                                                  xmlns="http://www.w3.org/2000/svg"
                                                  className="h-5 w-5 mr-2"
                                                  viewBox="0 0 20 20"
                                                  fill="currentColor">
                                                  <path
                                                       fillRule="evenodd"
                                                       d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                                       clipRule="evenodd"
                                                  />
                                             </svg>
                                             {inviteError}
                                        </div>
                                   </div>
                              )}

                              {inviteSuccess && (
                                   <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded shadow-sm">
                                        <div className="flex">
                                             <svg
                                                  xmlns="http://www.w3.org/2000/svg"
                                                  className="h-5 w-5 mr-2"
                                                  viewBox="0 0 20 20"
                                                  fill="currentColor">
                                                  <path
                                                       fillRule="evenodd"
                                                       d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                       clipRule="evenodd"
                                                  />
                                             </svg>
                                             {inviteSuccess}
                                        </div>
                                   </div>
                              )}

                              <form
                                   onSubmit={handleInviteSubmit}
                                   className="space-y-6">
                                   <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                                        <div className="text-center mb-4">
                                             <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-orange-100 text-orange-600 mb-2">
                                                  <svg
                                                       xmlns="http://www.w3.org/2000/svg"
                                                       className="h-8 w-8"
                                                       fill="none"
                                                       viewBox="0 0 24 24"
                                                       stroke="currentColor">
                                                       <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                       />
                                                  </svg>
                                             </div>
                                             <h3 className="text-lg font-medium text-gray-900">Send Invitation</h3>
                                             <p className="text-sm text-gray-500">Invite a new team member by email</p>
                                        </div>

                                        <div className="space-y-4">
                                             <div>
                                                  <label
                                                       htmlFor="email"
                                                       className="block text-sm font-medium text-gray-700 mb-1">
                                                       Email Address
                                                  </label>
                                                  <div className="relative rounded-md shadow-sm">
                                                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <svg
                                                                 xmlns="http://www.w3.org/2000/svg"
                                                                 className="h-5 w-5 text-gray-400"
                                                                 fill="none"
                                                                 viewBox="0 0 24 24"
                                                                 stroke="currentColor">
                                                                 <path
                                                                      strokeLinecap="round"
                                                                      strokeLinejoin="round"
                                                                      strokeWidth={2}
                                                                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                                 />
                                                            </svg>
                                                       </div>
                                                       <input
                                                            id="email"
                                                            name="email"
                                                            type="email"
                                                            required
                                                            value={inviteForm.email}
                                                            onChange={handleInviteInputChange}
                                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                                            placeholder="Enter email address"
                                                       />
                                                  </div>
                                             </div>

                                             <div>
                                                  <label
                                                       htmlFor="role"
                                                       className="block text-sm font-medium text-gray-700 mb-1">
                                                       Role
                                                  </label>
                                                  {availableRoles.length > 0 ? (
                                                       <div className="relative rounded-md shadow-sm">
                                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                                 <svg
                                                                      xmlns="http://www.w3.org/2000/svg"
                                                                      className="h-5 w-5 text-gray-400"
                                                                      fill="none"
                                                                      viewBox="0 0 24 24"
                                                                      stroke="currentColor">
                                                                      <path
                                                                           strokeLinecap="round"
                                                                           strokeLinejoin="round"
                                                                           strokeWidth={2}
                                                                           d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                                                      />
                                                                 </svg>
                                                            </div>
                                                            <select
                                                                 id="role"
                                                                 name="role"
                                                                 required
                                                                 value={inviteForm.role}
                                                                 onChange={handleInviteInputChange}
                                                                 className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                                                                 {availableRoles.map((role) => (
                                                                      <option
                                                                           key={role}
                                                                           value={role}>
                                                                           {formatRoleName(role)}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>
                                                  ) : (
                                                       <div className="p-4 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-700 rounded">
                                                            <div className="flex">
                                                                 <svg
                                                                      xmlns="http://www.w3.org/2000/svg"
                                                                      className="h-5 w-5 mr-2"
                                                                      viewBox="0 0 20 20"
                                                                      fill="currentColor">
                                                                      <path
                                                                           fillRule="evenodd"
                                                                           d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                                                           clipRule="evenodd"
                                                                      />
                                                                 </svg>
                                                                 You don&apos;t have permission to invite team members.
                                                            </div>
                                                       </div>
                                                  )}
                                             </div>

                                             {inviteForm.role && (
                                                  <div className="pt-2">
                                                       <div className="text-sm text-gray-500 mb-2">Selected Role:</div>
                                                       <span
                                                            className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${getRoleBadgeClass(inviteForm.role)}`}>
                                                            {formatRoleName(inviteForm.role)}
                                                       </span>
                                                  </div>
                                             )}
                                        </div>
                                   </div>
                              </form>
                         </div>

                         <div className="p-6 border-t border-gray-200 bg-gray-50">
                              <button
                                   type="submit"
                                   form="inviteForm"
                                   onClick={handleInviteSubmit}
                                   disabled={inviteLoading || availableRoles.length === 0}
                                   className={`w-full py-3 px-4 rounded-md flex justify-center items-center shadow-sm font-medium ${
                                        availableRoles.length > 0
                                             ? 'bg-orange-600 hover:bg-orange-700 text-white'
                                             : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                   }`}>
                                   {inviteLoading ? (
                                        <div className="flex items-center">
                                             <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                                             <span>Sending...</span>
                                        </div>
                                   ) : (
                                        <div className="flex items-center">
                                             <svg
                                                  xmlns="http://www.w3.org/2000/svg"
                                                  className="h-5 w-5 mr-2"
                                                  viewBox="0 0 20 20"
                                                  fill="currentColor">
                                                  <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                                             </svg>
                                             <span>Send Invitation</span>
                                        </div>
                                   )}
                              </button>
                         </div>
                    </div>
               </div>

               {/* Overlay when panel is open */}
               {isOpen && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 z-40 backdrop-blur-sm transition-opacity"
                         onClick={handleClose}></div>
               )}
          </>
     )
}

export default InvitePanel
