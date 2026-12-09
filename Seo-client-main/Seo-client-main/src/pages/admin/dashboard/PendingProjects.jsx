'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { ChevronDown, ChevronUp, Link, Filter, Columns, X, Check, Search, CreditCard, Calendar, FileText, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-hot-toast'

// Memoized TableRow component to prevent unnecessary re-renders
// eslint-disable-next-line react/display-name
const TableRow = memo(
     ({ project, selectedColumns, selectedRows, onRowSelect, onUpdatePayment, getStatusColor, formatStatus, extractDomain, isLoading }) => {
          return (
               <tr className={`hover:bg-gray-50 transition-colors duration-200 ${isLoading ? 'bg-yellow-50' : ''}`}>
                    <td className="px-4 py-4 whitespace-nowrap">
                         <input
                              type="checkbox"
                              checked={selectedRows.includes(project._id)}
                              onChange={() => onRowSelect(project._id)}
                              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                         />
                    </td>
                    {selectedColumns.websiteUrl && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center justify-center">
                                   <a
                                        href={project.websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-500 hover:text-blue-700"
                                        title={project.websiteUrl}>
                                        <Link size={18} />
                                   </a>
                              </div>
                         </td>
                    )}
                    {selectedColumns.domain && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{extractDomain(project.websiteUrl)}</div>
                         </td>
                    )}
                    {selectedColumns.name && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">{project.name}</div>
                         </td>
                    )}
                    {selectedColumns.status && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                   className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(project.status)}`}>
                                   {formatStatus(project.status)}
                              </span>
                         </td>
                    )}
                    {selectedColumns.paymentMethod && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{project.paymentMethod || '-'}</div>
                         </td>
                    )}
                    {selectedColumns.billingCycle && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              {project.billingCycle ? project.billingCycle.charAt(0) + project.billingCycle.slice(1).toLowerCase() : '-'}
                         </td>
                    )}
                    {/* {selectedColumns.totalPrice && <td className="px-4 py-4 whitespace-nowrap font-medium">${project.totalPrice}</td>} */}
                    {selectedColumns.userId && (
                         <td className="px-4 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{project.userId || '-'}</div>
                         </td>
                    )}
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                         <button
                              className="text-blue-600 hover:text-blue-900 flex items-center"
                              onClick={() => onUpdatePayment(project)}>
                              <CreditCard
                                   size={16}
                                   className="mr-1"
                              />
                              Update Payment
                         </button>
                    </td>
               </tr>
          )
     }
)

const PendingProjects = () => {
     const [projects, setProjects] = useState([])
     const [loading, setLoading] = useState(true)
     // eslint-disable-next-line no-unused-vars
     const [error, setError] = useState(null)
     const [showFilters, setShowFilters] = useState(false)
     const [showColumns, setShowColumns] = useState(false)
     const [currentPage, setCurrentPage] = useState(1)
     const [totalPages, setTotalPages] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(10)
     const [selectedColumns, setSelectedColumns] = useState({
          websiteUrl: true,
          domain: true,
          name: true,
          status: true,
          paymentMethod: true,
          billingCycle: true,
          totalPrice: true,
          userId: false
     })
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')

     const [filters, setFilters] = useState({
          name: '',
          websiteUrl: '',
          paymentMethod: '',
          billingCycle: '',
          totalPrice: ''
     })
     const [searchTerm, setSearchTerm] = useState('')

     // Track active filters for display purposes
     const [activeFilters, setActiveFilters] = useState({
          name: '',
          websiteUrl: '',
          paymentMethod: '',
          billingCycle: '',
          totalPrice: ''
     })

     // Project action states
     const [showUpdatePaymentPanel, setShowUpdatePaymentPanel] = useState(false)
     const [selectedProject, setSelectedProject] = useState(null)
     const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')

     // Bank transfer payment verification states
     const [verifyBankPayment, setVerifyBankPayment] = useState(false)
     const [manualPaymentNote, setManualPaymentNote] = useState('')
     const [billingCycleAnchor, setBillingCycleAnchor] = useState('')

     // Row-level loading states instead of global loading
     const [rowLoadingStates, setRowLoadingStates] = useState({})

     const { api, user } = useAuth()

     // Determine user role
     const [userRole, setUserRole] = useState('') // "admin", "manager", "team-lead", "executive"

     useEffect(() => {
          // Set user role based on auth context
          if (user && user.role) {
               setUserRole(user.role)
               // Hide billing and price columns for non-admin roles if needed
               if (user.role === 'executive' || user.role === 'team-lead') {
                    setSelectedColumns((prev) => ({
                         ...prev,
                         billingCycle: false,
                         totalPrice: false,
                         userId: false
                    }))
               }
          }
     }, [user])

     // Updated fetchPendingProjects to handle server-side filtering
     const fetchPendingProjects = async (page = currentPage, perPage = itemsPerPage, filterParams = {}, searchParam = '') => {
          try {
               setLoading(true)
               setError(null)

               // Build query parameters
               const params = new URLSearchParams({
                    page: page.toString(),
                    limit: perPage.toString()
               })

               // Add search parameter if provided
               if (searchParam.trim()) {
                    params.append('search', searchParam.trim())
               } else {
                    // Add individual filter parameters only if no search term
                    Object.entries(filterParams).forEach(([key, value]) => {
                         if (value && value.toString().trim()) {
                              params.append(key, value.toString().trim())
                         }
                    })
               }

               // Use the auth context's API instance for making the request
               const response = await api.get(`api/v1/admin/projects/pending?${params.toString()}`)

               if (response.data && response.data.success) {
                    setProjects(response.data.data.projects || [])
                    setCurrentPage(response.data.data.pagination?.currentPage || 1)
                    setTotalPages(response.data.data.pagination?.totalPages || 1)

                    // Update active filters from server response
                    if (response.data.data.filters) {
                         setActiveFilters({
                              name: response.data.data.filters.name || '',
                              websiteUrl: response.data.data.filters.websiteUrl || '',
                              paymentMethod: response.data.data.filters.paymentMethod || '',
                              billingCycle: response.data.data.filters.billingCycle || '',
                              totalPrice: response.data.data.filters.totalPrice || ''
                         })
                    }
               } else {
                    throw new Error(response.data?.message || 'Failed to fetch pending projects')
               }
          } catch (error) {
               setError(error.response?.data?.message || error.message || 'Failed to fetch pending projects')
               toast.error(error.response?.data?.message || error.message || 'Failed to fetch pending projects')
               // Set empty projects array in case of error
               setProjects([])
          } finally {
               setLoading(false)
          }
     }

     // Handle page change
     const handlePageChange = (page) => {
          if (page < 1 || page > totalPages || page === currentPage) return
          setCurrentPage(page)

          // Use current search term or filters when changing pages
          if (searchTerm.trim()) {
               fetchPendingProjects(page, itemsPerPage, {}, searchTerm)
          } else {
               fetchPendingProjects(page, itemsPerPage, activeFilters, '')
          }
     }

     // Handle items per page change
     const handleItemsPerPageChange = (value) => {
          const newItemsPerPage = Number(value)
          setItemsPerPage(newItemsPerPage)
          setCurrentPage(1) // Reset to first page when changing items per page

          // Use current search term or filters when changing items per page
          if (searchTerm.trim()) {
               fetchPendingProjects(1, newItemsPerPage, {}, searchTerm)
          } else {
               fetchPendingProjects(1, newItemsPerPage, activeFilters, '')
          }
     }

     // Update payment method function with row-level loading
     const updatePaymentMethod = async (projectId) => {
          if (!projectId || !selectedPaymentMethod) return

          try {
               // Set loading state for specific row
               setRowLoadingStates((prev) => ({ ...prev, [projectId]: true }))

               // Prepare request body
               const requestBody = {
                    paymentMethod: selectedPaymentMethod
               }

               // Add bank transfer verification details if applicable
               if (selectedPaymentMethod === 'BANK_TRANSFER' && verifyBankPayment) {
                    requestBody.verifyPayment = true
                    requestBody.manualPaymentNote = manualPaymentNote || 'Initial bank transfer payment verified during payment method update'

                    if (billingCycleAnchor) {
                         requestBody.billingCycleAnchor = billingCycleAnchor
                    }
               }

               const response = await api.put(`api/v1/admin/projects/${projectId}/payment-method`, requestBody)

               if (response.data && response.data.success) {
                    // Show success message
                    if (verifyBankPayment && selectedPaymentMethod === 'BANK_TRANSFER') {
                         toast.success('Payment method updated and bank transfer payment verified successfully!')
                    } else {
                         toast.success('Payment method updated successfully!')
                    }

                    // Close the panel first
                    setShowUpdatePaymentPanel(false)
                    setSelectedProject(null)
                    setSelectedPaymentMethod('')
                    setVerifyBankPayment(false)
                    setManualPaymentNote('')
                    setBillingCycleAnchor('')

                    // Refresh the projects list to show updated data
                    if (searchTerm.trim()) {
                         await fetchPendingProjects(currentPage, itemsPerPage, {}, searchTerm)
                    } else {
                         await fetchPendingProjects(currentPage, itemsPerPage, activeFilters, '')
                    }
               } else {
                    throw new Error(response.data?.message || 'Failed to update payment method')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || 'Failed to update payment method')
          } finally {
               // Clear loading state for specific row
               setRowLoadingStates((prev) => {
                    const newState = { ...prev }
                    delete newState[projectId]
                    return newState
               })
          }
     }

     // Open update payment panel
     const openUpdatePaymentPanel = (project) => {
          // Close other panels first
          setShowFilters(false)
          setShowColumns(false)

          setSelectedProject(project)
          setSelectedPaymentMethod(project.paymentMethod || 'CARD')
          setVerifyBankPayment(false)
          setManualPaymentNote('')
          setBillingCycleAnchor('')
          setShowUpdatePaymentPanel(true)
     }

     // Reset bank payment verification when payment method changes
     useEffect(() => {
          if (selectedPaymentMethod !== 'BANK_TRANSFER') {
               setVerifyBankPayment(false)
               setManualPaymentNote('')
               setBillingCycleAnchor('')
          }
     }, [selectedPaymentMethod])

     // Auto-set billing cycle anchor to today if not set
     useEffect(() => {
          if (verifyBankPayment && !billingCycleAnchor) {
               const today = new Date()
               setBillingCycleAnchor(today.toISOString().split('T')[0])
          }
     }, [verifyBankPayment, billingCycleAnchor])

     // Close other panels when opening a new one
     const openFilters = useCallback(() => {
          setShowColumns(false)
          setShowUpdatePaymentPanel(false)
          setShowFilters(true)
     }, [])

     const openColumns = useCallback(() => {
          setShowFilters(false)
          setShowUpdatePaymentPanel(false)
          setShowColumns(true)
     }, [])

     // Updated apply filters function - now calls API
     const applyFilters = useCallback(() => {
          setCurrentPage(1)
          setSearchTerm('') // Clear search when applying filters
          fetchPendingProjects(1, itemsPerPage, filters, '')
          setShowFilters(false)
     }, [filters, itemsPerPage])

     // Updated search function - now calls API
     const handleSearch = useCallback(
          (term) => {
               setSearchTerm(term)
               setCurrentPage(1)

               // Clear filters when searching
               if (term.trim()) {
                    setActiveFilters({
                         name: '',
                         websiteUrl: '',
                         paymentMethod: '',
                         billingCycle: '',
                         totalPrice: ''
                    })
                    fetchPendingProjects(1, itemsPerPage, {}, term)
               } else {
                    // If search is cleared, reload with current filters
                    fetchPendingProjects(1, itemsPerPage, activeFilters, '')
               }
          },
          [itemsPerPage, activeFilters]
     )

     // Debounced search to avoid too many API calls
     const [searchTimeout, setSearchTimeout] = useState(null)
     const debouncedSearch = useCallback(
          (term) => {
               if (searchTimeout) {
                    clearTimeout(searchTimeout)
               }

               const timeout = setTimeout(() => {
                    handleSearch(term)
               }, 500) // 500ms delay

               setSearchTimeout(timeout)
          },
          [handleSearch, searchTimeout]
     )

     useEffect(() => {
          fetchPendingProjects()
          return () => {
               if (searchTimeout) {
                    clearTimeout(searchTimeout)
               }
          }
     }, [])

     useEffect(() => {
          if (selectAll) {
               setSelectedRows(projects.map((project) => project._id))
          } else {
               if (selectedRows.length === projects.length) {
                    setSelectedRows([])
               }
          }
     }, [selectAll, projects])

     const formatDate = useCallback((dateString) => {
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }, [])

     const getStatusColor = useCallback((status) => {
          switch (status) {
               case 'PENDING':
                    return 'bg-yellow-100 text-yellow-800'
               case 'APPROVED':
                    return 'bg-green-100 text-green-800'
               case 'REJECTED':
                    return 'bg-red-100 text-red-800'
               case 'ONGOING':
                    return 'bg-blue-100 text-blue-800'
               case 'TRIALING':
                    return 'bg-purple-100 text-purple-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }, [])

     const toggleColumn = useCallback(
          (column) => {
               setSelectedColumns({
                    ...selectedColumns,
                    [column]: !selectedColumns[column]
               })
          },
          [selectedColumns]
     )

     const formatStatus = useCallback((status) => {
          return status
               .replace('_', ' ')
               .toLowerCase()
               .replace(/\b\w/g, (l) => l.toUpperCase())
     }, [])

     const handleSort = useCallback(
          (field) => {
               if (sortField === field) {
                    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
               } else {
                    setSortField(field)
                    setSortDirection('asc')
               }
          },
          [sortField, sortDirection]
     )

     // Function to extract domain from URL
     const extractDomain = useCallback((url) => {
          try {
               if (!url) return '-'
               const domain = url.replace(/^https?:\/\//, '').split('/')[0]
               return domain
          } catch {
               return '-'
          }
     }, [])

     // Since filtering is now done server-side, we can use projects directly
     const sortedProjects = [...projects].sort((a, b) => {
          if (!sortField) return 0

          let fieldA = a[sortField]
          let fieldB = b[sortField]

          // Handle different data types
          if (typeof fieldA === 'string') {
               fieldA = fieldA.toLowerCase()
               fieldB = fieldB.toLowerCase()
          }

          if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1
          if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1
          return 0
     })

     const handleRowSelect = useCallback(
          (projectId) => {
               if (selectedRows.includes(projectId)) {
                    setSelectedRows(selectedRows.filter((id) => id !== projectId))
                    if (selectAll) setSelectAll(false)
               } else {
                    setSelectedRows([...selectedRows, projectId])
                    if (selectedRows.length + 1 === projects.length) setSelectAll(true)
               }
          },
          [selectedRows, selectAll, projects.length]
     )

     const handleSelectAll = useCallback(() => {
          setSelectAll(!selectAll)
     }, [selectAll])

     const renderSortIcon = useCallback(
          (field) => {
               if (sortField !== field) return null
               return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
          },
          [sortField, sortDirection]
     )

     // Validation logic for update button
     const isUpdateButtonDisabled = () => {
          // If no payment method selected
          if (!selectedPaymentMethod) return true

          // If payment method hasn't changed and no verification requested
          if (selectedPaymentMethod === selectedProject?.paymentMethod && !verifyBankPayment) return true

          // If currently loading
          if (selectedProject && rowLoadingStates[selectedProject._id]) return true

          // If bank transfer is selected
          if (selectedPaymentMethod === 'BANK_TRANSFER') {
               // If verification is not checked, disable button
               if (!verifyBankPayment) return true

               // If verification is checked but required fields are empty
               if (verifyBankPayment) {
                    // Payment note is required
                    if (!manualPaymentNote.trim()) return true
                    // Billing cycle anchor is required
                    if (!billingCycleAnchor.trim()) return true
               }
          }

          return false
     }

     // Get button text based on state
     const getUpdateButtonText = () => {
          if (selectedProject && rowLoadingStates[selectedProject._id]) {
               return verifyBankPayment ? 'Updating & Verifying...' : 'Updating...'
          }

          if (selectedPaymentMethod === 'BANK_TRANSFER' && verifyBankPayment) {
               return 'Update & Verify Payment'
          }

          return 'Update Payment Method'
     }

     // Clear all filters function
     const clearAllFilters = useCallback(() => {
          setFilters({
               name: '',
               websiteUrl: '',
               paymentMethod: '',
               billingCycle: '',
               totalPrice: ''
          })
          setSearchTerm('')
          setCurrentPage(1)
          fetchPendingProjects(1, itemsPerPage, {}, '')
     }, [itemsPerPage])

     return (
          <div className="min-h-screen rounded-xl bg-gray-50">
               <div className="container mx-auto px-4 py-6 max-w-full">
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                         {/* Header and Controls */}
                         <div className="border-b">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                                   <div className="flex items-center">
                                        <h2 className="text-2xl font-semibold mr-2">Pending Projects</h2>
                                        <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{projects.length} found</div>
                                   </div>
                                   <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                        <div className="relative w-full lg:w-auto min-w-[250px]">
                                             <div className="flex items-center border rounded-md">
                                                  <div className="p-2 border-r">
                                                       <Search className="h-4 w-4 text-gray-400" />
                                                  </div>
                                                  <input
                                                       type="text"
                                                       placeholder="Search"
                                                       className="py-2 px-2 outline-none text-sm w-full"
                                                       value={searchTerm}
                                                       onChange={(e) => {
                                                            setSearchTerm(e.target.value)
                                                            debouncedSearch(e.target.value)
                                                       }}
                                                  />
                                             </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <button
                                                  onClick={openFilters}
                                                  className="flex items-center px-3 py-2 rounded-md hover:bg-gray-200 border relative whitespace-nowrap">
                                                  <Filter
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Filters
                                                  {Object.values(activeFilters).some((value) => value !== '') && (
                                                       <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                                            {Object.values(activeFilters).filter((value) => value !== '').length}
                                                       </span>
                                                  )}
                                             </button>
                                             <button
                                                  onClick={openColumns}
                                                  className="flex items-center px-3 py-2 rounded-md hover:bg-gray-200 border whitespace-nowrap">
                                                  <Columns
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Columns
                                             </button>
                                        </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500 whitespace-nowrap">Rows per page:</span>
                                        <select
                                             value={itemsPerPage}
                                             onChange={(e) => handleItemsPerPageChange(e.target.value)}
                                             className="border rounded px-2 py-1 text-sm">
                                             <option value="10">10 rows</option>
                                             <option value="20">20 rows</option>
                                             <option value="30">30 rows</option>
                                        </select>
                                   </div>
                              </div>
                         </div>

                         {/* Table with responsive wrapper */}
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
                                             {selectedColumns.websiteUrl && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('websiteUrl')}>
                                                       <div className="flex items-center">
                                                            URL
                                                            {renderSortIcon('websiteUrl')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.domain && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('websiteUrl')}>
                                                       <div className="flex items-center">
                                                            Domain Name
                                                            {renderSortIcon('websiteUrl')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.name && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('name')}>
                                                       <div className="flex items-center">
                                                            Project Name
                                                            {renderSortIcon('name')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.status && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('status')}>
                                                       <div className="flex items-center">
                                                            Status
                                                            {renderSortIcon('status')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.paymentMethod && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('paymentMethod')}>
                                                       <div className="flex items-center">
                                                            Payment Method
                                                            {renderSortIcon('paymentMethod')}
                                                       </div>
                                                  </th>
                                             )}
                                             {selectedColumns.billingCycle && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('billingCycle')}>
                                                       <div className="flex items-center">
                                                            Billing Cycle
                                                            {renderSortIcon('billingCycle')}
                                                       </div>
                                                  </th>
                                             )}
                                             {/* {selectedColumns.totalPrice && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('totalPrice')}>
                                                       <div className="flex items-center">
                                                            Total Price
                                                            {renderSortIcon('totalPrice')}
                                                       </div>
                                                  </th>
                                             )} */}
                                             {selectedColumns.userId && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                                       onClick={() => handleSort('userId')}>
                                                       <div className="flex items-center">
                                                            User ID
                                                            {renderSortIcon('userId')}
                                                       </div>
                                                  </th>
                                             )}
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {loading ? (
                                             <tr>
                                                  <td
                                                       colSpan="12"
                                                       className="px-4 py-4 text-center">
                                                       <div className="flex justify-center">
                                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : sortedProjects.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="12"
                                                       className="px-4 py-4 text-center">
                                                       No pending projects found
                                                  </td>
                                             </tr>
                                        ) : (
                                             sortedProjects.map((project) => (
                                                  <TableRow
                                                       key={project._id}
                                                       project={project}
                                                       selectedColumns={selectedColumns}
                                                       selectedRows={selectedRows}
                                                       onRowSelect={handleRowSelect}
                                                       onUpdatePayment={openUpdatePaymentPanel}
                                                       userRole={userRole}
                                                       formatDate={formatDate}
                                                       getStatusColor={getStatusColor}
                                                       formatStatus={formatStatus}
                                                       extractDomain={extractDomain}
                                                       isLoading={rowLoadingStates[project._id] || false}
                                                  />
                                             ))
                                        )}
                                   </tbody>
                              </table>
                         </div>

                         {/* Pagination */}
                         <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                   <span>
                                        Page {currentPage} of {totalPages}
                                   </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                   <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="px-3 py-1 text-sm border rounded disabled:opacity-50">
                                        Previous
                                   </button>
                                   <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="px-3 py-1 text-sm border rounded disabled:opacity-50">
                                        Next
                                   </button>
                              </div>
                         </div>
                    </div>
               </div>

               {/* Filter Panel - Slide in from right */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[600px] lg:w-[500px] xl:w-[600px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                         showFilters ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Filter
                                        size={20}
                                        className="mr-2"
                                   />
                                   Filter Pending Projects
                              </h3>
                              <button
                                   onClick={() => setShowFilters(false)}
                                   className="text-white hover:text-gray-200">
                                   <X size={24} />
                              </button>
                         </div>
                         <div className="p-6 flex-1 overflow-y-auto">
                              <div className="grid grid-cols-1 gap-6">
                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Project Name</h4>
                                        <input
                                             type="text"
                                             placeholder="Enter project name"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                                             value={filters.name}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Website URL</h4>
                                        <input
                                             type="text"
                                             placeholder="Enter website URL"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, websiteUrl: e.target.value }))}
                                             value={filters.websiteUrl}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Payment Method</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                                                  value={filters.paymentMethod}>
                                                  <option value="">All Payment Methods</option>
                                                  <option value="CARD">Card</option>
                                                  <option value="BANK_TRANSFER">Bank Transfer</option>
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Billing Cycle</h4>
                                        <div className="relative">
                                             <select
                                                  className="w-full border rounded-md p-2 pr-8 appearance-none bg-white"
                                                  onChange={(e) => setFilters((prev) => ({ ...prev, billingCycle: e.target.value }))}
                                                  value={filters.billingCycle}>
                                                  <option value="">All Billing Cycles</option>
                                                  <option value="MONTHLY">Monthly</option>
                                                  <option value="QUARTERLY">Quarterly</option>
                                                  <option value="HALF_YEARLY">Half Yearly</option>
                                                  <option value="YEARLY">Yearly</option>
                                             </select>
                                             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500" />
                                        </div>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Total Price</h4>
                                        <input
                                             type="number"
                                             placeholder="Enter total price"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, totalPrice: e.target.value }))}
                                             value={filters.totalPrice}
                                             min="0"
                                             step="0.01"
                                        />
                                   </div>
                              </div>
                         </div>
                         <div className="border-t p-4 flex justify-between bg-gray-50">
                              <button
                                   className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                   onClick={clearAllFilters}>
                                   <X className="h-4 w-4 mr-2" />
                                   Clear all
                              </button>
                              <button
                                   className="flex items-center text-sm px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
                                   onClick={applyFilters}>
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
                                             id="col-websiteurl"
                                             checked={selectedColumns.websiteUrl}
                                             onChange={() => toggleColumn('websiteUrl')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-websiteurl"
                                             className="flex items-center justify-between w-full">
                                             <span>Website URL</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-domain"
                                             checked={selectedColumns.domain}
                                             onChange={() => toggleColumn('domain')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-domain"
                                             className="flex items-center justify-between w-full">
                                             <span>Domain Name</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-name"
                                             checked={selectedColumns.name}
                                             onChange={() => toggleColumn('name')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-name"
                                             className="flex items-center justify-between w-full">
                                             <span>Project Name</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-payment"
                                             checked={selectedColumns.paymentMethod}
                                             onChange={() => toggleColumn('paymentMethod')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-payment"
                                             className="flex items-center justify-between w-full">
                                             <span>Payment Method</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-billing"
                                             checked={selectedColumns.billingCycle}
                                             onChange={() => toggleColumn('billingCycle')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-billing"
                                             className="flex items-center justify-between w-full">
                                             <span>Billing Cycle</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-price"
                                             checked={selectedColumns.totalPrice}
                                             onChange={() => toggleColumn('totalPrice')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-price"
                                             className="flex items-center justify-between w-full">
                                             <span>Total Price</span>
                                        </label>
                                   </div>

                                   <div className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                        <input
                                             type="checkbox"
                                             id="col-userid"
                                             checked={selectedColumns.userId}
                                             onChange={() => toggleColumn('userId')}
                                             className="mr-3 h-4 w-4 rounded text-blue-600"
                                        />
                                        <label
                                             htmlFor="col-userid"
                                             className="flex items-center justify-between w-full">
                                             <span>User ID</span>
                                        </label>
                                   </div>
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

               {/* Enhanced Update Payment Method Panel */}
               {selectedProject && (
                    <div
                         className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[600px] lg:w-[550px] xl:w-[600px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
                              showUpdatePaymentPanel ? 'translate-x-0' : 'translate-x-full'
                         }`}>
                         <div className="flex flex-col h-full">
                              <div className="p-4 border-b flex items-center justify-between bg-blue-600 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <CreditCard
                                             size={20}
                                             className="mr-2"
                                        />
                                        Update Payment Method
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowUpdatePaymentPanel(false)
                                             setSelectedProject(null)
                                             setSelectedPaymentMethod('')
                                             setVerifyBankPayment(false)
                                             setManualPaymentNote('')
                                             setBillingCycleAnchor('')
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   {/* Project Details */}
                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-2">Project Details</h4>
                                        <div className="bg-gray-50 rounded-lg p-4">
                                             <p className="font-semibold text-gray-900">{selectedProject?.name || 'SEO Project'}</p>
                                             <p className="text-sm text-gray-600 mt-1">{selectedProject?.websiteUrl}</p>
                                             <p className="text-sm text-gray-600 mt-1">Price: ${selectedProject?.totalPrice}</p>
                                             <p className="text-sm text-gray-600 mt-1">Billing: {selectedProject?.billingCycle}</p>
                                             <p className="text-sm text-gray-600 mt-1">Current Payment: {selectedProject?.paymentMethod}</p>
                                             {selectedProject && (
                                                  <span
                                                       className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-2 ${getStatusColor(selectedProject.status)}`}>
                                                       {formatStatus(selectedProject.status)}
                                                  </span>
                                             )}
                                        </div>
                                   </div>

                                   {/* Payment Method Selection */}
                                   <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-4">Select Payment Method</h4>
                                        <div className="space-y-3">
                                             <div
                                                  className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                                                       selectedPaymentMethod === 'CARD'
                                                            ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100'
                                                            : 'hover:bg-gray-50 hover:border-gray-300'
                                                  }`}
                                                  onClick={() => setSelectedPaymentMethod('CARD')}>
                                                  <div className="flex items-center justify-between">
                                                       <div className="flex items-center flex-1">
                                                            <input
                                                                 type="radio"
                                                                 name="payment-method"
                                                                 checked={selectedPaymentMethod === 'CARD'}
                                                                 onChange={() => setSelectedPaymentMethod('CARD')}
                                                                 className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 mr-3"
                                                            />
                                                            <div className="flex-1">
                                                                 <div className="font-medium text-gray-900 flex items-center">
                                                                      <CreditCard className="h-5 w-5 mr-2 text-blue-600" />
                                                                      Credit/Debit Card
                                                                 </div>
                                                                 <div className="text-sm text-gray-600">Pay using credit or debit card (Stripe)</div>
                                                            </div>
                                                       </div>
                                                       {selectedPaymentMethod === 'CARD' && <Check className="h-5 w-5 text-blue-600" />}
                                                  </div>
                                             </div>

                                             <div
                                                  className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                                                       selectedPaymentMethod === 'BANK_TRANSFER'
                                                            ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100'
                                                            : 'hover:bg-gray-50 hover:border-gray-300'
                                                  }`}
                                                  onClick={() => setSelectedPaymentMethod('BANK_TRANSFER')}>
                                                  <div className="flex items-center justify-between">
                                                       <div className="flex items-center flex-1">
                                                            <input
                                                                 type="radio"
                                                                 name="payment-method"
                                                                 checked={selectedPaymentMethod === 'BANK_TRANSFER'}
                                                                 onChange={() => setSelectedPaymentMethod('BANK_TRANSFER')}
                                                                 className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 mr-3"
                                                            />
                                                            <div className="flex-1">
                                                                 <div className="font-medium text-gray-900 flex items-center">
                                                                      <svg
                                                                           className="h-5 w-5 mr-2 text-green-600"
                                                                           fill="none"
                                                                           stroke="currentColor"
                                                                           viewBox="0 0 24 24">
                                                                           <path
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                strokeWidth={2}
                                                                                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                                                                           />
                                                                      </svg>
                                                                      Bank Transfer
                                                                 </div>
                                                                 <div className="text-sm text-gray-600">Pay via direct bank transfer</div>
                                                            </div>
                                                       </div>
                                                       {selectedPaymentMethod === 'BANK_TRANSFER' && <Check className="h-5 w-5 text-blue-600" />}
                                                  </div>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Bank Transfer Payment Verification */}
                                   {selectedPaymentMethod === 'BANK_TRANSFER' && (
                                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                             <div className="flex items-start">
                                                  <AlertCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                                                  <div className="flex-1">
                                                       <h5 className="text-sm font-medium text-green-800 mb-3">Bank Transfer Payment Verification</h5>

                                                       <div className="mb-4">
                                                            <label className="flex items-center cursor-pointer">
                                                                 <input
                                                                      type="checkbox"
                                                                      checked={verifyBankPayment}
                                                                      onChange={(e) => setVerifyBankPayment(e.target.checked)}
                                                                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded mr-2"
                                                                 />
                                                                 <span className="text-sm text-green-700 font-medium">Verify first payment now</span>
                                                            </label>
                                                            <p className="text-xs text-green-600 mt-1 ml-6">
                                                                 Check this if the customer has already made the first payment
                                                            </p>
                                                       </div>

                                                       {verifyBankPayment && (
                                                            <div className="space-y-4">
                                                                 <div>
                                                                      <label className="block text-sm font-medium text-green-800 mb-1">
                                                                           <FileText className="inline h-4 w-4 mr-1" />
                                                                           Payment Note *
                                                                      </label>
                                                                      <textarea
                                                                           value={manualPaymentNote}
                                                                           onChange={(e) => setManualPaymentNote(e.target.value)}
                                                                           placeholder="Enter payment verification note (e.g., Bank transfer received on 2025-01-15)"
                                                                           className={`w-full border rounded-md p-2 text-sm focus:ring-green-500 focus:border-green-500 ${
                                                                                verifyBankPayment && !manualPaymentNote.trim()
                                                                                     ? 'border-red-300 bg-red-50'
                                                                                     : 'border-green-300'
                                                                           }`}
                                                                           rows={2}
                                                                      />
                                                                      {verifyBankPayment && !manualPaymentNote.trim() && (
                                                                           <p className="text-xs text-red-600 mt-1">
                                                                                Payment note is required for verification
                                                                           </p>
                                                                      )}
                                                                 </div>

                                                                 <div>
                                                                      <label className="block text-sm font-medium text-green-800 mb-1">
                                                                           <Calendar className="inline h-4 w-4 mr-1" />
                                                                           Billing Cycle Start Date *
                                                                      </label>
                                                                      <input
                                                                           type="date"
                                                                           value={billingCycleAnchor}
                                                                           onChange={(e) => setBillingCycleAnchor(e.target.value)}
                                                                           className={`w-full border rounded-md p-2 text-sm focus:ring-green-500 focus:border-green-500 ${
                                                                                verifyBankPayment && !billingCycleAnchor.trim()
                                                                                     ? 'border-red-300 bg-red-50'
                                                                                     : 'border-green-300'
                                                                           }`}
                                                                      />
                                                                      {verifyBankPayment && !billingCycleAnchor.trim() ? (
                                                                           <p className="text-xs text-red-600 mt-1">
                                                                                Billing start date is required for verification
                                                                           </p>
                                                                      ) : (
                                                                           <p className="text-xs text-green-600 mt-1">
                                                                                This will be the recurring billing date (defaults to today)
                                                                           </p>
                                                                      )}
                                                                 </div>
                                                            </div>
                                                       )}
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {/* Info Box */}
                                   <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                        <div className="flex items-start">
                                             <CreditCard className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                                             <div>
                                                  <p className="text-sm font-medium text-blue-800 mb-1">Payment Method Update</p>
                                                  <p className="text-sm text-blue-700">
                                                       {selectedPaymentMethod === 'BANK_TRANSFER' && verifyBankPayment
                                                            ? 'This will update the payment method to bank transfer and verify the first payment, creating an active subscription.'
                                                            : selectedPaymentMethod === 'BANK_TRANSFER' && !verifyBankPayment
                                                              ? 'To update to bank transfer, please check "Verify first payment now" and fill in the required payment details.'
                                                              : 'This will update the payment method for this project.'}
                                                  </p>
                                             </div>
                                        </div>
                                   </div>
                              </div>

                              <div className="border-t p-4 flex justify-end gap-3 bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowUpdatePaymentPanel(false)
                                             setSelectedProject(null)
                                             setSelectedPaymentMethod('')
                                             setVerifyBankPayment(false)
                                             setManualPaymentNote('')
                                             setBillingCycleAnchor('')
                                        }}
                                        disabled={Object.keys(rowLoadingStates).length > 0}>
                                        Cancel
                                   </button>
                                   <button
                                        className={`flex items-center text-sm px-4 py-2 rounded-md transition-all duration-200 ${
                                             !isUpdateButtonDisabled()
                                                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                        onClick={() => selectedProject && updatePaymentMethod(selectedProject._id)}
                                        disabled={isUpdateButtonDisabled()}>
                                        {selectedProject && rowLoadingStates[selectedProject._id] ? (
                                             <>
                                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                  {getUpdateButtonText()}
                                             </>
                                        ) : (
                                             <>
                                                  <CreditCard
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  {getUpdateButtonText()}
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Overlay when panels are open */}
               {(showFilters || showColumns || showUpdatePaymentPanel) && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 z-40"
                         onClick={() => {
                              setShowFilters(false)
                              setShowColumns(false)
                              setShowUpdatePaymentPanel(false)
                              setSelectedProject(null)
                              setSelectedPaymentMethod('')
                              setVerifyBankPayment(false)
                              setManualPaymentNote('')
                              setBillingCycleAnchor('')
                         }}></div>
               )}
          </div>
     )
}

export default PendingProjects
