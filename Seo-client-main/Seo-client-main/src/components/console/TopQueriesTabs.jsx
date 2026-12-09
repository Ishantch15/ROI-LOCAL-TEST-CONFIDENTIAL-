import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
     Pagination,
     PaginationContent,
     PaginationEllipsis,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious
} from '@/components/ui/pagination'
import { Search, CheckCircle, X, TrendingUp, TrendingDown, Minus, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const TopQueriesTab = ({ projectId, targetKeywords = [], dateRange, compareRange, isCompareEnabled, onTokenExpired }) => {
     const { api } = useAuth()
     const [queriesData, setQueriesData] = useState(null)
     const [isLoading, setIsLoading] = useState(true)
     const [currentPage, setCurrentPage] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(25)
     const [sortBy, setSortBy] = useState('clicks')
     const [sortOrder, setSortOrder] = useState('desc')

     // Ensure targetKeywords is always an array
     const safeTargetKeywords = Array.isArray(targetKeywords) ? targetKeywords : []

     // Check if a query exists as a target keyword
     const findTargetKeyword = (query) => {
          if (!query || !safeTargetKeywords || !Array.isArray(safeTargetKeywords)) return null

          return safeTargetKeywords.find((tk) => {
               if (!tk || typeof tk !== 'object') return false
               if (!tk.name || typeof tk.name !== 'string') return false
               if (typeof query !== 'string') return false

               return tk.name.toLowerCase() === query.toLowerCase()
          })
     }

     // Helper function to check if error is token expiration
     const isTokenExpiredError = (error) => {
          const errorMessage = error.response?.data?.message?.toLowerCase() || ''
          return (
               error.response?.status === 401 &&
               (errorMessage.includes('connection_expired') ||
                    errorMessage.includes('connection has expired') ||
                    errorMessage.includes('reconnect') ||
                    errorMessage.includes('refresh token') ||
                    errorMessage.includes('token has expired') ||
                    errorMessage.includes('please reconnect your google account'))
          )
     }

     // Function to generate page numbers with ellipsis
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPagesCount = queriesData?.pagination?.totalPages || 1

          if (totalPagesCount <= maxVisiblePages + 2) {
               for (let i = 1; i <= totalPagesCount; i++) {
                    pageNumbers.push(i)
               }
          } else {
               pageNumbers.push(1)
               if (currentPage <= maxVisiblePages - 2) {
                    for (let i = 2; i < maxVisiblePages + 1; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               } else if (currentPage >= totalPagesCount - (maxVisiblePages - 1)) {
                    pageNumbers.push('ellipsis')
                    for (let i = totalPagesCount - maxVisiblePages + 1; i < totalPagesCount; i++) {
                         pageNumbers.push(i)
                    }
               } else {
                    pageNumbers.push('ellipsis')
                    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                         pageNumbers.push(i)
                    }
                    pageNumbers.push('ellipsis')
               }
               pageNumbers.push(totalPagesCount)
          }
          return pageNumbers
     }

     // Fetch top queries data
     const fetchTopQueries = async () => {
          if (!projectId || !dateRange?.startDate || !dateRange?.endDate) return

          try {
               setIsLoading(true)

               // Prepare API parameters
               const params = {
                    startDate: dateRange.startDate,
                    endDate: dateRange.endDate,
                    page: currentPage,
                    limit: itemsPerPage,
                    sortBy,
                    sortOrder
               }

               // Add comparison dates if compare is enabled
               if (isCompareEnabled && compareRange) {
                    params.compareStartDate = compareRange.startDate
                    params.compareEndDate = compareRange.endDate
               }

               const response = await api.get(`/api/v1/google/console/top-queries/${projectId}`, { params })

               if (response.status === 200) {
                    setQueriesData(response.data.data)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    if (onTokenExpired) onTokenExpired()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch top queries data')
               }
          } finally {
               setIsLoading(false)
          }
     }

     // Effect to fetch data when dependencies change
     useEffect(() => {
          fetchTopQueries()
     }, [projectId, dateRange, compareRange, isCompareEnabled, currentPage, itemsPerPage, sortBy, sortOrder])

     // Reset to first page when filters change
     useEffect(() => {
          setCurrentPage(1)
     }, [dateRange, compareRange, isCompareEnabled, sortBy, sortOrder])

     // Handle page change
     const handlePageChange = (page) => {
          setCurrentPage(page)
     }

     // Handle items per page change
     const handleItemsPerPageChange = (newItemsPerPage) => {
          setItemsPerPage(Number.parseInt(newItemsPerPage))
          setCurrentPage(1) // Reset to first page when changing items per page
     }

     // Calculate percentage change
     const calculateChange = (current, previous) => {
          if (!previous || previous === 0) {
               return current > 0 ? 100 : 0
          }
          return ((current - previous) / previous) * 100
     }

     // Get trend icon based on change and metric type
     const getTrendIcon = (change, isPosition = false) => {
          const threshold = 0.1 // Consider changes less than 0.1% as no change

          if (Math.abs(change) < threshold) {
               return <Minus className="h-4 w-4 text-gray-400" />
          }

          // For position, lower is better, so we invert the logic
          if (isPosition) {
               return change > 0 ? <TrendingDown className="h-4 w-4 text-red-500" /> : <TrendingUp className="h-4 w-4 text-green-500" />
          } else {
               return change > 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />
          }
     }

     // Get sort icon for column headers
     const getSortIcon = (columnKey) => {
          if (sortBy !== columnKey) {
               return <ArrowUpDown className="h-4 w-4 text-gray-400" />
          }
          return sortOrder === 'asc' ? <ArrowUp className="h-4 w-4 text-blue-500" /> : <ArrowDown className="h-4 w-4 text-blue-500" />
     }

     // Handle sort change
     const handleSort = (columnKey) => {
          if (sortBy === columnKey) {
               setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
          } else {
               setSortBy(columnKey)
               setSortOrder('desc')
          }
     }

     // Enhanced queries with comparison data
     const queriesWithComparison =
          queriesData?.queries?.map((query) => {
               const comparisonQuery = queriesData?.comparisonData?.queriesMap?.[query.query]
               if (!comparisonQuery) return { ...query, hasComparison: false }

               return {
                    ...query,
                    hasComparison: true,
                    comparison: comparisonQuery,
                    changes: {
                         clicks: calculateChange(query.clicks, comparisonQuery.clicks),
                         impressions: calculateChange(query.impressions, comparisonQuery.impressions),
                         ctr: calculateChange(query.ctr, comparisonQuery.ctr),
                         position: calculateChange(query.position, comparisonQuery.position)
                    }
               }
          }) || []

     if (isLoading) {
          return (
               <div className="mt-0">
                    <div className="mb-6">
                         <h3 className="text-lg font-semibold text-gray-900 mb-2">Top Search Queries</h3>
                         <p className="text-gray-600">Loading query data...</p>
                    </div>
                    <div className="flex items-center justify-center h-64 text-gray-500 bg-gray-50 rounded-lg">
                         <Search className="h-8 w-8 mx-auto mb-2 text-gray-400 animate-pulse" />
                    </div>
               </div>
          )
     }

     return (
          <div className="mt-0">
               <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Top Search Queries</h3>
                    <p className="text-gray-600">
                         Keywords that trigger your site in search results
                         {isCompareEnabled && queriesData?.comparisonData && (
                              <span className="ml-1 text-orange-600">with comparison to previous period</span>
                         )}
                    </p>
               </div>

               {/* Controls */}
               <div>
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                         <div className="flex items-center">
                              <h4 className="text-lg font-medium mr-2">Query Results</h4>
                              <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">
                                   {queriesData?.pagination?.totalItems || queriesWithComparison.length} found
                              </div>
                         </div>
                         <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground whitespace-nowrap">Rows per page:</span>
                              <Select
                                   value={itemsPerPage.toString()}
                                   onValueChange={handleItemsPerPageChange}>
                                   <SelectTrigger className="w-[100px]">
                                        <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                        <SelectItem value="10">10 rows</SelectItem>
                                        <SelectItem value="25">25 rows</SelectItem>
                                        <SelectItem value="50">50 rows</SelectItem>
                                        <SelectItem value="100">100 rows</SelectItem>
                                   </SelectContent>
                              </Select>
                         </div>
                    </div>
               </div>

               {queriesWithComparison.length > 0 ? (
                    <>
                         <div className="overflow-x-auto rounded-lg border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 shadow-sm">
                              <Table>
                                   <TableHeader>
                                        <TableRow className="bg-slate-50/80 hover:bg-slate-50 border-b border-slate-200">
                                             <TableHead className="font-bold text-slate-700 py-4 px-6 text-sm tracking-wide">Query</TableHead>
                                             <TableHead
                                                  className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide cursor-pointer hover:bg-slate-100 transition-colors"
                                                  onClick={() => handleSort('clicks')}>
                                                  <div className="flex items-center justify-end gap-1">
                                                       Clicks
                                                       {getSortIcon('clicks')}
                                                  </div>
                                                  {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                             </TableHead>
                                             <TableHead
                                                  className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide cursor-pointer hover:bg-slate-100 transition-colors"
                                                  onClick={() => handleSort('impressions')}>
                                                  <div className="flex items-center justify-end gap-1">
                                                       Impressions
                                                       {getSortIcon('impressions')}
                                                  </div>
                                                  {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                             </TableHead>
                                             <TableHead
                                                  className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide cursor-pointer hover:bg-slate-100 transition-colors"
                                                  onClick={() => handleSort('ctr')}>
                                                  <div className="flex items-center justify-end gap-1">
                                                       CTR
                                                       {getSortIcon('ctr')}
                                                  </div>
                                                  {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                             </TableHead>
                                             <TableHead
                                                  className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide cursor-pointer hover:bg-slate-100 transition-colors"
                                                  onClick={() => handleSort('position')}>
                                                  <div className="flex items-center justify-end gap-1">
                                                       Avg. Position
                                                       {getSortIcon('position')}
                                                  </div>
                                                  {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                             </TableHead>
                                             <TableHead className="text-center font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">
                                                  Target Keyword
                                             </TableHead>
                                        </TableRow>
                                   </TableHeader>
                                   <TableBody>
                                        {queriesWithComparison.map((query, index) => {
                                             const targetKeyword = findTargetKeyword(query.query)
                                             const isTargetKeyword = !!targetKeyword

                                             return (
                                                  <TableRow
                                                       key={index}
                                                       className="hover:bg-blue-50/50 transition-colors duration-200 border-b border-slate-100 group">
                                                       <TableCell className="py-4 px-6">
                                                            <span className="font-semibold text-slate-800 text-sm">{query.query || 'N/A'}</span>
                                                       </TableCell>

                                                       <TableCell className="text-right py-4 px-4">
                                                            <div className="font-bold text-slate-800 text-sm">{query.clicks.toLocaleString()}</div>
                                                            {isCompareEnabled && query.hasComparison && (
                                                                 <div className="flex items-center justify-end gap-1 mt-1">
                                                                      {getTrendIcon(query.changes.clicks)}
                                                                      <span
                                                                           className={`text-xs ${query.changes.clicks >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                           {query.changes.clicks >= 0 ? '+' : ''}
                                                                           {query.changes.clicks.toFixed(1)}%
                                                                      </span>
                                                                 </div>
                                                            )}
                                                       </TableCell>

                                                       <TableCell className="text-right py-4 px-4">
                                                            <div className="font-bold text-slate-800 text-sm">
                                                                 {query.impressions.toLocaleString()}
                                                            </div>
                                                            {isCompareEnabled && query.hasComparison && (
                                                                 <div className="flex items-center justify-end gap-1 mt-1">
                                                                      {getTrendIcon(query.changes.impressions)}
                                                                      <span
                                                                           className={`text-xs ${query.changes.impressions >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                           {query.changes.impressions >= 0 ? '+' : ''}
                                                                           {query.changes.impressions.toFixed(1)}%
                                                                      </span>
                                                                 </div>
                                                            )}
                                                       </TableCell>

                                                       <TableCell className="text-right py-4 px-4">
                                                            <div className="font-bold text-slate-800 text-sm">{(query.ctr * 100).toFixed(2)}%</div>
                                                            {isCompareEnabled && query.hasComparison && (
                                                                 <div className="flex items-center justify-end gap-1 mt-1">
                                                                      {getTrendIcon(query.changes.ctr)}
                                                                      <span
                                                                           className={`text-xs ${query.changes.ctr >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                           {query.changes.ctr >= 0 ? '+' : ''}
                                                                           {query.changes.ctr.toFixed(1)}%
                                                                      </span>
                                                                 </div>
                                                            )}
                                                       </TableCell>

                                                       <TableCell className="text-right py-4 px-4">
                                                            <div className="font-bold text-slate-800 text-sm">{query.position.toFixed(1)}</div>
                                                            {isCompareEnabled && query.hasComparison && (
                                                                 <div className="flex items-center justify-end gap-1 mt-1">
                                                                      {getTrendIcon(query.changes.position, true)}
                                                                      <span
                                                                           className={`text-xs ${query.changes.position <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                           {query.changes.position <= 0 ? '' : '+'}
                                                                           {query.changes.position.toFixed(1)}%
                                                                      </span>
                                                                 </div>
                                                            )}
                                                       </TableCell>

                                                       <TableCell className="text-center py-4 px-4">
                                                            <div className="flex items-center justify-center">
                                                                 {isTargetKeyword ? (
                                                                      <CheckCircle className="h-5 w-5 text-green-500" />
                                                                 ) : (
                                                                      <X className="h-5 w-5 text-red-500" />
                                                                 )}
                                                            </div>
                                                       </TableCell>
                                                  </TableRow>
                                             )
                                        })}
                                   </TableBody>
                              </Table>

                              {/* Comparison legend */}
                              {isCompareEnabled && queriesData?.comparisonData && (
                                   <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                                        <div className="flex items-center gap-6 text-xs text-gray-600">
                                             <div className="flex items-center gap-2">
                                                  <TrendingUp className="h-3 w-3 text-green-500" />
                                                  <span>Improvement</span>
                                             </div>
                                             <div className="flex items-center gap-2">
                                                  <TrendingDown className="h-3 w-3 text-red-500" />
                                                  <span>Decline</span>
                                             </div>
                                             <div className="flex items-center gap-2">
                                                  <Minus className="h-3 w-3 text-gray-400" />
                                                  <span>No significant change</span>
                                             </div>
                                             <span className="text-gray-500">* For position: lower is better</span>
                                        </div>
                                   </div>
                              )}
                         </div>

                         {/* Enhanced Pagination */}
                         {queriesData?.pagination && queriesData.pagination.totalPages > 1 && (
                              <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <div>
                                             <span>
                                                  Page {currentPage} of {queriesData.pagination.totalPages}
                                             </span>
                                        </div>
                                   </div>

                                   <div className="flex items-center space-x-6">
                                        <Pagination>
                                             <PaginationContent>
                                                  <PaginationItem>
                                                       <PaginationPrevious
                                                            onClick={() => handlePageChange(currentPage - 1)}
                                                            disabled={!queriesData.pagination.hasPreviousPage}
                                                            className={
                                                                 !queriesData.pagination.hasPreviousPage ? 'pointer-events-none opacity-50' : ''
                                                            }
                                                       />
                                                  </PaginationItem>

                                                  {getPageNumbers().map((pageNum, idx) => (
                                                       <PaginationItem key={idx}>
                                                            {pageNum === 'ellipsis' ? (
                                                                 <PaginationEllipsis />
                                                            ) : (
                                                                 <PaginationLink
                                                                      onClick={() => handlePageChange(pageNum)}
                                                                      isActive={currentPage === pageNum}>
                                                                      {pageNum}
                                                                 </PaginationLink>
                                                            )}
                                                       </PaginationItem>
                                                  ))}

                                                  <PaginationItem>
                                                       <PaginationNext
                                                            onClick={() => handlePageChange(currentPage + 1)}
                                                            disabled={!queriesData.pagination.hasNextPage}
                                                            className={!queriesData.pagination.hasNextPage ? 'pointer-events-none opacity-50' : ''}
                                                       />
                                                  </PaginationItem>
                                             </PaginationContent>
                                        </Pagination>
                                   </div>
                              </div>
                         )}
                    </>
               ) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                         <Search className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                         <p>No query data available</p>
                    </div>
               )}
          </div>
     )
}

export default TopQueriesTab
