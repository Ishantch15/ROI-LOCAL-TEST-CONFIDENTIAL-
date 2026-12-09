import { useEffect, useState, memo } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Calendar, CreditCard, Globe } from 'lucide-react'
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
import PaymentMethodChangeModal from '@/components/PaymentMethodChangeModal'

const TableRow = memo(({ billing, onManageBilling, isLoadingManage, onPaymentMethodChange, isChangingPaymentMethod }) => {
     const formatDate = (dateString) => {
          if (!dateString) return '-'
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     const getStatusColor = (status) => {
          const statusColors = {
               ACTIVE: 'bg-green-100 text-green-800',
               ONGOING: 'bg-green-100 text-green-800',
               TRIALING: 'bg-purple-100 text-purple-800',
               PAST_DUE: 'bg-red-100 text-red-800',
               UNPAID: 'bg-red-100 text-red-800',
               PAUSED: 'bg-yellow-100 text-yellow-800',
               CANCELED: 'bg-red-200 text-red-900',
               SWITCHED_TO_CARD: 'bg-blue-100 text-blue-800',
               PENDING: 'bg-blue-100 text-blue-800',
               INCOMPLETE: 'bg-orange-100 text-orange-800',
               INCOMPLETE_EXPIRED: 'bg-red-200 text-red-900'
          }
          return statusColors[status] || 'bg-gray-100 text-gray-800'
     }

     const getPaymentStatusColor = (status) => {
          const statusColors = {
               PAID: 'bg-green-100 text-green-800',
               FAILED: 'bg-red-100 text-red-800',
               PENDING: 'bg-yellow-100 text-yellow-800'
          }
          return statusColors[status] || 'bg-gray-100 text-gray-800'
     }

     return (
          <tr className={`hover:bg-gray-50 transition-colors duration-200 ${isLoadingManage ? 'bg-yellow-50' : ''}`}>
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                         <Globe
                              size={16}
                              className="text-gray-400 mr-2"
                         />
                         <a
                              href={billing.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:text-blue-800">
                              {billing.websiteUrl || '-'}
                         </a>
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                         {billing.billingCycle || '-'}
                    </span>
               </td>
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
               <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(billing.status)}`}>
                         {billing.status || '-'}
                    </span>
               </td>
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
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                         <div>{formatDate(billing.currentPeriodStart)}</div>
                         <div className="text-xs text-gray-500">to {formatDate(billing.currentPeriodEnd)}</div>
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                         <span className="text-sm font-semibold text-green-600">${billing.amount || '0'}</span>
                    </div>
               </td>
               <td className="px-4 py-4 whitespace-nowrap">
                    <span
                         className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusColor(billing.lastPaymentStatus)}`}>
                         {billing.lastPaymentStatus || 'N/A'}
                    </span>
               </td>
               <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                    {billing.paymentMethod === 'CARD' ? (
                         <button
                              onClick={() => onManageBilling(billing)}
                              className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                   isLoadingManage
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
                              }`}
                              disabled={isLoadingManage}>
                              <CreditCard
                                   size={14}
                                   className="mr-1.5"
                              />
                              Manage Billings
                         </button>
                    ) : billing.paymentMethod === 'BANK_TRANSFER' ? (
                         // Check if card is pending activation
                         billing.pendingCardActivation ? (
                              <div className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-md border border-blue-200">
                                   <CreditCard
                                        size={14}
                                        className="mr-1.5"
                                   />
                                   <div className="flex flex-col">
                                        <span className="font-semibold">Card Added</span>
                                        <span className="text-[10px] text-blue-600">Auto-debit on {formatDate(billing.nextBillingDate)}</span>
                                   </div>
                              </div>
                         ) : ['ACTIVE', 'TRIALING'].includes(billing.status) ? (
                              <button
                                   onClick={() => onPaymentMethodChange(billing)}
                                   className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                        isChangingPaymentMethod
                                             ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                             : 'bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500'
                                   }`}
                                   disabled={isChangingPaymentMethod}>
                                   <CreditCard
                                        size={14}
                                        className="mr-1.5"
                                   />
                                   Change to Card
                              </button>
                         ) : (
                              <span
                                   className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 rounded-md border border-amber-200 cursor-not-allowed"
                                   title={
                                        billing.status === 'PAST_DUE' || billing.status === 'UNPAID'
                                             ? 'Clear dues first before adding card'
                                             : 'Not available for this subscription'
                                   }>
                                   {billing.status === 'PAST_DUE' || billing.status === 'UNPAID' ? 'Clear dues first' : 'Not available'}
                              </span>
                         )
                    ) : (
                         <span className="text-xs text-gray-500 px-3 py-1.5">-</span>
                    )}
               </td>
          </tr>
     )
})

TableRow.displayName = 'TableRow'

const BillingList = () => {
     const { api } = useAuth()
     const [billings, setBillings] = useState([])
     const [isLoading, setIsLoading] = useState(false)
     const [error, setError] = useState(null)
     const [managingBillings, setManagingBillings] = useState(new Set())
     const [showPaymentChangeModal, setShowPaymentChangeModal] = useState(false)
     const [selectedBilling, setSelectedBilling] = useState(null)
     const [changingPaymentMethod, setChangingPaymentMethod] = useState(new Set())

     const [pagination, setPagination] = useState({
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          itemsPerPage: 10,
          totalItems: 0,
          totalPages: 0
     })

     const [paginationParams, setPaginationParams] = useState({
          page: 1,
          limit: 10
     })

     const fetchBillings = async (params) => {
          setIsLoading(true)
          setError(null)

          try {
               const queryParams = new URLSearchParams({
                    page: params.page.toString(),
                    limit: params.limit.toString()
               })

               const response = await api.get(`/api/v1/billings?${queryParams}`, {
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

               setBillings(billingDetails)
          } catch (error) {
               setError(error.response?.data?.message || 'An error occurred while fetching billings')
               setBillings([])
          } finally {
               setIsLoading(false)
          }
     }

     const handleManageBilling = async (billing) => {
          if (!billing.projectId) {
               toast.error('Invalid billing record - missing project ID')
               return
          }

          const billingIdentifier = billing._id || billing.email || billing.projectName

          try {
               setManagingBillings((prev) => new Set([...prev, billingIdentifier]))

               const response = await api.post('/api/v1/create-portal-session', {
                    projectId: billing.projectId
               })

               if (response.data?.data?.url) {
                    window.open(response.data.data.url, '_blank', 'noopener,noreferrer')
               } else {
                    throw new Error('Portal URL not found in response')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || 'Failed to open billing portal')
          } finally {
               setManagingBillings((prev) => {
                    const newSet = new Set(prev)
                    newSet.delete(billingIdentifier)
                    return newSet
               })
          }
     }

     const handlePaymentMethodChange = (billing) => {
          setSelectedBilling(billing)
          setShowPaymentChangeModal(true)
     }

     const handleConfirmPaymentMethodChange = async (billing) => {
          if (!billing.projectId) {
               toast.error('Invalid billing record - missing project ID')
               return
          }

          const billingIdentifier = billing._id || billing.email || billing.projectName

          try {
               setChangingPaymentMethod((prev) => new Set([...prev, billingIdentifier]))

               const response = await api.patch(`/api/v1/billings/payment-method/${billing.projectId}`)

               if (response.data?.data?.checkoutUrl) {
                    // Redirect to Stripe checkout
                    window.location.href = response.data.data.checkoutUrl
               } else {
                    throw new Error('Checkout URL not found in response')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || error.message || 'Failed to initiate payment method change')
               setChangingPaymentMethod((prev) => {
                    const newSet = new Set(prev)
                    newSet.delete(billingIdentifier)
                    return newSet
               })
               setShowPaymentChangeModal(false)
          }
     }

     const handlePageChange = (newPage) => {
          const newParams = { ...paginationParams, page: newPage }
          setPaginationParams(newParams)
          fetchBillings(newParams)
     }

     const handleItemsPerPageChange = (newLimit) => {
          const newParams = { ...paginationParams, limit: newLimit, page: 1 }
          setPaginationParams(newParams)
          fetchBillings(newParams)
     }

     const renderPaginationItems = () => {
          const currentPage = pagination.currentPage || 1
          const totalPages = pagination.totalPages || 1
          const items = []

          if (totalPages <= 7) {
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

               if (currentPage > 3) {
                    items.push(
                         <PaginationItem key="ellipsis1">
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

               if (currentPage < totalPages - 2) {
                    items.push(
                         <PaginationItem key="ellipsis2">
                              <PaginationEllipsis />
                         </PaginationItem>
                    )
               }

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
          fetchBillings(paginationParams)
     }, [])

     return (
          <div className="min-h-screen rounded-xl bg-gray-50">
               <div className="container mx-auto px-4 py-6 max-w-full">
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                         {/* Header */}
                         <div className="border-b">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                                   <div className="flex items-center">
                                        <h2 className="text-2xl font-semibold mr-2">Billings Management</h2>
                                        <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">
                                             {pagination.totalItems || 0} total
                                        </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500 whitespace-nowrap">Rows per page:</span>
                                        <select
                                             value={paginationParams.limit}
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

                         {/* Table */}
                         <div className="overflow-x-auto">
                              <table className="w-full divide-y divide-gray-200">
                                   <thead className="bg-gray-50">
                                        <tr>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Website URL
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Billing Cycle
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Payment Method
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Status
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Next Billing Date
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Current Period
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Amount
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Payment Status
                                             </th>
                                             <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                             <tr>
                                                  <td
                                                       colSpan="10"
                                                       className="px-4 py-8 text-center">
                                                       <div className="flex justify-center">
                                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : billings.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="10"
                                                       className="px-4 py-8 text-center text-gray-500">
                                                       No billings found
                                                  </td>
                                             </tr>
                                        ) : (
                                             billings.map((billing, index) => {
                                                  const billingIdentifier = billing._id || billing.email || billing.projectName
                                                  const isManaging = managingBillings.has(billingIdentifier)
                                                  const isChanging = changingPaymentMethod.has(billingIdentifier)

                                                  return (
                                                       <TableRow
                                                            key={billing._id || index}
                                                            billing={billing}
                                                            onManageBilling={handleManageBilling}
                                                            isLoadingManage={isManaging}
                                                            onPaymentMethodChange={handlePaymentMethodChange}
                                                            isChangingPaymentMethod={isChanging}
                                                       />
                                                  )
                                             })
                                        )}
                                   </tbody>
                              </table>
                         </div>

                         {/* Pagination */}
                         <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4 border-t">
                              <div className="text-sm text-gray-500">
                                   Showing {(pagination.currentPage - 1) * pagination.itemsPerPage + 1} to{' '}
                                   {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of {pagination.totalItems}{' '}
                                   results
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

               {/* Payment Method Change Modal */}
               <PaymentMethodChangeModal
                    open={showPaymentChangeModal}
                    onClose={() => {
                         setShowPaymentChangeModal(false)
                         setSelectedBilling(null)
                    }}
                    billing={selectedBilling}
                    onConfirm={handleConfirmPaymentMethodChange}
                    isLoading={
                         selectedBilling && changingPaymentMethod.has(selectedBilling._id || selectedBilling.email || selectedBilling.projectName)
                    }
               />
          </div>
     )
}

export default BillingList
