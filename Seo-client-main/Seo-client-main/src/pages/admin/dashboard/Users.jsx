'use client'

import { useState, useEffect, useCallback, memo, useRef } from 'react'
import {
     ChevronDown,
     ChevronUp,
     Filter,
     Columns,
     X,
     Check,
     Search,
     Phone,
     Mail,
     User,
     MoreVertical,
     Edit,
     Trash2,
     ShieldCheck,
     ShieldAlert
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { debounce } from 'lodash'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'
import {
     Pagination,
     PaginationContent,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious,
     PaginationEllipsis
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Phone Input Field Component (reused from signup)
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

// Input Field Component (reused from signup)
const InputField = memo(({ label, type, value, onChange, placeholder, error, required = false, disabled = false }) => {
     return (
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
                    className={`border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 w-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                         disabled ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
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
     )
})
InputField.displayName = 'InputField'

// Three Dot Dropdown Menu Component with FIXED positioning
const ThreeDotMenu = memo(({ user, onEdit, onDelete, onActivate, onDeactivate }) => {
     const [isOpen, setIsOpen] = useState(false)
     const [position, setPosition] = useState({ top: 0, left: 0 })
     const buttonRef = useRef(null)

     useEffect(() => {
          if (isOpen && buttonRef.current) {
               const buttonRect = buttonRef.current.getBoundingClientRect()
               const windowHeight = window.innerHeight
               const windowWidth = window.innerWidth

               const dropdownWidth = 192 // 48 * 4 = 192px (w-48)
               const dropdownHeight = 100

               // Calculate space below and above
               const spaceBelow = windowHeight - buttonRect.bottom
               const spaceAbove = buttonRect.top

               // Calculate space on right and left
               const spaceRight = windowWidth - buttonRect.right
               // const spaceLeft = buttonRect.left

               let top = buttonRect.bottom + 8 // Default: below button
               let left = buttonRect.left // Default: align with button left

               // If not enough space below, open above
               if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
                    top = buttonRect.top - dropdownHeight - 8
               }

               // If not enough space on right, align to right of button
               if (spaceRight < dropdownWidth) {
                    left = buttonRect.right - dropdownWidth
               }

               setPosition({ top, left })
          }
     }, [isOpen])

     return (
          <div className="relative">
               <button
                    ref={buttonRef}
                    onClick={() => setIsOpen(!isOpen)}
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
                              onClick={() => setIsOpen(false)}
                         />
                         <div
                              className="fixed w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200"
                              style={{
                                   top: `${position.top}px`,
                                   left: `${position.left}px`
                              }}>
                              <div className="py-1">
                                   <button
                                        onClick={() => {
                                             onEdit(user)
                                             setIsOpen(false)
                                        }}
                                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center">
                                        <Edit
                                             size={16}
                                             className="mr-2 text-blue-600"
                                        />
                                        <span>Edit</span>
                                   </button>
                                   {user.isActive ? (
                                        <button
                                             onClick={() => {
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
                                             onClick={() => {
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
                                   <button
                                        onClick={() => {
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
                              </div>
                         </div>
                    </>
               )}
          </div>
     )
})
ThreeDotMenu.displayName = 'ThreeDotMenu'

// Edit User Modal Component (Full Height Side Panel)
const EditUserModal = memo(({ isOpen, onClose, user, onSave }) => {
     const [formData, setFormData] = useState({
          fullName: '',
          email: '',
          phoneNumber: ''
     })
     const [formErrors, setFormErrors] = useState({})
     const [isSaving, setIsSaving] = useState(false)

     useEffect(() => {
          if (user) {
               setFormData({
                    fullName: user.fullName || '',
                    email: user.email || '',
                    phoneNumber: user.phoneNumber || ''
               })
               setFormErrors({})
          }
     }, [user])

     const validatePhone = useCallback((phone) => {
          const digitsOnly = phone.replace(/\D/g, '')
          return digitsOnly.length >= 10 && digitsOnly.length <= 15
     }, [])

     const validateForm = useCallback(() => {
          const errors = {}

          if (!formData.fullName.trim()) {
               errors.fullName = 'Name is required'
          }

          if (!validatePhone(formData.phoneNumber)) {
               errors.phoneNumber = 'Please enter a valid phone number'
          }

          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
               errors.email = 'Please enter a valid email address'
          }

          setFormErrors(errors)
          return Object.keys(errors).length === 0
     }, [formData, validatePhone])

     const handleInputChange = useCallback(
          (field, value) => {
               setFormData((prev) => ({ ...prev, [field]: value }))
               if (formErrors[field]) {
                    setFormErrors((prev) => ({ ...prev, [field]: '' }))
               }
          },
          [formErrors]
     )

     const handleSave = async () => {
          if (!validateForm()) {
               return
          }

          setIsSaving(true)
          await onSave(user._id, formData)
          setIsSaving(false)
     }

     return (
          <div
               className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[400px] lg:w-[450px] xl:w-[500px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
               }`}>
               <div className="flex flex-col h-full">
                    <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                         <h3 className="text-lg font-semibold">Edit User</h3>
                         <button
                              onClick={onClose}
                              className="text-white hover:text-gray-200">
                              <X size={24} />
                         </button>
                    </div>

                    <div className="p-6 space-y-4 flex-1 overflow-y-auto">
                         <InputField
                              label="Full Name"
                              type="text"
                              value={formData.fullName}
                              onChange={(e) => handleInputChange('fullName', e.target.value)}
                              placeholder="Full Name"
                              error={formErrors.fullName}
                              required
                         />

                         <InputField
                              label="Email Address"
                              type="email"
                              value={formData.email}
                              onChange={(e) => handleInputChange('email', e.target.value)}
                              placeholder="Email Address"
                              error={formErrors.email}
                              required
                         />

                         <PhoneInputField
                              value={formData.phoneNumber}
                              onChange={(phone) => handleInputChange('phoneNumber', phone)}
                              error={formErrors.phoneNumber}
                              required
                         />
                    </div>

                    <div className="p-6 border-t flex justify-end gap-3 bg-gray-50">
                         <button
                              onClick={onClose}
                              disabled={isSaving}
                              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                              Cancel
                         </button>
                         <button
                              onClick={handleSave}
                              disabled={isSaving}
                              className={`px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors ${
                                   isSaving ? 'opacity-50 cursor-not-allowed' : ''
                              }`}>
                              {isSaving ? 'Saving...' : 'Save Changes'}
                         </button>
                    </div>
               </div>
          </div>
     )
})
EditUserModal.displayName = 'EditUserModal'

// Delete Confirmation Modal Component
const DeleteConfirmModal = memo(({ isOpen, onClose, user, onConfirm }) => {
     const [isDeleting, setIsDeleting] = useState(false)

     const handleDelete = async () => {
          setIsDeleting(true)
          await onConfirm(user._id)
          setIsDeleting(false)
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
                              <h3 className="text-lg font-semibold text-gray-900">Delete User</h3>
                         </div>

                         <div className="p-6">
                              <p className="text-gray-600">
                                   Are you sure you want to delete <span className="font-semibold">{user?.fullName}</span>? This action cannot be
                                   undone.
                              </p>
                         </div>

                         <div className="p-3 border-t flex justify-end gap-3 bg-gray-50">
                              <button
                                   onClick={onClose}
                                   disabled={isDeleting}
                                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                                   Cancel
                              </button>
                              <button
                                   onClick={handleDelete}
                                   disabled={isDeleting}
                                   className={`px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ${
                                        isDeleting ? 'opacity-50 cursor-not-allowed' : ''
                                   }`}>
                                   {isDeleting ? 'Deleting...' : 'Delete'}
                              </button>
                         </div>
                    </div>
               </div>
          </>
     )
})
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
                                   <span className="font-semibold">{user?.fullName}</span>?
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

DeleteConfirmModal.displayName = 'DeleteConfirmModal'

// Memoized TableRow component to prevent unnecessary re-renders
const TableRow = memo(
     ({ user, selectedColumns, selectedRows, onRowSelect, formatPhoneNumber, isLoading, onEdit, onDelete, onActivate, onDeactivate, isAdmin }) => {
          return (
               <tr className={`hover:bg-gray-50 transition-colors duration-200 ${isLoading ? 'bg-yellow-50' : ''}`}>
                    <td className="px-4 py-4 whitespace-nowrap">
                         <input
                              type="checkbox"
                              checked={selectedRows.includes(user.email)}
                              onChange={() => onRowSelect(user.email)}
                              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                         />
                    </td>
                    {selectedColumns.fullName && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                   <User
                                        size={16}
                                        className="text-gray-400 mr-2"
                                   />
                                   <span className="font-medium mr-2">{user.fullName}</span>
                                   {!user.isActive && <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800">Inactive</span>}
                              </div>
                         </td>
                    )}
                    {selectedColumns.email && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                   <Mail
                                        size={16}
                                        className="text-gray-400 mr-2"
                                   />
                                   <span className="text-sm text-gray-900">{user.email}</span>
                              </div>
                         </td>
                    )}
                    {selectedColumns.phoneNumber && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                   <Phone
                                        size={16}
                                        className="text-gray-400 mr-2"
                                   />
                                   <span className="text-sm text-gray-900">{user.phoneNumber ? formatPhoneNumber(user.phoneNumber) : '-'}</span>
                              </div>
                         </td>
                    )}
                    {selectedColumns.pendingProjects && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                   {user.pendingProjects} Pending
                              </span>
                         </td>
                    )}
                    {selectedColumns.ongoingProjects && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                   {user.ongoingProjects} Ongoing
                              </span>
                         </td>
                    )}
                    {selectedColumns.totalProjects && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                   {user.pendingProjects + user.ongoingProjects} Total
                              </span>
                         </td>
                    )}
                    {selectedColumns.actions && isAdmin && (
                         <td className="px-4 py-4 whitespace-nowrap text-center">
                              <ThreeDotMenu
                                   userId={user._id}
                                   user={user}
                                   onEdit={onEdit}
                                   onDelete={onDelete}
                                   onActivate={onActivate}
                                   onDeactivate={onDeactivate}
                              />
                         </td>
                    )}
               </tr>
          )
     }
)

TableRow.displayName = 'TableRow'

const Users = () => {
     const [users, setUsers] = useState([])
     const [loading, setLoading] = useState(true)
     // eslint-disable-next-line no-unused-vars
     const [error, setError] = useState(null)
     const { api, user: currentUser } = useAuth()
     const [showFilters, setShowFilters] = useState(false)
     const [showColumns, setShowColumns] = useState(false)
     const [currentPage, setCurrentPage] = useState(1)
     const [totalPages, setTotalPages] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(10)
     const [selectedColumns, setSelectedColumns] = useState({
          fullName: true,
          email: true,
          phoneNumber: true,
          pendingProjects: true,
          ongoingProjects: true,
          totalProjects: false,
          actions: true
     })
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')

     const [filters, setFilters] = useState({
          fullName: '',
          email: '',
          phoneNumber: '',
          projectCountMin: '',
          projectCountMax: '',
          hasProjects: ''
     })
     const [searchTerm, setSearchTerm] = useState('')
     // eslint-disable-next-line no-unused-vars
     const [filteredUsers, setFilteredUsers] = useState([])
     const [appliedFilters, setAppliedFilters] = useState({
          fullName: '',
          email: '',
          phoneNumber: '',
          projectCountMin: '',
          projectCountMax: '',
          hasProjects: ''
     })

     const [pagination, setPagination] = useState({
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          itemsPerPage: 10,
          totalItems: 0,
          totalPages: 0
     })

     // Edit and Delete states
     const [editModalOpen, setEditModalOpen] = useState(false)
     const [deleteModalOpen, setDeleteModalOpen] = useState(false)
     const [statusModalOpen, setStatusModalOpen] = useState(false)
     const [statusAction, setStatusAction] = useState(null) // 'activate' or 'deactivate'
     const [selectedUser, setSelectedUser] = useState(null)

     // Check if current user is admin
     const isAdmin = currentUser?.role === 'admin'

     const fetchUsers = async (page = currentPage, perPage = itemsPerPage, searchParams = {}) => {
          try {
               setLoading(true)
               setError(null)

               const { fullName, email, phoneNumber } = searchParams
               const queryParams = new URLSearchParams({
                    page: page.toString(),
                    limit: perPage.toString(),
                    ...(fullName && { fullName }),
                    ...(email && { email }),
                    ...(phoneNumber && { phoneNumber })
               })

               const response = await api.get(`/api/v1/admin/users?${queryParams}`, {
                    headers: {
                         'Content-Type': 'application/json'
                    }
               })

               if (response.data && response.data.success) {
                    const processedUsers = (response.data.data.users || []).map((user) => ({
                         _id: user._id,
                         fullName: user.fullName,
                         email: user.email,
                         phoneNumber: user?.phoneNumber?.internationalNumber,
                         pendingProjects: user.pendingProjects || 0,
                         ongoingProjects: user.ongoingProjects || 0,
                         isActive: user.isActive !== undefined ? user.isActive : true // Default to true if not provided for now, ideally API should return it
                    }))

                    setUsers(processedUsers)
                    setFilteredUsers(processedUsers)
                    setPagination(response.data.data.pagination || {})
                    setCurrentPage(response.data.data.pagination?.currentPage || 1)
                    setTotalPages(response.data.data.pagination?.totalPages || 1)
               } else {
                    throw new Error(response.data?.message || 'Failed to fetch users')
               }
          } catch (error) {
               setError(error.response?.data?.message || error.message || 'Failed to fetch users')
               toast.error(error.response?.data?.message || error.message || 'Failed to fetch users')
               // Set empty arrays on error
               setUsers([])
               setFilteredUsers([])
          } finally {
               setLoading(false)
          }
     }

     useEffect(() => {
          fetchUsers()
          // eslint-disable-next-line react-hooks/exhaustive-deps
     }, [])

     const formatPhoneNumber = (phone) => {
          if (!phone) return '-'
          return phone
     }

     const toggleColumn = (columnName) => {
          setSelectedColumns((prev) => ({
               ...prev,
               [columnName]: !prev[columnName]
          }))
     }

     const handleRowSelect = (email) => {
          setSelectedRows((prev) => (prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]))
     }

     const handleSelectAll = () => {
          if (selectAll) {
               setSelectedRows([])
          } else {
               setSelectedRows(users.map((user) => user.email))
          }
          setSelectAll(!selectAll)
     }

     const handleSort = (field) => {
          if (sortField === field) {
               setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
          } else {
               setSortField(field)
               setSortDirection('asc')
          }
     }

     const applyFilters = () => {
          setAppliedFilters({ ...filters })
          fetchUsers(1, itemsPerPage, filters)
          setShowFilters(false)
     }

     const clearFilters = () => {
          const clearedFilters = {
               fullName: '',
               email: '',
               phoneNumber: '',
               projectCountMin: '',
               projectCountMax: '',
               hasProjects: ''
          }
          setFilters(clearedFilters)
          setAppliedFilters(clearedFilters)
          fetchUsers(1, itemsPerPage, {})
     }

     const debouncedSearch = useCallback(
          debounce((term) => {
               fetchUsers(1, itemsPerPage, { fullName: term })
          }, 500),
          [itemsPerPage]
     )

     const handleSearchChange = (e) => {
          const value = e.target.value
          setSearchTerm(value)
          debouncedSearch(value)
     }

     const handlePageChange = (page) => {
          if (page < 1 || page > totalPages) return
          setCurrentPage(page)
          fetchUsers(page, itemsPerPage, appliedFilters)
     }

     const handleItemsPerPageChange = (value) => {
          setItemsPerPage(parseInt(value))
          setCurrentPage(1)
          fetchUsers(1, parseInt(value), appliedFilters)
     }

     // Edit user handler
     const handleEditUser = (user) => {
          setSelectedUser(user)
          setEditModalOpen(true)
     }

     // Delete user handler
     const handleDeleteUser = (user) => {
          setSelectedUser(user)
          setDeleteModalOpen(true)
     }

     // Activate user handler
     const handleActivateUser = (user) => {
          setSelectedUser(user)
          setStatusAction('activate')
          setStatusModalOpen(true)
     }

     // Deactivate user handler
     const handleDeactivateUser = (user) => {
          setSelectedUser(user)
          setStatusAction('deactivate')
          setStatusModalOpen(true)
     }

     // Save edited user
     const handleSaveUser = async (userId, formData) => {
          try {
               const response = await api.put(`/api/v1/admin/users/${userId}`, formData)

               if (response.data.success) {
                    toast.success(response.data.message || 'User updated successfully')
                    setEditModalOpen(false)
                    setSelectedUser(null)
                    // Refresh users list
                    fetchUsers(currentPage, itemsPerPage, appliedFilters)
               }
          } catch (err) {
               toast.error(err.response?.data?.message || 'Failed to update user')
          }
     }

     // Confirm delete user
     const handleConfirmDelete = async (userId) => {
          try {
               const response = await api.delete(`/api/v1/admin/users/${userId}`)

               if (response.data.success) {
                    toast.success(response.data.message || 'User deleted successfully')
                    setDeleteModalOpen(false)
                    setSelectedUser(null)
                    // Refresh users list
                    fetchUsers(currentPage, itemsPerPage, appliedFilters)
               }
          } catch (err) {
               toast.error(err.response?.data?.message || 'Failed to delete user')
          }
     }

     // Confirm status change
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
                    fetchUsers(currentPage, itemsPerPage, appliedFilters)
               }
          } catch (err) {
               toast.error(err.response?.data?.message || `Failed to ${statusAction} user`)
          }
     }

     const renderPaginationItems = () => {
          const items = []
          const maxVisiblePages = 5

          if (totalPages <= maxVisiblePages) {
               for (let i = 1; i <= totalPages; i++) {
                    items.push(
                         <PaginationItem key={i}>
                              <PaginationLink
                                   onClick={() => handlePageChange(i)}
                                   isActive={currentPage === i}>
                                   {i}
                              </PaginationLink>
                         </PaginationItem>
                    )
               }
          } else {
               items.push(
                    <PaginationItem key={1}>
                         <PaginationLink
                              onClick={() => handlePageChange(1)}
                              isActive={currentPage === 1}>
                              1
                         </PaginationLink>
                    </PaginationItem>
               )

               if (currentPage > 3) {
                    items.push(
                         <PaginationItem key="ellipsis-start">
                              <PaginationEllipsis />
                         </PaginationItem>
                    )
               }

               const start = Math.max(2, currentPage - 1)
               const end = Math.min(totalPages - 1, currentPage + 1)

               for (let i = start; i <= end; i++) {
                    items.push(
                         <PaginationItem key={i}>
                              <PaginationLink
                                   onClick={() => handlePageChange(i)}
                                   isActive={currentPage === i}>
                                   {i}
                              </PaginationLink>
                         </PaginationItem>
                    )
               }

               if (currentPage < totalPages - 2) {
                    items.push(
                         <PaginationItem key="ellipsis-end">
                              <PaginationEllipsis />
                         </PaginationItem>
                    )
               }

               items.push(
                    <PaginationItem key={totalPages}>
                         <PaginationLink
                              onClick={() => handlePageChange(totalPages)}
                              isActive={currentPage === totalPages}>
                              {totalPages}
                         </PaginationLink>
                    </PaginationItem>
               )
          }

          return items
     }

     return (
          <div className="container mx-auto px-4 py-8">
               <div className="bg-white shadow-md rounded-lg overflow-hidden">
                    {/* Header */}
                    <div className="p-6 border-b border-gray-200">
                         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div>
                                   <h2 className="text-2xl font-bold text-gray-900">Users Management</h2>
                                   <p className="text-sm text-gray-500 mt-1">Manage and view all users</p>
                              </div>
                              <div className="flex gap-2">
                                   <button
                                        onClick={() => setShowFilters(true)}
                                        className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                                        <Filter
                                             size={18}
                                             className="mr-2"
                                        />
                                        Filters
                                   </button>
                                   <button
                                        onClick={() => setShowColumns(true)}
                                        className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                                        <Columns
                                             size={18}
                                             className="mr-2"
                                        />
                                        Columns
                                   </button>
                              </div>
                         </div>

                         {/* Search Bar */}
                         <div className="mt-4 relative">
                              <Search
                                   className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                                   size={20}
                              />
                              <input
                                   type="text"
                                   placeholder="Search users by name..."
                                   value={searchTerm}
                                   onChange={handleSearchChange}
                                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                         </div>
                    </div>

                    {/* Active Filters Display */}
                    {Object.values(appliedFilters).some((value) => value !== '') && (
                         <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                              <div className="flex items-center justify-between">
                                   <div className="flex flex-wrap gap-2">
                                        <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                                        {appliedFilters.fullName && (
                                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                  Name: {appliedFilters.fullName}
                                             </span>
                                        )}
                                        {appliedFilters.email && (
                                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                  Email: {appliedFilters.email}
                                             </span>
                                        )}
                                        {appliedFilters.phoneNumber && (
                                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                  Phone: {appliedFilters.phoneNumber}
                                             </span>
                                        )}
                                   </div>
                                   <button
                                        onClick={clearFilters}
                                        className="text-sm text-orange-600 hover:text-orange-700 font-medium">
                                        Clear All
                                   </button>
                              </div>
                         </div>
                    )}

                    {/* Table */}
                    <div className="overflow-x-auto">
                         <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                   <tr>
                                        <th className="px-4 py-3 text-left">
                                             <input
                                                  type="checkbox"
                                                  checked={selectAll}
                                                  onChange={handleSelectAll}
                                                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                             />
                                        </th>
                                        {selectedColumns.fullName && (
                                             <th
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                                  onClick={() => handleSort('fullName')}>
                                                  <div className="flex items-center">
                                                       Full Name
                                                       {sortField === 'fullName' && (
                                                            <span className="ml-1">
                                                                 {sortDirection === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                            </span>
                                                       )}
                                                  </div>
                                             </th>
                                        )}
                                        {selectedColumns.email && (
                                             <th
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                                  onClick={() => handleSort('email')}>
                                                  <div className="flex items-center">
                                                       Email
                                                       {sortField === 'email' && (
                                                            <span className="ml-1">
                                                                 {sortDirection === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                            </span>
                                                       )}
                                                  </div>
                                             </th>
                                        )}
                                        {selectedColumns.phoneNumber && (
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Phone Number
                                             </th>
                                        )}
                                        {selectedColumns.pendingProjects && (
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Pending Projects
                                             </th>
                                        )}
                                        {selectedColumns.ongoingProjects && (
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Ongoing Projects
                                             </th>
                                        )}
                                        {selectedColumns.totalProjects && (
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Total Projects
                                             </th>
                                        )}
                                        {selectedColumns.actions && isAdmin && (
                                             <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                        )}
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {loading ? (
                                        <tr>
                                             <td
                                                  colSpan={Object.values(selectedColumns).filter(Boolean).length + 1}
                                                  className="px-4 py-8 text-center">
                                                  <div className="flex justify-center items-center">
                                                       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                                                       <span className="ml-2 text-gray-600">Loading users...</span>
                                                  </div>
                                             </td>
                                        </tr>
                                   ) : !Array.isArray(users) || users.length === 0 ? (
                                        <tr>
                                             <td
                                                  colSpan={Object.values(selectedColumns).filter(Boolean).length + 1}
                                                  className="px-4 py-8 text-center text-gray-500">
                                                  No users found
                                             </td>
                                        </tr>
                                   ) : (
                                        users.map((user) => (
                                             <TableRow
                                                  key={user._id}
                                                  user={user}
                                                  selectedColumns={selectedColumns}
                                                  selectedRows={selectedRows}
                                                  onRowSelect={handleRowSelect}
                                                  formatPhoneNumber={formatPhoneNumber}
                                                  isLoading={false}
                                                  onEdit={handleEditUser}
                                                  onDelete={handleDeleteUser}
                                                  onActivate={handleActivateUser}
                                                  onDeactivate={handleDeactivateUser}
                                                  isAdmin={isAdmin}
                                             />
                                        ))
                                   )}
                              </tbody>
                         </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                         <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-700">Items per page:</span>
                              <Select
                                   value={itemsPerPage.toString()}
                                   onValueChange={handleItemsPerPageChange}>
                                   <SelectTrigger className="w-20">
                                        <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="25">25</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                        <SelectItem value="100">100</SelectItem>
                                   </SelectContent>
                              </Select>
                              <span className="text-sm text-gray-700">
                                   Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, pagination.totalItems)} of{' '}
                                   {pagination.totalItems} results
                              </span>
                         </div>

                         <Pagination>
                              <PaginationContent>
                                   <PaginationItem>
                                        <PaginationPrevious
                                             onClick={() => handlePageChange(currentPage - 1)}
                                             className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                        />
                                   </PaginationItem>
                                   {renderPaginationItems()}
                                   <PaginationItem>
                                        <PaginationNext
                                             onClick={() => handlePageChange(currentPage + 1)}
                                             className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                        />
                                   </PaginationItem>
                              </PaginationContent>
                         </Pagination>
                    </div>
               </div>

               {/* Filters Panel - Slide in from right */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[400px] lg:w-[350px] xl:w-[400px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                         showFilters ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Filter
                                        size={20}
                                        className="mr-2"
                                   />
                                   Filter Options
                              </h3>
                              <button
                                   onClick={() => setShowFilters(false)}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>
                         <div className="p-4 flex-1 overflow-y-auto">
                              <div className="space-y-4">
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                        <input
                                             type="text"
                                             value={filters.fullName}
                                             onChange={(e) => setFilters({ ...filters, fullName: e.target.value })}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                             placeholder="Filter by name..."
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                        <input
                                             type="email"
                                             value={filters.email}
                                             onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                             placeholder="Filter by email..."
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                                        <input
                                             type="text"
                                             value={filters.phoneNumber}
                                             onChange={(e) => setFilters({ ...filters, phoneNumber: e.target.value })}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                             placeholder="Filter by phone..."
                                        />
                                   </div>
                              </div>
                         </div>
                         <div className="border-t p-4 flex justify-between bg-gray-50">
                              <button
                                   onClick={clearFilters}
                                   className="text-sm px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                                   Clear All
                              </button>
                              <button
                                   className="flex items-center text-sm px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
                                   onClick={() => {
                                        applyFilters()
                                        setShowFilters(false)
                                   }}>
                                   <Check className="h-4 w-4 mr-2" />
                                   Apply filters
                              </button>
                         </div>
                    </div>
               </div>

               {/* Columns Panel - Slide in from right */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[400px] lg:w-[350px] xl:w-[400px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                         showColumns ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Columns
                                        size={20}
                                        className="mr-2"
                                   />
                                   Customize Columns
                              </h3>
                              <button
                                   onClick={() => setShowColumns(false)}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>
                         <div className="p-4 flex-1 overflow-y-auto">
                              <div className="space-y-2">
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-fullname"
                                             checked={selectedColumns.fullName}
                                             onChange={() => toggleColumn('fullName')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-fullname"
                                             className="flex items-center justify-between w-full">
                                             <span>Full Name</span>
                                             {selectedColumns.fullName && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-email"
                                             checked={selectedColumns.email}
                                             onChange={() => toggleColumn('email')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-email"
                                             className="flex items-center justify-between w-full">
                                             <span>Email</span>
                                             {selectedColumns.email && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-phone"
                                             checked={selectedColumns.phoneNumber}
                                             onChange={() => toggleColumn('phoneNumber')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-phone"
                                             className="flex items-center justify-between w-full">
                                             <span>Phone Number</span>
                                             {selectedColumns.phoneNumber && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-pending"
                                             checked={selectedColumns.pendingProjects}
                                             onChange={() => toggleColumn('pendingProjects')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-pending"
                                             className="flex items-center justify-between w-full">
                                             <span>Pending Projects</span>
                                             {selectedColumns.pendingProjects && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-ongoing"
                                             checked={selectedColumns.ongoingProjects}
                                             onChange={() => toggleColumn('ongoingProjects')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-ongoing"
                                             className="flex items-center justify-between w-full">
                                             <span>Ongoing Projects</span>
                                             {selectedColumns.ongoingProjects && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-total"
                                             checked={selectedColumns.totalProjects}
                                             onChange={() => toggleColumn('totalProjects')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-total"
                                             className="flex items-center justify-between w-full">
                                             <span>Total Projects</span>
                                             {selectedColumns.totalProjects && <span className="text-blue-600 ml-2">🔒</span>}
                                        </label>
                                   </div>
                                   {isAdmin && (
                                        <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                             <input
                                                  type="checkbox"
                                                  id="col-actions"
                                                  checked={selectedColumns.actions}
                                                  onChange={() => toggleColumn('actions')}
                                                  className="mr-3 h-4 w-4 rounded text-blue-600"
                                             />
                                             <label
                                                  htmlFor="col-actions"
                                                  className="flex items-center justify-between w-full">
                                                  <span>Actions</span>
                                                  {selectedColumns.actions && <span className="text-blue-600 ml-2">🔒</span>}
                                             </label>
                                        </div>
                                   )}
                              </div>
                         </div>
                         <div className="border-t p-4 flex justify-end bg-gray-50">
                              <button
                                   className="flex items-center text-sm px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
                                   onClick={() => setShowColumns(false)}>
                                   <Check className="h-4 w-4 mr-2" />
                                   Done
                              </button>
                         </div>
                    </div>
               </div>

               {/* Overlay when panels are open */}
               {(showFilters || showColumns || editModalOpen) && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 z-40"
                         onClick={() => {
                              setShowFilters(false)
                              setShowColumns(false)
                              setEditModalOpen(false)
                              setSelectedUser(null)
                         }}></div>
               )}

               {/* Edit User Modal */}
               <EditUserModal
                    isOpen={editModalOpen}
                    onClose={() => {
                         setEditModalOpen(false)
                         setSelectedUser(null)
                    }}
                    user={selectedUser}
                    onSave={handleSaveUser}
               />

               {/* Delete Confirmation Modal */}
               <DeleteConfirmModal
                    isOpen={deleteModalOpen}
                    onClose={() => {
                         setDeleteModalOpen(false)
                         setSelectedUser(null)
                    }}
                    user={selectedUser}
                    onConfirm={handleConfirmDelete}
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

export default Users
