import { useEffect, useState, useCallback, memo } from 'react'
import { useAuth } from '@/context/AuthContext'
import { debounce } from 'lodash'
import {
     ChevronDown,
     ChevronUp,
     Filter,
     Columns,
     X,
     Check,
     Search,
     Globe,
     Calendar,
     User,
     CreditCard,
     Mail,
     CheckCircle,
     AlertTriangle
} from 'lucide-react'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import {
     Pagination,
     PaginationContent,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious,
     PaginationEllipsis
} from '@/components/ui/pagination'
import { toast } from 'react-hot-toast'

// Memoized TableRow component to prevent unnecessary re-renders
const TableRow = memo(({ billing, selectedColumns, selectedRows, onRowSelect, onVerifyPayment, isLoading }) => {
     const formatDate = (dateString) => {
          if (!dateString) return '-'
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     const getStatusColor = (status) => {
          switch (status) {
               case 'ACTIVE':
               case 'ONGOING':
                    return 'bg-green-100 text-green-800'
               case 'TRIALING':
                    return 'bg-purple-100 text-purple-800'
               case 'PAST_DUE':
                    return 'bg-red-100 text-red-800'
               case 'UNPAID':
                    return 'bg-red-100 text-red-800'
               case 'PAUSED':
                    return 'bg-yellow-100 text-yellow-800'
               case 'CANCELED':
                    return 'bg-red-200 text-red-900'
               case 'SWITCHED_TO_CARD':
                    return 'bg-blue-100 text-blue-800'
               case 'PENDING':
                    return 'bg-blue-100 text-blue-800'
               case 'INCOMPLETE':
                    return 'bg-orange-100 text-orange-800'
               case 'INCOMPLETE_EXPIRED':
                    return 'bg-red-200 text-red-900'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }

     const getPaymentStatusColor = (status) => {
          switch (status) {
               case 'PAID':
                    return 'bg-green-100 text-green-800'
               case 'FAILED':
                    return 'bg-red-100 text-red-800'
               case 'PENDING':
                    return 'bg-yellow-100 text-yellow-800'
               default:
                    return 'bg-gray-100 text-gray-800'
          }
     }

     // Check if payment is due or overdue
     const isPaymentDue = () => {
          if (!billing.nextBillingDate) return false
          const now = new Date()
          const dueDate = new Date(billing.nextBillingDate)
          return now >= dueDate
     }

     return (
          <tr className={`hover:bg-gray-50 transition-colors duration-200 ${isLoading ? 'bg-yellow-50' : ''}`}>
               <td className="px-4 py-4 whitespace-nowrap">
                    <input
                         type="checkbox"
                         checked={selectedRows.includes(billing._id || billing.email || billing.fullName)}
                         onChange={() => onRowSelect(billing._id || billing.email || billing.fullName)}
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
                              <span className="font-medium">{billing.fullName || '-'}</span>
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
                              <span className="text-sm text-gray-600">{billing.email || '-'}</span>
                         </div>
                    </td>
               )}
               {selectedColumns.projectName && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="text-sm font-medium text-gray-900">{billing.projectName || '-'}</div>
                    </td>
               )}
               {selectedColumns.websiteUrl && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="flex items-center">
                              <Globe
                                   size={16}
                                   className="text-gray-400 mr-2"
                              />
                              <span className="text-sm text-blue-600 hover:text-blue-800">
                                   <a
                                        href={billing.websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer">
                                        {billing.websiteUrl || '-'}
                                   </a>
                              </span>
                         </div>
                    </td>
               )}
               {selectedColumns.billingCycle && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {billing.billingCycle || '-'}
                         </span>
                    </td>
               )}
               {selectedColumns.paymentMethod && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="flex items-center">
                              <CreditCard
                                   size={16}
                                   className="text-gray-400 mr-2"
                              />
                              <span
                                   className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        billing.paymentMethod === 'CARD' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                   }`}>
                                   {billing.paymentMethod === 'CARD' ? 'Card' : 'Bank Transfer'}
                              </span>
                         </div>
                    </td>
               )}
               {selectedColumns.status && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(billing.status)}`}>
                              {billing.status || '-'}
                         </span>
                    </td>
               )}
               {selectedColumns.nextBillingDate && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="flex items-center">
                              <Calendar
                                   size={16}
                                   className="text-gray-400 mr-2"
                              />
                              <div className="flex flex-col">
                                   <span className="text-sm text-gray-900">{formatDate(billing.nextBillingDate)}</span>
                              </div>
                         </div>
                    </td>
               )}
               {selectedColumns.currentPeriod && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="text-sm text-gray-900">
                              <div>{formatDate(billing.currentPeriodStart)}</div>
                              <div className="text-xs text-gray-500">to {formatDate(billing.currentPeriodEnd)}</div>
                         </div>
                    </td>
               )}
               {selectedColumns.amount && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="flex items-center">
                              {/* <DollarSign
                                   size={16}
                                   className="text-gray-400 mr-2"
                              /> */}
                              <span
                                   className={`text-sm font-semibold ${billing.status === 'PAST_DUE' || billing.status === 'CANCELED' ? 'text-red-500' : 'text-gray-500'}`}>
                                   ${billing.amount || '0'}
                              </span>
                         </div>
                    </td>
               )}
               {selectedColumns.lastPaymentStatus && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <span
                              className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusColor(billing.lastPaymentStatus)}`}>
                              {billing.lastPaymentStatus || 'N/A'}
                         </span>
                    </td>
               )}
               {selectedColumns.manualPayment && billing.paymentMethod === 'BANK_TRANSFER' && (
                    <td className="px-4 py-4 whitespace-nowrap">
                         <div className="text-sm text-gray-900">
                              {billing.manualPaymentVerifiedAt ? (
                                   <div>
                                        <div className="text-xs text-green-600">Verified: {formatDate(billing.manualPaymentVerifiedAt)}</div>
                                        {billing.manualPaymentNote && (
                                             <div
                                                  className="text-xs text-gray-500 truncate max-w-32"
                                                  title={billing.manualPaymentNote}>
                                                  {billing.manualPaymentNote}
                                             </div>
                                        )}
                                   </div>
                              ) : (
                                   <span className="text-xs text-gray-400">Not verified</span>
                              )}
                         </div>
                    </td>
               )}
               {/* Actions Column */}
               <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                    {billing.paymentMethod === 'BANK_TRANSFER' && (
                         <div className="flex items-center space-x-2">
                              {isPaymentDue() && (
                                   <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                             <button
                                                  className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                                       isLoading
                                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            : 'bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500'
                                                  }`}
                                                  disabled={isLoading}>
                                                  <CheckCircle
                                                       size={14}
                                                       className="mr-1.5"
                                                  />
                                                  Verify Payment
                                             </button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                             <AlertDialogHeader>
                                                  <AlertDialogTitle className="flex items-center">
                                                       <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                                                       Verify Recurring Payment
                                                  </AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                       <div className="space-y-3">
                                                            <p>
                                                                 Are you sure you want to verify the recurring payment for{' '}
                                                                 <strong>{billing.projectName}</strong>?
                                                            </p>
                                                            <div className="bg-gray-50 p-3 rounded-md space-y-2">
                                                                 <div className="flex justify-between text-sm">
                                                                      <span className="text-gray-600">Customer:</span>
                                                                      <span className="font-medium">{billing.fullName}</span>
                                                                 </div>
                                                                 <div className="flex justify-between text-sm">
                                                                      <span className="text-gray-600">Amount:</span>
                                                                      <span className="font-medium text-green-600">${billing.amount}</span>
                                                                 </div>
                                                                 <div className="flex justify-between text-sm">
                                                                      <span className="text-gray-600">Billing Cycle:</span>
                                                                      <span className="font-medium">{billing.billingCycle}</span>
                                                                 </div>
                                                                 <div className="flex justify-between text-sm">
                                                                      <span className="text-gray-600">Due Date:</span>
                                                                      <span className="font-medium text-red-600">
                                                                           {formatDate(billing.nextBillingDate)}
                                                                      </span>
                                                                 </div>
                                                            </div>
                                                            <div className="flex items-start space-x-2 text-sm text-amber-600 bg-amber-50 p-3 rounded-md">
                                                                 <AlertTriangle
                                                                      size={16}
                                                                      className="mt-0.5 flex-shrink-0"
                                                                 />
                                                                 <p>
                                                                      This will advance the subscription to the next billing period and mark the
                                                                      current payment as verified.
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  </AlertDialogDescription>
                                             </AlertDialogHeader>
                                             <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                  <AlertDialogAction
                                                       onClick={() => onVerifyPayment(billing)}
                                                       className="bg-green-600 hover:bg-green-700">
                                                       Verify Payment
                                                  </AlertDialogAction>
                                             </AlertDialogFooter>
                                        </AlertDialogContent>
                                   </AlertDialog>
                              )}
                              {!isPaymentDue() && <span className="text-xs text-gray-500 px-3 py-1.5">Not due yet</span>}
                         </div>
                    )}
                    {billing.paymentMethod === 'CARD' && <span className="text-xs text-gray-500 px-3 py-1.5">Auto-billing</span>}
               </td>
          </tr>
     )
})

TableRow.displayName = 'TableRow'

const Billings = () => {
     const [searchParams, setSearchParams] = useState({
          fullName: '',
          websiteUrl: '',
          billingCycle: '',
          paymentMethod: '',
          status: '',
          nextBillingDate: '',
          amount: '',
          page: 1,
          limit: 10
     })

     const [pagination, setPagination] = useState({
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          itemsPerPage: 10,
          totalItems: 0,
          totalPages: 0
     })

     const [searchResults, setSearchResults] = useState([])
     const [isLoading, setIsLoading] = useState(false)
     const [error, setError] = useState(null)
     const [showFilters, setShowFilters] = useState(false)
     const [showColumns, setShowColumns] = useState(false)
     const [searchTerm, setSearchTerm] = useState('')
     const [sortField, setSortField] = useState(null)
     const { api } = useAuth()
     const [sortDirection, setSortDirection] = useState('asc')
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [filteredResults, setFilteredResults] = useState([])

     // Loading states for individual row actions
     const [verifyingPayments, setVerifyingPayments] = useState(new Set())

     // Column visibility state - updated with new columns
     const [selectedColumns, setSelectedColumns] = useState({
          fullName: true,
          email: false,
          projectName: true,
          websiteUrl: true,
          billingCycle: true,
          paymentMethod: true,
          status: true,
          nextBillingDate: true,
          currentPeriod: true,
          amount: true,
          lastPaymentStatus: false,
          manualPayment: false
     })

     // Separate filters state for the panel
     const [filters, setFilters] = useState({
          fullName: '',
          websiteUrl: '',
          billingCycle: '',
          paymentMethod: '',
          status: '',
          nextBillingDate: '',
          amount: ''
     })

     // Applied filters state to track what's currently active
     const [appliedFilters, setAppliedFilters] = useState({
          fullName: '',
          websiteUrl: '',
          billingCycle: '',
          paymentMethod: '',
          status: '',
          nextBillingDate: '',
          amount: ''
     })

     const fetchUsers = async (params) => {
          setIsLoading(true)
          setError(null)
          try {
               const { websiteUrl, billingCycle, paymentMethod, status, page, limit, fullName, nextBillingDate, amount } = params
               const queryParams = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                    ...(websiteUrl && { websiteUrl }),
                    ...(fullName && { fullName }),
                    ...(billingCycle && { billingCycle }),
                    ...(paymentMethod && { paymentMethod }),
                    ...(status && { status }),
                    ...(nextBillingDate && { nextBillingDate }),
                    ...(amount && { amount })
               })

               const response = await api.get(`/api/v1/admin/billings?${queryParams}`, {
                    headers: {
                         'Content-Type': 'application/json'
                    }
               })

               if (!response.data?.data?.billingDetails) {
                    throw new Error('Invalid response format')
               }

               const billingDetails = response.data.data.billingDetails

               setPagination(
                    response.data.data.paginationInfo || {
                         currentPage: 1,
                         hasNextPage: false,
                         hasPrevPage: false,
                         itemsPerPage: 10,
                         totalItems: billingDetails.length,
                         totalPages: 1
                    }
               )

               // Update applied filters from server response
               if (response.data.data.appliedFilters) {
                    setAppliedFilters(response.data.data.appliedFilters)
               }

               setSearchResults(billingDetails)
          } catch (error) {
               setError(error.response?.data?.message || 'An error occurred while fetching billings')
               setSearchResults([])
          } finally {
               setIsLoading(false)
          }
     }

     const debouncedFetchUsers = useCallback(
          debounce((params) => {
               fetchUsers(params)
          }, 400),
          []
     )

     // Apply filters function
     const applyFilters = useCallback(() => {
          const newSearchParams = {
               ...searchParams,
               fullName: filters.fullName,
               websiteUrl: filters.websiteUrl,
               billingCycle: filters.billingCycle,
               paymentMethod: filters.paymentMethod,
               status: filters.status,
               nextBillingDate: filters.nextBillingDate,
               amount: filters.amount,
               page: 1
          }

          setSearchParams(newSearchParams)
          fetchUsers(newSearchParams)
     }, [filters, searchParams])

     // Clear all filters function
     const clearAllFilters = useCallback(() => {
          const clearedFilters = {
               fullName: '',
               websiteUrl: '',
               billingCycle: '',
               paymentMethod: '',
               status: '',
               nextBillingDate: '',
               amount: ''
          }
          setFilters(clearedFilters)
          setAppliedFilters(clearedFilters)

          const newSearchParams = {
               ...searchParams,
               ...clearedFilters,
               page: 1
          }
          setSearchParams(newSearchParams)
          fetchUsers(newSearchParams)
     }, [searchParams])

     // Verify recurring payment function
     const handleVerifyPayment = async (billing) => {
          if (!billing._id && !billing.projectId) {
               toast.error('Invalid billing record - missing project ID')
               return
          }

          const projectId = billing.projectId
          const billingIdentifier = billing._id || billing.email || billing.fullName

          try {
               // Add to verifying set
               setVerifyingPayments((prev) => new Set([...prev, billingIdentifier]))

               const response = await api.post(`/api/v1/admin/recurring-payments/verify-recurring-payment/${projectId}`, {
                    manualPaymentNote: `Recurring payment verified by admin for ${billing.projectName || billing.fullName} on ${new Date().toISOString().split('T')[0]}`
               })

               if (response.data && response.data.success) {
                    toast.success('Recurring payment verified successfully!')

                    // Refresh the billing data to show updated information
                    await fetchUsers(searchParams)
               } else {
                    throw new Error(response.data?.message || 'Failed to verify payment')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || 'Failed to verify payment')
          } finally {
               // Remove from verifying set
               setVerifyingPayments((prev) => {
                    const newSet = new Set(prev)
                    newSet.delete(billingIdentifier)
                    return newSet
               })
          }
     }

     // Handle search function
     const handleSearch = useCallback(
          (term) => {
               setSearchTerm(term)

               if (!term.trim()) {
                    applyFilters()
                    return
               }

               const searchParamsWithTerm = {
                    ...searchParams,
                    fullName: term,
                    websiteUrl: term,
                    page: 1
               }

               debouncedFetchUsers(searchParamsWithTerm)
          },
          [searchParams, applyFilters, debouncedFetchUsers]
     )

     const handlePageChange = (newPage) => {
          const newParams = { ...searchParams, page: newPage }
          setSearchParams(newParams)
          fetchUsers(newParams)
     }

     const handleItemsPerPageChange = (newLimit) => {
          const newParams = { ...searchParams, limit: newLimit, page: 1 }
          setSearchParams(newParams)
          fetchUsers(newParams)
     }

     // Open filters/columns panels
     const openFilters = useCallback(() => {
          setShowColumns(false)
          setShowFilters(true)
     }, [])

     const openColumns = useCallback(() => {
          setShowFilters(false)
          setShowColumns(true)
     }, [])

     // Sorting functionality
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

     const renderSortIcon = useCallback(
          (field) => {
               if (sortField !== field) return null
               return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
          },
          [sortField, sortDirection]
     )

     // Row selection functionality
     const handleRowSelect = useCallback(
          (billingId) => {
               if (selectedRows.includes(billingId)) {
                    setSelectedRows(selectedRows.filter((id) => id !== billingId))
                    if (selectAll) setSelectAll(false)
               } else {
                    setSelectedRows([...selectedRows, billingId])
                    if (selectedRows.length + 1 === searchResults.length) setSelectAll(true)
               }
          },
          [selectedRows, selectAll, searchResults.length]
     )

     const handleSelectAll = useCallback(() => {
          setSelectAll(!selectAll)
     }, [selectAll])

     // Column management
     const toggleColumn = useCallback(
          (column) => {
               setSelectedColumns({
                    ...selectedColumns,
                    [column]: !selectedColumns[column]
               })
          },
          [selectedColumns]
     )

     // Pagination functions for shadcn pagination
     const renderPaginationItems = () => {
          const currentPage = pagination.currentPage || 1
          const totalPages = pagination.totalPages || 1
          const items = []

          if (totalPages <= 7) {
               // Show all pages if total pages is 7 or less
               for (let i = 1; i <= totalPages; i++) {
                    items.push(
                         <PaginationItem key={i}>
                              <PaginationLink
                                   onClick={(e) => {
                                        e.preventDefault()
                                        handlePageChange(i)
                                   }}
                                   isActive={currentPage === i}
                                   className="cursor-pointer">
                                   {i}
                              </PaginationLink>
                         </PaginationItem>
                    )
               }
          } else {
               // Show first page
               items.push(
                    <PaginationItem key={1}>
                         <PaginationLink
                              onClick={(e) => {
                                   e.preventDefault()
                                   handlePageChange(1)
                              }}
                              isActive={currentPage === 1}
                              className="cursor-pointer">
                              1
                         </PaginationLink>
                    </PaginationItem>
               )

               // Show ellipsis if needed
               if (currentPage > 3) {
                    items.push(
                         <PaginationItem key="ellipsis1">
                              <PaginationEllipsis />
                         </PaginationItem>
                    )
               }

               // Show pages around current page
               const start = Math.max(2, currentPage - 1)
               const end = Math.min(totalPages - 1, currentPage + 1)

               for (let i = start; i <= end; i++) {
                    items.push(
                         <PaginationItem key={i}>
                              <PaginationLink
                                   onClick={(e) => {
                                        e.preventDefault()
                                        handlePageChange(i)
                                   }}
                                   isActive={currentPage === i}
                                   className="cursor-pointer">
                                   {i}
                              </PaginationLink>
                         </PaginationItem>
                    )
               }

               // Show ellipsis if needed
               if (currentPage < totalPages - 2) {
                    items.push(
                         <PaginationItem key="ellipsis2">
                              <PaginationEllipsis />
                         </PaginationItem>
                    )
               }

               // Show last page
               if (totalPages > 1) {
                    items.push(
                         <PaginationItem key={totalPages}>
                              <PaginationLink
                                   onClick={(e) => {
                                        e.preventDefault()
                                        handlePageChange(totalPages)
                                   }}
                                   isActive={currentPage === totalPages}
                                   className="cursor-pointer">
                                   {totalPages}
                              </PaginationLink>
                         </PaginationItem>
                    )
               }
          }

          return items
     }

     useEffect(() => {
          fetchUsers(searchParams)
     }, [])

     // Update filteredResults when searchResults change
     useEffect(() => {
          setFilteredResults(searchResults)
     }, [searchResults])

     // Handle select all functionality
     useEffect(() => {
          if (selectAll) {
               setSelectedRows(searchResults.map((billing) => billing._id || billing.email || billing.fullName))
          } else {
               if (selectedRows.length === searchResults.length) {
                    setSelectedRows([])
               }
          }
     }, [selectAll, searchResults])

     // Sorted results for display
     const sortedResults = [...filteredResults].sort((a, b) => {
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

     return (
          <div className="min-h-screen rounded-xl bg-gray-50">
               <div className="container mx-auto px-4 py-6 max-w-full">
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                         {/* Header and Controls */}
                         <div className="border-b">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                                   <div className="flex items-center">
                                        <h2 className="text-2xl font-semibold mr-2">Billings Management</h2>
                                        <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">
                                             {pagination?.totalItems || searchResults?.length || 0} found
                                        </div>
                                   </div>
                                   <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                        <div className="relative w-full lg:w-auto min-w-[250px]">
                                             <div className="flex items-center border rounded-md">
                                                  <div className="p-2 border-r">
                                                       <Search className="h-4 w-4 text-gray-400" />
                                                  </div>
                                                  <input
                                                       type="text"
                                                       placeholder="Search billings..."
                                                       className="py-2 px-2 outline-none text-sm w-full"
                                                       value={searchTerm}
                                                       onChange={(e) => handleSearch(e.target.value)}
                                                       disabled={isLoading}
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
                                                  {Object.values(appliedFilters).some((value) => value !== '' && value !== false) && (
                                                       <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                                            {Object.values(appliedFilters).filter((value) => value !== '' && value !== false).length}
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
                                             value={searchParams.limit}
                                             onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                                             className="border rounded px-2 py-1 text-sm">
                                             <option value="10">10 rows</option>
                                             <option value="20">20 rows</option>
                                             <option value="30">30 rows</option>
                                        </select>
                                   </div>
                              </div>
                         </div>

                         {/* Error Display */}
                         {error && <div className="mx-4 mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}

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
                                             {selectedColumns.fullName && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('fullName')}>
                                                       <div className="flex items-center">Full Name {renderSortIcon('fullName')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.email && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('email')}>
                                                       <div className="flex items-center">Email {renderSortIcon('email')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.projectName && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('projectName')}>
                                                       <div className="flex items-center">Project Name {renderSortIcon('projectName')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.websiteUrl && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('websiteUrl')}>
                                                       <div className="flex items-center">Website URL {renderSortIcon('websiteUrl')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.billingCycle && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('billingCycle')}>
                                                       <div className="flex items-center">Billing Cycle {renderSortIcon('billingCycle')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.paymentMethod && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('paymentMethod')}>
                                                       <div className="flex items-center">Payment Method {renderSortIcon('paymentMethod')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.status && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('status')}>
                                                       <div className="flex items-center">Status {renderSortIcon('status')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.nextBillingDate && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('nextBillingDate')}>
                                                       <div className="flex items-center">Next Billing Date {renderSortIcon('nextBillingDate')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.currentPeriod && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                                                       Current Period
                                                  </th>
                                             )}
                                             {selectedColumns.amount && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('amount')}>
                                                       <div className="flex items-center">Amount {renderSortIcon('amount')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.lastPaymentStatus && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer bg-gray-50"
                                                       onClick={() => handleSort('lastPaymentStatus')}>
                                                       <div className="flex items-center">Payment Status {renderSortIcon('lastPaymentStatus')}</div>
                                                  </th>
                                             )}
                                             {selectedColumns.manualPayment && (
                                                  <th
                                                       scope="col"
                                                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                                                       Manual Verification
                                                  </th>
                                             )}
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                                                  Actions
                                             </th>
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                             <tr>
                                                  <td
                                                       colSpan="15"
                                                       className="px-4 py-4 text-center">
                                                       <div className="flex justify-center">
                                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : sortedResults.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="15"
                                                       className="px-4 py-4 text-center">
                                                       No billings found
                                                  </td>
                                             </tr>
                                        ) : (
                                             sortedResults.map((billing, index) => {
                                                  const billingIdentifier = billing._id || billing.email || billing.fullName
                                                  const isVerifying = verifyingPayments.has(billingIdentifier)

                                                  return (
                                                       <TableRow
                                                            key={billing._id || billing.email || billing.fullName || index}
                                                            billing={billing}
                                                            selectedColumns={selectedColumns}
                                                            selectedRows={selectedRows}
                                                            onRowSelect={handleRowSelect}
                                                            onVerifyPayment={handleVerifyPayment}
                                                            isLoading={isVerifying}
                                                       />
                                                  )
                                             })
                                        )}
                                   </tbody>
                              </table>
                         </div>

                         {/* Shadcn Pagination */}
                         <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                   <span>
                                        Showing {(pagination.currentPage - 1) * pagination.itemsPerPage + 1} to{' '}
                                        {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of {pagination.totalItems}{' '}
                                        results
                                   </span>
                              </div>
                              {pagination.totalPages > 1 && (
                                   <Pagination>
                                        <PaginationContent>
                                             <PaginationItem>
                                                  <PaginationPrevious
                                                       onClick={(e) => {
                                                            e.preventDefault()
                                                            if (pagination.currentPage > 1) {
                                                                 handlePageChange(pagination.currentPage - 1)
                                                            }
                                                       }}
                                                       className={`cursor-pointer ${
                                                            pagination.currentPage <= 1 ? 'pointer-events-none opacity-50' : ''
                                                       }`}
                                                  />
                                             </PaginationItem>

                                             {renderPaginationItems()}

                                             <PaginationItem>
                                                  <PaginationNext
                                                       onClick={(e) => {
                                                            e.preventDefault()
                                                            if (pagination.currentPage < pagination.totalPages) {
                                                                 handlePageChange(pagination.currentPage + 1)
                                                            }
                                                       }}
                                                       className={`cursor-pointer ${
                                                            pagination.currentPage >= pagination.totalPages ? 'pointer-events-none opacity-50' : ''
                                                       }`}
                                                  />
                                             </PaginationItem>
                                        </PaginationContent>
                                   </Pagination>
                              )}
                         </div>
                    </div>
               </div>

               {/* Filter Panel */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[600px] lg:w-[500px] xl:w-[600px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${showFilters ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex flex-col h-full">
                         <div className="p-4 border-b flex items-center justify-between bg-orange-500 text-white">
                              <h3 className="font-medium text-lg flex items-center">
                                   <Filter
                                        size={20}
                                        className="mr-2"
                                   />
                                   Filter Billings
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
                                        <h4 className="text-sm font-medium mb-2">Full Name</h4>
                                        <input
                                             type="text"
                                             placeholder="Search by full name"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, fullName: e.target.value }))}
                                             value={filters.fullName}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Website URL</h4>
                                        <input
                                             type="text"
                                             placeholder="Search by website URL"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, websiteUrl: e.target.value }))}
                                             value={filters.websiteUrl}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Billing Cycle</h4>
                                        <select
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, billingCycle: e.target.value }))}
                                             value={filters.billingCycle}>
                                             <option value="">All Billing Cycles</option>
                                             <option value="MONTHLY">Monthly</option>
                                             <option value="QUARTERLY">Quarterly</option>
                                             <option value="HALF_YEARLY">Half Yearly</option>
                                             <option value="YEARLY">Yearly</option>
                                        </select>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Payment Method</h4>
                                        <select
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                                             value={filters.paymentMethod}>
                                             <option value="">All Payment Methods</option>
                                             <option value="CARD">Card</option>
                                             <option value="BANK_TRANSFER">Bank Transfer</option>
                                        </select>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Status</h4>
                                        <select
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                                             value={filters.status}>
                                             <option value="">All Statuses</option>
                                             <option value="TRIALING">Trialing</option>
                                             <option value="ACTIVE">Active</option>
                                             <option value="INCOMPLETE">Incomplete</option>
                                             <option value="INCOMPLETE_EXPIRED">Incomplete Expired</option>
                                             <option value="PAST_DUE">Past Due</option>
                                             <option value="UNPAID">Unpaid</option>
                                             <option value="PAUSED">Paused</option>
                                             <option value="CANCELED">Canceled</option>
                                        </select>
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Next Billing Date</h4>
                                        <input
                                             type="date"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, nextBillingDate: e.target.value }))}
                                             value={filters.nextBillingDate}
                                        />
                                   </div>

                                   <div>
                                        <h4 className="text-sm font-medium mb-2">Amount</h4>
                                        <input
                                             type="number"
                                             placeholder="Search by amount"
                                             className="w-full border rounded-md p-2"
                                             onChange={(e) => setFilters((prev) => ({ ...prev, amount: e.target.value }))}
                                             value={filters.amount}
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

               {/* Columns Panel */}
               <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-[90vw] md:w-[400px] lg:w-[350px] xl:w-[400px] bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${showColumns ? 'translate-x-0' : 'translate-x-full'}`}>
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
                                   {Object.entries({
                                        fullName: 'Full Name',
                                        email: 'Email',
                                        projectName: 'Project Name',
                                        websiteUrl: 'Website URL',
                                        billingCycle: 'Billing Cycle',
                                        paymentMethod: 'Payment Method',
                                        status: 'Status',
                                        nextBillingDate: 'Next Billing Date',
                                        currentPeriod: 'Current Period',
                                        amount: 'Amount',
                                        lastPaymentStatus: 'Payment Status',
                                        manualPayment: 'Manual Verification'
                                   }).map(([key, label]) => (
                                        <div
                                             key={key}
                                             className="flex items-center p-3 hover:bg-gray-50 rounded-md">
                                             <input
                                                  type="checkbox"
                                                  id={`col-${key}`}
                                                  checked={selectedColumns[key]}
                                                  onChange={() => toggleColumn(key)}
                                                  className="mr-3 h-4 w-4 rounded text-blue-600"
                                             />
                                             <label
                                                  htmlFor={`col-${key}`}
                                                  className="flex items-center justify-between w-full">
                                                  <span>{label}</span>
                                             </label>
                                        </div>
                                   ))}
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

               {/* Overlay */}
               {(showFilters || showColumns) && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 z-40"
                         onClick={() => {
                              setShowFilters(false)
                              setShowColumns(false)
                         }}></div>
               )}
          </div>
     )
}

export default Billings
