import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'

const InviteMembers = () => {
     const { user, inviteUser, success: successMsg, error: errorMsg, clearSuccess, clearError } = useAuth()
     const [email, setEmail] = useState('')
     const [role, setRole] = useState('')
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [localSuccess, setLocalSuccess] = useState('')
     const [localError, setLocalError] = useState('')

     // Define which roles can be invited by current user role
     const allowedRolesToInvite = {
          admin: ['admin', 'manager', 'team-lead', 'executive'],
          manager: ['team-lead', 'executive'],
          'team-lead': ['executive'],
          executive: []
     }

     // Get allowed roles for current user
     const invitableRoles = allowedRolesToInvite[user?.role] || []

     // Clear success/error messages when component unmounts
     useEffect(() => {
          return () => {
               clearSuccess()
               clearError()
          }
     }, [clearSuccess, clearError])

     const handleSubmit = async (e) => {
          e.preventDefault()
          clearSuccess()
          clearError()
          setLocalSuccess('')
          setLocalError('')

          if (!email) {
               setLocalError('Please enter an email address')
               return
          }

          if (!role) {
               setLocalError('Please select a role')
               return
          }

          // Check if user is allowed to invite selected role
          if (!invitableRoles.includes(role)) {
               setLocalError(`You don't have permission to invite users with the ${role} role`)
               return
          }

          setIsSubmitting(true)

          try {
               const { error } = await inviteUser(email, role)

               if (!error) {
                    setLocalSuccess(successMsg)
               } else {
                    setLocalError(errorMsg)
               }
          } catch {
               setLocalError(errorMsg || 'An unexpected error occurred')
          } finally {
               setIsSubmitting(false)
          }
     }

     return (
          <div className="p-6 max-w-2xl mx-auto bg-white rounded-lg shadow-md">
               <h1 className="text-2xl font-bold mb-6">Invite Team Members</h1>

               {(localSuccess || successMsg) && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">{localSuccess || successMsg}</div>}

               {(localError || errorMsg) && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{localError || errorMsg}</div>}

               <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                         <label
                              htmlFor="email"
                              className="block text-sm font-medium text-gray-700 mb-1">
                              Email Address
                         </label>
                         <input
                              type="email"
                              id="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Enter email address"
                              required
                         />
                    </div>

                    <div className="mb-6">
                         <label
                              htmlFor="role"
                              className="block text-sm font-medium text-gray-700 mb-1">
                              Role
                         </label>
                         <select
                              id="role"
                              value={role}
                              onChange={(e) => setRole(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required>
                              <option value="">Select a role</option>
                              {invitableRoles.map((roleOption) => (
                                   <option
                                        key={roleOption}
                                        value={roleOption}>
                                        {roleOption.charAt(0).toUpperCase() + roleOption.slice(1).replace('-', ' ')}
                                   </option>
                              ))}
                         </select>
                    </div>

                    <button
                         type="submit"
                         disabled={isSubmitting}
                         className={`w-full py-2 px-4 rounded-md text-white font-medium ${
                              isSubmitting ? 'bg-primary-color cursor-not-allowed' : 'bg-primary-color hover:bg-primary-color'
                         }`}>
                         {isSubmitting ? 'Sending Invitation...' : 'Send Invitation'}
                    </button>
               </form>

               <div className="mt-8">
                    <h2 className="text-lg font-semibold mb-3">Who can you invite?</h2>
                    {invitableRoles.length > 0 ? (
                         <ul className="list-disc pl-5">
                              {invitableRoles.map((roleOption) => (
                                   <li
                                        key={roleOption}
                                        className="mb-1">
                                        {roleOption.charAt(0).toUpperCase() + roleOption.slice(1).replace('-', ' ')}
                                   </li>
                              ))}
                         </ul>
                    ) : (
                         <p className="text-gray-500 italic">Your current role does not allow you to invite new members.</p>
                    )}
               </div>
          </div>
     )
}

export default InviteMembers
