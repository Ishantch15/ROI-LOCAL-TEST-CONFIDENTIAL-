import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, ExternalLink, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
     Pagination,
     PaginationContent,
     PaginationEllipsis,
     PaginationItem,
     PaginationLink,
     PaginationNext,
     PaginationPrevious
} from '@/components/ui/pagination'
import { useAuth } from '@/context/AuthContext'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function TopPagesTab({ projectId, dateRange, compareRange, isCompareEnabled, onTokenExpired }) {
     const { api } = useAuth()
     const [pagesData, setPagesData] = useState(null)
     const [isLoading, setIsLoading] = useState(false)
     const [currentPage, setCurrentPage] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(25)
     const [sortBy, setSortBy] = useState('clicks')
     const [sortOrder, setSortOrder] = useState('desc')

     // Function to check if error is token expiration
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

     // Function to generate page numbers with ellipsis (same as TopQueriesTab)
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPagesCount = pagesData?.pagination?.totalPages || 1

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

     // Fetch pages data
     const fetchPagesData = async (page = currentPage, newSortBy = sortBy, newSortOrder = sortOrder) => {
          if (!projectId || !dateRange?.startDate || !dateRange?.endDate) return

          setIsLoading(true)
          try {
               const params = {
                    startDate: dateRange.startDate,
                    endDate: dateRange.endDate,
                    page,
                    limit: itemsPerPage,
                    sortBy: newSortBy,
                    sortOrder: newSortOrder
               }

               if (isCompareEnabled && compareRange) {
                    params.compareStartDate = compareRange.startDate
                    params.compareEndDate = compareRange.endDate
               }

               const response = await api.get(`/api/v1/google/console/top-pages/${projectId}`, { params })

               if (response.status === 200) {
                    setPagesData(response.data.data)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    onTokenExpired()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch pages data')
               }
          } finally {
               setIsLoading(false)
          }
     }

     // Load data when component mounts or dependencies change
     useEffect(() => {
          fetchPagesData()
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

     // Handle sorting
     const handleSort = (field) => {
          if (sortBy === field) {
               setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
          } else {
               setSortBy(field)
               setSortOrder('desc')
          }
     }

     // Get sort icon
     const getSortIcon = (field) => {
          if (sortBy !== field) {
               return <ArrowUpDown className="h-3 w-3 text-gray-400" />
          }
          return sortOrder === 'desc' ? <ChevronDown className="h-3 w-3 text-blue-600" /> : <ChevronUp className="h-3 w-3 text-blue-600" />
     }

     // Calculate percentage change for comparison
     const calculatePercentageChange = (current, previous) => {
          if (!previous || previous === 0) return current > 0 ? 100 : 0
          return ((current - previous) / previous) * 100
     }

     return (
          <div className="mt-0">
               <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Top Pages</h3>
                    <p className="text-gray-600">
                         Your most visible pages in search results
                         {isCompareEnabled && pagesData?.comparisonData && (
                              <span className="ml-1 text-orange-600">with comparison to previous period</span>
                         )}
                    </p>
               </div>

               {/* Controls */}
               <div>
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
                         <div className="flex items-center">
                              <h4 className="text-lg font-medium mr-2">Page Results</h4>
                              <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">
                                   {pagesData?.pagination?.totalItems || pagesData?.pages?.length || 0} found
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

               {isLoading ? (
                    <div className="overflow-x-auto rounded-lg border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 shadow-sm">
                         <div className="overflow-x-auto">
                              <Table className="table-fixed w-full min-w-[800px]">
                                   <TableHeader>
                                        <TableRow className="bg-slate-50/80 hover:bg-slate-50 border-b border-slate-200">
                                             <TableHead className="font-bold text-slate-700 py-4 px-6 text-sm tracking-wide w-80">Page URL</TableHead>
                                             <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-24">
                                                  Clicks
                                             </TableHead>
                                             <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-28">
                                                  Impressions
                                             </TableHead>
                                             <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-20">
                                                  CTR
                                             </TableHead>
                                             <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-24">
                                                  Position
                                             </TableHead>
                                             <TableHead className="w-12 py-4 px-4"></TableHead>
                                        </TableRow>
                                   </TableHeader>
                                   <TableBody>
                                        {[...Array(10)].map((_, index) => (
                                             <TableRow
                                                  key={index}
                                                  className="border-b border-slate-100">
                                                  <TableCell className="py-4 px-6 w-80">
                                                       <div className="space-y-2">
                                                            <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-full"></div>
                                                            <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-3/4"></div>
                                                       </div>
                                                  </TableCell>
                                                  <TableCell className="text-right py-4 px-4 w-24">
                                                       <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-full"></div>
                                                  </TableCell>
                                                  <TableCell className="text-right py-4 px-4 w-28">
                                                       <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-full"></div>
                                                  </TableCell>
                                                  <TableCell className="text-right py-4 px-4 w-20">
                                                       <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-full"></div>
                                                  </TableCell>
                                                  <TableCell className="text-right py-4 px-4 w-24">
                                                       <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse w-full"></div>
                                                  </TableCell>
                                                  <TableCell className="py-4 px-4 w-12">
                                                       <div className="h-4 w-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse"></div>
                                                  </TableCell>
                                             </TableRow>
                                        ))}
                                   </TableBody>
                              </Table>
                         </div>
                    </div>
               ) : pagesData?.pages && pagesData.pages.length > 0 ? (
                    <>
                         <div className="overflow-hidden rounded-lg border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 shadow-sm">
                              <div className="overflow-x-auto">
                                   <Table className="table-fixed w-full min-w-[800px]">
                                        <TableHeader>
                                             <TableRow className="bg-slate-50/80 hover:bg-slate-50 border-b border-slate-200">
                                                  <TableHead className="font-bold text-slate-700 py-4 px-6 text-sm tracking-wide w-80">
                                                       Page URL
                                                  </TableHead>
                                                  <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-24">
                                                       <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleSort('clicks')}
                                                            className="font-bold text-slate-700 hover:text-blue-600 hover:bg-transparent p-0 h-auto gap-1">
                                                            Clicks {getSortIcon('clicks')}
                                                       </Button>
                                                       {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                                  </TableHead>
                                                  <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-28">
                                                       <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleSort('impressions')}
                                                            className="font-bold text-slate-700 hover:text-blue-600 hover:bg-transparent p-0 h-auto gap-1">
                                                            Impressions {getSortIcon('impressions')}
                                                       </Button>
                                                       {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                                  </TableHead>
                                                  <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-20">
                                                       <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleSort('ctr')}
                                                            className="font-bold text-slate-700 hover:text-blue-600 hover:bg-transparent p-0 h-auto gap-1">
                                                            CTR {getSortIcon('ctr')}
                                                       </Button>
                                                       {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                                  </TableHead>
                                                  <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide w-24">
                                                       <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleSort('position')}
                                                            className="font-bold text-slate-700 hover:text-blue-600 hover:bg-transparent p-0 h-auto gap-1">
                                                            Position {getSortIcon('position')}
                                                       </Button>
                                                       {isCompareEnabled && <span className="block text-xs font-normal text-gray-500">Change</span>}
                                                  </TableHead>
                                                  <TableHead className="w-12 py-4 px-4"></TableHead>
                                             </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                             {pagesData.pages.map((page, index) => {
                                                  const url = page.page || ''
                                                  const shortUrl = url.replace(/^https?:\/\/[^/]+/, '') || '/'

                                                  // Get comparison data if available
                                                  const comparisonData = pagesData.comparisonData?.pagesMap?.[page.page]
                                                  const hasComparison = isCompareEnabled && comparisonData

                                                  return (
                                                       <TableRow
                                                            key={index}
                                                            className="hover:bg-blue-50/50 transition-colors duration-200 border-b border-slate-100 group">
                                                            <TableCell className="py-4 px-6 w-80">
                                                                 <div className="break-words text-wrap">
                                                                      <span
                                                                           className="font-semibold text-slate-800 text-sm leading-5"
                                                                           title={url}>
                                                                           {shortUrl}
                                                                      </span>
                                                                 </div>
                                                            </TableCell>
                                                            <TableCell className="text-right py-4 px-4 w-24">
                                                                 <div className="font-bold text-slate-800 text-sm">
                                                                      {page.clicks.toLocaleString()}
                                                                 </div>
                                                                 {hasComparison && (
                                                                      <div
                                                                           className={`text-xs font-medium mt-1 ${
                                                                                calculatePercentageChange(page.clicks, comparisonData.clicks) >= 0
                                                                                     ? 'text-green-600'
                                                                                     : 'text-red-600'
                                                                           }`}>
                                                                           {calculatePercentageChange(page.clicks, comparisonData.clicks) >= 0
                                                                                ? '+'
                                                                                : ''}
                                                                           {calculatePercentageChange(page.clicks, comparisonData.clicks).toFixed(1)}%
                                                                      </div>
                                                                 )}
                                                            </TableCell>
                                                            <TableCell className="text-right py-4 px-4 w-28">
                                                                 <div className="font-bold text-slate-800 text-sm">
                                                                      {page.impressions.toLocaleString()}
                                                                 </div>
                                                                 {hasComparison && (
                                                                      <div
                                                                           className={`text-xs font-medium mt-1 ${
                                                                                calculatePercentageChange(
                                                                                     page.impressions,
                                                                                     comparisonData.impressions
                                                                                ) >= 0
                                                                                     ? 'text-green-600'
                                                                                     : 'text-red-600'
                                                                           }`}>
                                                                           {calculatePercentageChange(page.impressions, comparisonData.impressions) >=
                                                                           0
                                                                                ? '+'
                                                                                : ''}
                                                                           {calculatePercentageChange(
                                                                                page.impressions,
                                                                                comparisonData.impressions
                                                                           ).toFixed(1)}
                                                                           %
                                                                      </div>
                                                                 )}
                                                            </TableCell>
                                                            <TableCell className="text-right py-4 px-4 w-20">
                                                                 <div className="font-bold text-slate-800 text-sm">
                                                                      {(page.ctr * 100).toFixed(2)}%
                                                                 </div>
                                                                 {hasComparison && (
                                                                      <div
                                                                           className={`text-xs font-medium mt-1 ${
                                                                                calculatePercentageChange(page.ctr, comparisonData.ctr) >= 0
                                                                                     ? 'text-green-600'
                                                                                     : 'text-red-600'
                                                                           }`}>
                                                                           {calculatePercentageChange(page.ctr, comparisonData.ctr) >= 0 ? '+' : ''}
                                                                           {calculatePercentageChange(page.ctr, comparisonData.ctr).toFixed(1)}%
                                                                      </div>
                                                                 )}
                                                            </TableCell>
                                                            <TableCell className="text-right py-4 px-4 w-24">
                                                                 <div className="font-bold text-slate-800 text-sm">{page.position.toFixed(1)}</div>
                                                                 {hasComparison && (
                                                                      <div
                                                                           className={`text-xs font-medium mt-1 ${
                                                                                calculatePercentageChange(page.position, comparisonData.position) <= 0
                                                                                     ? 'text-green-600'
                                                                                     : 'text-red-600'
                                                                           }`}>
                                                                           {calculatePercentageChange(page.position, comparisonData.position) <= 0
                                                                                ? ''
                                                                                : '+'}
                                                                           {calculatePercentageChange(page.position, comparisonData.position).toFixed(
                                                                                1
                                                                           )}
                                                                           %
                                                                      </div>
                                                                 )}
                                                            </TableCell>
                                                            <TableCell className="py-4 px-4 w-12">
                                                                 <a
                                                                      href={url}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-gray-400 hover:text-blue-500 transition-colors">
                                                                      <ExternalLink className="h-4 w-4" />
                                                                 </a>
                                                            </TableCell>
                                                       </TableRow>
                                                  )
                                             })}
                                        </TableBody>
                                   </Table>
                              </div>
                         </div>

                         {/* Enhanced Pagination */}
                         {pagesData?.pagination && pagesData.pagination.totalPages > 1 && (
                              <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <div>
                                             <span>
                                                  Page {currentPage} of {pagesData.pagination.totalPages}
                                             </span>
                                        </div>
                                   </div>

                                   <div className="flex items-center space-x-6">
                                        <Pagination>
                                             <PaginationContent>
                                                  <PaginationItem>
                                                       <PaginationPrevious
                                                            onClick={() => handlePageChange(currentPage - 1)}
                                                            disabled={!pagesData.pagination.hasPreviousPage}
                                                            className={!pagesData.pagination.hasPreviousPage ? 'pointer-events-none opacity-50' : ''}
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
                                                            disabled={!pagesData.pagination.hasNextPage}
                                                            className={!pagesData.pagination.hasNextPage ? 'pointer-events-none opacity-50' : ''}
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
                         <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                         <p>No page data available for the selected date range</p>
                         <p className="text-xs text-gray-400 mt-1">Try adjusting your date range or check back later</p>
                    </div>
               )}
          </div>
     )
}
