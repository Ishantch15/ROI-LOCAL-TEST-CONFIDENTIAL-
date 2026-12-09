'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { ChevronDown, ChevronUp, Search, User, Mail, Calendar, MoreVertical, ShieldCheck, ShieldAlert } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import InviteButton from '@/components/InviteButton'
import InvitePanel from '@/components/InvitePanel'

// Three Dot Dropdown Menu Component with FIXED positioning
const ThreeDotMenu = memo(({ user, onActivate, onDeactivate }) => {
     const [isOpen, setIsOpen] = useState(false)
     const [position, setPosition] = useState({ top: 0, left: 0 })
     // eslint-disable-next-line no-unused-vars
     const buttonRef = useCallback((node) => {
          if (node !== null) {
               // checking if node is not null
          }
     }, [])

     // Using a different approach for positioning to avoid ref issues in memo
     const handleButtonClick = (e) => {
          e.stopPropagation()
          const buttonRect = e.currentTarget.getBoundingClientRect()
          const windowHeight = window.innerHeight
          const windowWidth = window.innerWidth

          const dropdownWidth = 192
          const dropdownHeight = 100

          const spaceBelow = windowHeight - buttonRect.bottom
          const spaceAbove = buttonRect.top
          const spaceRight = windowWidth - buttonRect.right

          let top = buttonRect.bottom + 8
          let left = buttonRect.left

          if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
               top = buttonRect.top - dropdownHeight - 8
          }

          if (spaceRight < dropdownWidth) {
               left = buttonRect.right - dropdownWidth
          }

          setPosition({ top, left })
          setIsOpen(!isOpen)
     }

     return (
          <div className="relative">
               <button
                    onClick={handleButtonClick}
                    className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                    <MoreVertical
                         size={18}
                         className="text-gray-600"
                    />
               </button>

               {isOpen && (
                    <>
                         <div
                              className="fixed inset-0 z-10"
                              onClick={(e) => {
                                   e.stopPropagation()
                                   setIsOpen(false)
                              }}
                         />
                         <div
                              className="fixed w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200"
                              style={{
                                   top: `${position.top}px`,
                                   left: `${position.left}px`
                              }}>
                              <div className="py-1">
                                   {user.isActive ? (
                                        <button
                                             onClick={(e) => {
                                                  e.stopPropagation()
                                                  onDeactivate(user)
                                                  setIsOpen(false)
                                             }}
                                             className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center">
                                             <ShieldAlert
                                                  size={16}
                                                  className="mr-2 text-yellow-600"
                                             />
                                             <span>Deactivate</span>
                                        </button>
                                   ) : (
                                        <button
                                             onClick={(e) => {
                                                  e.stopPropagation()
                                                  onActivate(user)
                                                  setIsOpen(false)
                                             }}
                                             className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center">
                                             <ShieldCheck
                                                  size={16}
                                                  className="mr-2 text-green-600"
                                             />
                                             <span>Activate</span>
                                        </button>
                                   )}
                                   {/* 
                                   <button
                                        onClick={(e) => {
                                             e.stopPropagation()
                                             onDelete(user)
                                             setIsOpen(false)
                                        }}
                                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center">
                                        <Trash2
                                             size={16}
                                             className="mr-2 text-red-600"
                                        />
                                        <span>Delete</span>
                                   </button>
                                   */}
                              </div>
                         </div>
                    </>
               )}
          </div>
     )
})
ThreeDotMenu.displayName = 'ThreeDotMenu'

// Activate/Deactivate Confirmation Modal Component
const StatusChangeConfirmModal = memo(({ isOpen, onClose, user, onConfirm, isActive }) => {
     const [isProcessing, setIsProcessing] = useState(false)

     const handleConfirm = async () => {
          setIsProcessing(true)
          await onConfirm(user._id)
          setIsProcessing(false)
     }

     if (!isOpen) return null

     return (
          <>
               <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40"
                    onClick={onClose}
               />
               <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                         <div className="p-3 border-b">
                              <h3 className="text-lg font-semibold text-gray-900">{isActive ? 'Deactivate' : 'Activate'} User</h3>
                         </div>

                         <div className="p-6">
                              <p className="text-gray-600">
                                   Are you sure you want to {isActive ? 'deactivate' : 'activate'}{' '}
                                   <span className="font-semibold">{user?.fullName || user?.email}</span>?
                              </p>
                         </div>

                         <div className="p-3 border-t flex justify-end gap-3 bg-gray-50">
                              <button
                                   onClick={onClose}
                                   disabled={isProcessing}
                                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                                   Cancel
                              </button>
                              <button
                                   onClick={handleConfirm}
                                   disabled={isProcessing}
                                   className={`px-4 py-2 text-white rounded-lg transition-colors ${
                                        isActive ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'
                                   } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                   {isProcessing ? (isActive ? 'Deactivating...' : 'Activating...') : isActive ? 'Deactivate' : 'Activate'}
                              </button>
                         </div>
                    </div>
               </div>
          </>
     )
})
StatusChangeConfirmModal.displayName = 'StatusChangeConfirmModal'

// Memoized TableRow component
const TableRow = memo(({ invitedUser, selectedRows, onRowSelect, getRoleBadgeClass, formatDate, onActivate, onDeactivate }) => {
     return (
          <tr className="hover:bg-gray-50 transition-colors duration-200">
               <td className="px-4 py-4 whitespace-nowrap">
                    <input
                         type="checkbox"
                         checked={selectedRows.includes(invitedUser._id)}
                         onChange={() => onRowSelect(invitedUser._id)}
                         className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                         <User
                              size={16}
                              className="text-gray-400 mr-2"
                         />
                         <span className="font-medium mr-2">{invitedUser.fullName || 'Not Available'}</span>
                         {!invitedUser.isActive && <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800">Inactive</span>}
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                         <Mail
                              size={16}
                              className="text-gray-400 mr-2"
                         />
                         <span className="text-sm text-gray-900">{invitedUser.email}</span>
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeClass(invitedUser.role)}`}>
                         {invitedUser.role.charAt(0).toUpperCase() + invitedUser.role.slice(1).replace('-', ' ')}
                    </span>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                         <Calendar
                              size={16}
                              className="text-gray-400 mr-2"
                         />
                         <span className="text-sm text-gray-900">{formatDate(invitedUser.createdAt)}</span>
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap text-center">
                    <ThreeDotMenu
                         user={invitedUser}
                         onActivate={onActivate}
                         onDeactivate={onDeactivate}
                    />
               </td>
          </tr>
     )
})

TableRow.displayName = 'TableRow'

const InvitedUsers = () => {
     const [invitedUsers, setInvitedUsers] = useState([])
     const [isLoading, setIsLoading] = useState(true)
     const [error, setError] = useState('')
     const [searchTerm, setSearchTerm] = useState('')
     const [sortConfig, setSortConfig] = useState({
          key: 'createdAt',
          direction: 'desc'
     })
     const [showInvitePanel, setShowInvitePanel] = useState(false)
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)

     const [statusModalOpen, setStatusModalOpen] = useState(false)
     const [statusAction, setStatusAction] = useState(null) // 'activate' or 'deactivate'
     const [selectedUser, setSelectedUser] = useState(null)

     const { api } = useAuth()

     useEffect(() => {
          fetchInvitedUsers()
     }, [api])

     const fetchInvitedUsers = async () => {
          setIsLoading(true)
          try {
               const response = await api.get('/api/v1/admin/invited-admins')

               if (response.data && response.data.success) {
                    setInvitedUsers(
                         (response.data.data || []).map((user) => ({
                              ...user,
                              isActive: user.isActive !== undefined ? user.isActive : true // Default to true if not present
                         }))
                    )
               } else {
                    setError(response.data?.message || 'An error occurred while retrieving invited users')
               }
          } catch (err) {
               setError(err.response?.data?.message || err.message || 'An error occurred')
          } finally {
               setIsLoading(false)
          }
     }

     // Handle sorting
     const requestSort = useCallback(
          (key) => {
               let direction = 'asc'
               if (sortConfig.key === key && sortConfig.direction === 'asc') {
                    direction = 'desc'
               }
               setSortConfig({ key, direction })
          },
          [sortConfig]
     )

     // Get sorted and filtered users
     const getSortedUsers = useCallback(() => {
          let filteredUsers = [...invitedUsers]

          // Apply search filter
          if (searchTerm) {
               const term = searchTerm.toLowerCase()
               filteredUsers = filteredUsers.filter(
                    (user) =>
                         user.fullName?.toLowerCase().includes(term) ||
                         user.email?.toLowerCase().includes(term) ||
                         user.role?.toLowerCase().includes(term)
               )
          }

          // Apply sorting
          filteredUsers.sort((a, b) => {
               if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1
               }
               if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1
               }
               return 0
          })

          return filteredUsers
     }, [invitedUsers, searchTerm, sortConfig])

     // Get role badge color class
     const getRoleBadgeClass = useCallback((role) => {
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
     }, [])

     // Format date for display
     const formatDate = useCallback((dateString) => {
          if (!dateString) return 'N/A'
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }, [])

     const handleSearch = useCallback((term) => {
          setSearchTerm(term)
     }, [])

     const renderSortIcon = useCallback(
          (field) => {
               if (sortConfig.key !== field) return null
               return sortConfig.direction === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
          },
          [sortConfig]
     )

     const handleRowSelect = useCallback(
          (userId) => {
               if (selectedRows.includes(userId)) {
                    setSelectedRows(selectedRows.filter((id) => id !== userId))
                    if (selectAll) setSelectAll(false)
               } else {
                    setSelectedRows([...selectedRows, userId])
                    if (selectedRows.length + 1 === sortedUsers.length) setSelectAll(true)
               }
          },
          [selectedRows, selectAll]
     )

     const handleSelectAll = useCallback(() => {
          setSelectAll(!selectAll)
          if (!selectAll) {
               setSelectedRows(sortedUsers.map((user) => user._id))
          } else {
               setSelectedRows([])
          }
     }, [selectAll, getSortedUsers])

     const toggleInvitePanel = () => {
          setShowInvitePanel(!showInvitePanel)
     }

     const handleInviteSuccess = () => {
          fetchInvitedUsers()
     }

     const handleActivateUser = useCallback((user) => {
          setSelectedUser(user)
          setStatusAction('activate')
          setStatusModalOpen(true)
     }, [])

     const handleDeactivateUser = useCallback((user) => {
          setSelectedUser(user)
          setStatusAction('deactivate')
          setStatusModalOpen(true)
     }, [])

     const handleConfirmStatusChange = async (userId) => {
          try {
               const endpoint = statusAction === 'activate' ? `/api/v1/admin/activate/${userId}` : `/api/v1/admin/deactivate/${userId}`

               const response = await api.patch(endpoint)

               if (response.data.success) {
                    toast.success(response.data.message || `User ${statusAction}d successfully`)
                    setStatusModalOpen(false)
                    setSelectedUser(null)
                    setStatusAction(null)
                    // Refresh users list
                    fetchInvitedUsers()
               }
          } catch (err) {
               toast.error(err.response?.data?.message || `Failed to ${statusAction} user`)
          }
     }

     const sortedUsers = getSortedUsers()

     return (
          <div className="min-h-screen rounded-xl bg-gray-50">
               <div className="container mx-auto px-4 py-6 max-w-full">
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                         {/* Header and Controls */}
                         <div className="border-b">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                                   <div className="flex items-center">
                                        <h2 className="text-2xl font-semibold mr-2">Invited Team Members</h2>
                                        <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{sortedUsers.length} found</div>
                                   </div>

                                   <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                        <div className="relative w-full lg:w-auto min-w-[250px]">
                                             <div className="flex items-center border rounded-md">
                                                  <div className="p-2 border-r">
                                                       <Search className="h-4 w-4 text-gray-400" />
                                                  </div>
                                                  <input
                                                       type="text"
                                                       placeholder="Search by name, email or role..."
                                                       className="py-2 px-2 outline-none text-sm w-full"
                                                       value={searchTerm}
                                                       onChange={(e) => handleSearch(e.target.value)}
                                                  />
                                             </div>
                                        </div>
                                        <InviteButton onClick={toggleInvitePanel} />
                                   </div>
                              </div>
                         </div>

                         {/* Error Message */}
                         {error && (
                              <div className="p-4 bg-red-50 border-l-4 border-red-400">
                                   <div className="text-red-700">{error}</div>
                              </div>
                         )}

                         {/* Table */}
                         <div className="overflow-x-auto">
                              <table className="w-full divide-y divide-gray-200">
                                   <thead className="bg-gray-50">
                                        <tr>
                                             <th className="w-10 px-4 py-3 bg-gray-50">
                                                  <input
                                                       type="checkbox"
                                                       checked={selectAll}
                                                       onChange={handleSelectAll}
                                                       className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                  />
                                             </th>
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                  onClick={() => requestSort('fullName')}>
                                                  <div className="flex items-center">
                                                       Name
                                                       {renderSortIcon('fullName')}
                                                  </div>
                                             </th>
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                  onClick={() => requestSort('email')}>
                                                  <div className="flex items-center">
                                                       Email
                                                       {renderSortIcon('email')}
                                                  </div>
                                             </th>
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                  onClick={() => requestSort('role')}>
                                                  <div className="flex items-center">
                                                       Role
                                                       {renderSortIcon('role')}
                                                  </div>
                                             </th>
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                  onClick={() => requestSort('createdAt')}>
                                                  <div className="flex items-center">
                                                       Invited Date
                                                       {renderSortIcon('createdAt')}
                                                  </div>
                                             </th>
                                             <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                                                  Actions
                                             </th>
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                             <tr>
                                                  <td
                                                       colSpan="6"
                                                       className="px-4 py-4 text-center">
                                                       <div className="flex justify-center">
                                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : sortedUsers.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="5"
                                                       className="px-4 py-4 text-center text-gray-500">
                                                       No invited users found
                                                  </td>
                                             </tr>
                                        ) : (
                                             sortedUsers.map((invitedUser) => (
                                                  <TableRow
                                                       key={invitedUser._id}
                                                       invitedUser={invitedUser}
                                                       selectedRows={selectedRows}
                                                       onRowSelect={handleRowSelect}
                                                       getRoleBadgeClass={getRoleBadgeClass}
                                                       formatDate={formatDate}
                                                       onActivate={handleActivateUser}
                                                       onDeactivate={handleDeactivateUser}
                                                  />
                                             ))
                                        )}
                                   </tbody>
                              </table>
                         </div>
                    </div>
               </div>

               {/* Invite Panel */}
               <InvitePanel
                    isOpen={showInvitePanel}
                    onClose={() => setShowInvitePanel(false)}
                    onInviteSuccess={handleInviteSuccess}
               />

               <StatusChangeConfirmModal
                    isOpen={statusModalOpen}
                    onClose={() => {
                         setStatusModalOpen(false)
                         setSelectedUser(null)
                         setStatusAction(null)
                    }}
                    user={selectedUser}
                    onConfirm={handleConfirmStatusChange}
                    isActive={statusAction === 'deactivate'}
               />
          </div>
     )
}

export default InvitedUsers
