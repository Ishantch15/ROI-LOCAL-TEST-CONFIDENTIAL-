import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronDown, ChevronUp, X, Check, Plus, Target, Edit, Trash2, Upload, Link } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ImportKeywordsModal from './importKeywordsModel'

const OnPage = () => {
     const params = useParams()
     const projectId = params?.projectId || params?.id // Handle different param names

     const [keywords, setKeywords] = useState([])
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [debugInfo, setDebugInfo] = useState(null)

     // Pagination state
     const [currentPage, setCurrentPage] = useState(1)
     const [totalPages, setTotalPages] = useState(1)
     const [itemsPerPage, setItemsPerPage] = useState(10)

     // Table controls
     const [showCreateKeyword, setShowCreateKeyword] = useState(false)
     const [showImportKeywords, setShowImportKeywords] = useState(false)
     const [selectedRows, setSelectedRows] = useState([])
     const [selectAll, setSelectAll] = useState(false)
     const [sortField, setSortField] = useState(null)
     const [sortDirection, setSortDirection] = useState('asc')
     const [formData, setFormData] = useState({
          name: '',
          url: '',
          volume: '',
          position: ''
     })
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [formError, setFormError] = useState('')
     const [loadingAction, setLoadingAction] = useState(null)

     // Edit mode state
     const [editingKeyword, setEditingKeyword] = useState(null)
     const [showEditKeyword, setShowEditKeyword] = useState(false)

     // Delete confirmation dialog state
     const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
     const [keywordToDelete, setKeywordToDelete] = useState(null)

     // Use the auth context
     const { api, user, hasPermission } = useAuth()

     // Check if user can manage target keywords (CUD operations)
     const canManageKeywords = hasPermission('manage_projects')

     // Fetch target keywords for the project
     useEffect(() => {
          const fetchTargetKeywords = async () => {
               if (!projectId) {
                    setKeywords([])
                    setLoading(false)
                    setError('Project ID not found in URL')
                    return
               }

               try {
                    setLoading(true)
                    const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)

                    if (response.data.success) {
                         setKeywords(response.data.data.targetKeywords || [])
                         setError(null)
                    } else {
                         setError(response.data.message || 'Failed to fetch target keywords')
                         toast.error(response.data.message || 'Failed to fetch target keywords')
                    }
               } catch (err) {
                    // Only set error if it's not a 404 (no data)
                    if (err.response && err.response.status !== 404) {
                         setError(err.message || 'An error occurred while fetching target keywords')
                         toast.error(err.response?.data?.message || 'Failed to fetch target keywords')

                         // If we get HTML instead of JSON, capture it for debugging
                         if (err.response && !err.response.headers?.['content-type']?.includes('application/json')) {
                              const text = err.response.data
                              const preview = typeof text === 'string' ? text.substring(0, 100) : 'Non-text response'
                              setDebugInfo({
                                   contentType: err.response.headers?.['content-type'],
                                   responsePreview: preview
                              })
                         }
                    } else {
                         // 404 means no keywords yet, which is okay
                         setKeywords([])
                         setError(null)
                    }
               } finally {
                    setLoading(false)
               }
          }

          if (user && projectId) {
               fetchTargetKeywords()
               // Reset selected rows
               setSelectedRows([])
               setSelectAll(false)
          } else {
               setKeywords([])
               setLoading(false)
          }
     }, [api, user, projectId])

     const handleCreateKeyword = async (e) => {
          e.preventDefault()

          // Check permissions
          if (!canManageKeywords) {
               toast.error('You do not have permission to create keywords')
               return
          }

          // Validate required fields
          if (!formData.name || !formData.position) {
               setFormError('Please fill in keyword name and position')
               return
          }

          if (!projectId) {
               setFormError('Project ID not found')
               return
          }

          try {
               setIsSubmitting(true)
               setFormError('')

               const response = await api.post(`/api/v1/admin/projects/${projectId}/target-keywords`, {
                    keywords: [
                         {
                              name: formData.name,
                              url: formData.url,
                              volume: formData.volume ? parseInt(formData.volume) : undefined,
                              position: parseInt(formData.position)
                         }
                    ]
               })

               if (response.data.success) {
                    toast.success(response.data.message || 'Keyword added successfully!')

                    // Refresh keywords
                    refreshKeywords()
               } else {
                    throw new Error(response.data.message || 'Failed to create keyword')
               }

               // Close the form and reset it
               setShowCreateKeyword(false)
               setFormData({
                    name: '',
                    url: '',
                    volume: '',
                    position: ''
               })
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while processing the keyword'
               setFormError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setIsSubmitting(false)
          }
     }
     const handleEditKeyword = async (e) => {
          e.preventDefault()

          // Check permissions
          if (!canManageKeywords) {
               toast.error('You do not have permission to edit keywords')
               return
          }

          if (!editingKeyword) return

          // Validate required fields
          if (!formData.name || !formData.position) {
               setFormError('Please fill in keyword name and position')
               return
          }

          try {
               setIsSubmitting(true)
               setFormError('')

               // Send flat object, not wrapped in keywords array
               const response = await api.put(`/api/v1/admin/projects/${projectId}/target-keywords`, {
                    name: formData.name,
                    position: parseInt(formData.position),
                    volume: formData.volume ? parseInt(formData.volume) : undefined,
                    url: formData.url || undefined // Make sure URL is included
               })

               if (response.data.success) {
                    toast.success('Keyword updated successfully!')

                    // Refresh keywords
                    refreshKeywords()

                    // Close the form and reset it
                    setShowEditKeyword(false)
                    setEditingKeyword(null)
                    setFormData({
                         name: '',
                         url: '',
                         volume: '',
                         position: ''
                    })
               } else {
                    throw new Error(response.data.message || 'Failed to update keyword')
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while updating the keyword'
               setFormError(errorMessage)
               toast.error(errorMessage)
          } finally {
               setIsSubmitting(false)
          }
     }

     const handleDeleteKeyword = async () => {
          // Check permissions
          if (!canManageKeywords) {
               toast.error('You do not have permission to delete keywords')
               setDeleteDialogOpen(false)
               setKeywordToDelete(null)
               return
          }

          if (!keywordToDelete) return

          try {
               setLoadingAction(`delete-${keywordToDelete.name}`)

               const response = await api.delete(`/api/v1/admin/projects/${projectId}/target-keywords`, {
                    data: { name: keywordToDelete.name }
               })

               if (response.data.success) {
                    toast.success('Keyword deleted successfully!')

                    // Refresh keywords
                    refreshKeywords()
               } else {
                    throw new Error(response.data.message || 'Failed to delete keyword')
               }
          } catch (err) {
               const errorMessage = err.response?.data?.message || err.message || 'An error occurred while deleting the keyword'
               toast.error(errorMessage)
          } finally {
               setLoadingAction(null)
               setDeleteDialogOpen(false)
               setKeywordToDelete(null)
          }
     }

     const openDeleteDialog = (keyword) => {
          // Check permissions before opening dialog
          if (!canManageKeywords) {
               toast.error('You do not have permission to delete keywords')
               return
          }
          setKeywordToDelete(keyword)
          setDeleteDialogOpen(true)
     }

     // Function to refresh keywords
     const refreshKeywords = async () => {
          if (!projectId) return

          try {
               setLoading(true)
               const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)

               if (response.data.success) {
                    setKeywords(response.data.data.targetKeywords || [])
                    setError(null)
               } else {
                    toast.error(response.data.message || 'Failed to refresh keywords')
               }
          } catch (err) {
               if (err.response && err.response.status !== 404) {
                    toast.error(err.response?.data?.message || 'Failed to refresh keywords')
               } else {
                    setKeywords([])
                    setError(null)
               }
          } finally {
               setLoading(false)
          }
     }

     const handleInputChange = (e) => {
          const { name, value } = e.target
          setFormData({
               ...formData,
               [name]: value
          })

          // Clear error when user makes changes
          if (formError) {
               setFormError('')
          }
     }

     const handleSort = (field) => {
          if (sortField === field) {
               setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
          } else {
               setSortField(field)
               setSortDirection('asc')
          }
     }

     const renderSortIcon = (field) => {
          if (sortField !== field) return null
          return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />
     }

     const handleRowSelect = (keywordName) => {
          // Only allow row selection if user can manage keywords
          if (!canManageKeywords) return

          if (selectedRows.includes(keywordName)) {
               setSelectedRows(selectedRows.filter((name) => name !== keywordName))
               if (selectAll) setSelectAll(false)
          } else {
               setSelectedRows([...selectedRows, keywordName])
               if (selectedRows.length + 1 === keywords.length) setSelectAll(true)
          }
     }

     const handleSelectAll = () => {
          // Only allow select all if user can manage keywords
          if (!canManageKeywords) return

          setSelectAll(!selectAll)
          if (!selectAll) {
               setSelectedRows(keywords.map((keyword) => keyword.name))
          } else {
               setSelectedRows([])
          }
     }

     const handleEditClick = (keyword) => {
          // Check permissions before opening edit form
          if (!canManageKeywords) {
               toast.error('You do not have permission to edit keywords')
               return
          }
          setEditingKeyword(keyword)
          setFormData({
               name: keyword.name,
               url: keyword.url || '',
               volume: keyword.volume || '',
               position: keyword.position || ''
          })
          setShowEditKeyword(true)
     }

     // Handle page change
     const handlePageChange = (page) => {
          if (page < 1 || page > totalPages || page === currentPage) return
          setCurrentPage(page)
     }

     // Handle items per page change
     const handleItemsPerPageChange = (value) => {
          const newItemsPerPage = Number(value)
          setItemsPerPage(newItemsPerPage)
          setCurrentPage(1) // Reset to first page when changing items per page
     }

     // Function to generate page numbers with ellipsis
     const getPageNumbers = () => {
          const pageNumbers = []
          const maxVisiblePages = 4
          const totalPagesCount = totalPages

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

     // Sort and paginate keywords
     const sortedKeywords = [...keywords].sort((a, b) => {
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

     // Update total pages when keywords change
     useEffect(() => {
          const newTotalPages = Math.ceil(keywords.length / itemsPerPage)
          setTotalPages(newTotalPages)

          // Reset to page 1 if current page is beyond new total pages
          if (currentPage > newTotalPages && newTotalPages > 0) {
               setCurrentPage(1)
          }
     }, [keywords.length, itemsPerPage, currentPage])

     // Get paginated keywords
     const startIndex = (currentPage - 1) * itemsPerPage
     const endIndex = startIndex + itemsPerPage
     const paginatedKeywords = sortedKeywords.slice(startIndex, endIndex)

     // Render table skeleton for loading state
     const renderTableSkeleton = () => {
          return (
               <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded mb-4 w-1/4"></div>
                    <div className="space-y-3">
                         {[...Array(5)].map((_, i) => (
                              <div
                                   key={i}
                                   className="grid grid-cols-7 gap-4">
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                                   <div className="h-10 bg-gray-200 rounded col-span-1"></div>
                              </div>
                         ))}
                    </div>
               </div>
          )
     }

     // Effect to prevent background scrolling when modals are open
     // Effect to prevent background scrolling when modals are open
     useEffect(() => {
          const isModalOpen = showCreateKeyword || showEditKeyword || showImportKeywords

          if (isModalOpen) {
               // Prevent body scroll
               document.body.style.overflow = 'hidden'
               // Also prevent scroll on html element
               document.documentElement.style.overflow = 'hidden'
               // Prevent scroll on the main container
               const mainContainer = document.querySelector('.max-w-\\[1500px\\]')
               if (mainContainer) {
                    mainContainer.style.overflow = 'hidden'
               }
          } else {
               document.body.style.overflow = 'auto'
               document.documentElement.style.overflow = 'auto'
               const mainContainer = document.querySelector('.max-w-\\[1500px\\]')
               if (mainContainer) {
                    mainContainer.style.overflow = 'visible'
               }
          }

          return () => {
               document.body.style.overflow = 'auto'
               document.documentElement.style.overflow = 'auto'
          }
     }, [showCreateKeyword, showEditKeyword, showImportKeywords])

     if (loading) {
          return (
               <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
                    {/* Header and Controls */}
                    <div className="border-b">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                              <div className="flex items-center mb-4 sm:mb-0">
                                   <h2 className="text-2xl font-semibold mr-2">Target Keywords</h2>
                                   <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">Loading...</div>
                              </div>
                              {canManageKeywords && (
                                   <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                                        <div className="flex items-center space-x-2">
                                             <button
                                                  disabled
                                                  className="flex items-center px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white">
                                                  <Upload
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Import Keywords
                                             </button>
                                             <button
                                                  disabled
                                                  className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white">
                                                  <Plus
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Add Target Keyword
                                             </button>
                                        </div>
                                   </div>
                              )}
                         </div>
                    </div>

                    {/* Table skeleton */}
                    {renderTableSkeleton()}
               </div>
          )
     }

     if (error) {
          return (
               <div className="bg-red-100 border border-red-200 rounded-lg p-5 text-center text-red-700">
                    <h3 className="font-semibold mb-2">Error Loading Target Keywords</h3>
                    <p className="mb-4">{error}</p>

                    {debugInfo && (
                         <div className="mb-4 text-left bg-white p-3 rounded-md text-xs overflow-auto max-h-40">
                              <p>
                                   <strong>Content-Type:</strong> {debugInfo.contentType || 'Not specified'}
                              </p>
                              <p>
                                   <strong>Response Preview:</strong>
                              </p>
                              <pre className="whitespace-pre-wrap break-all">{debugInfo.responsePreview}</pre>
                         </div>
                    )}

                    <div className="flex justify-center">
                         <button
                              onClick={() => window.location.reload()}
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors">
                              Try Again
                         </button>
                    </div>
               </div>
          )
     }

     return (
          <div className="relative">
               <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
                    {/* Header and Controls */}
                    <div className="border-b">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                              <div className="flex items-center mb-4 sm:mb-0">
                                   <h2 className="text-2xl font-semibold mr-2">Target Keywords</h2>
                                   <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{keywords.length} found</div>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                   <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground whitespace-nowrap">Rows per page:</span>
                                        <Select
                                             value={itemsPerPage.toString()}
                                             onValueChange={(value) => handleItemsPerPageChange(value)}>
                                             <SelectTrigger className="w-[100px]">
                                                  <SelectValue />
                                             </SelectTrigger>
                                             <SelectContent>
                                                  <SelectItem value="10">10 rows</SelectItem>
                                                  <SelectItem value="20">20 rows</SelectItem>
                                                  <SelectItem value="30">30 rows</SelectItem>
                                             </SelectContent>
                                        </Select>
                                   </div>
                                   {canManageKeywords && (
                                        <div className="flex items-center space-x-2">
                                             <button
                                                  onClick={() => {
                                                       if (!projectId) {
                                                            toast.error('Project ID not found')
                                                            return
                                                       }
                                                       setShowImportKeywords(true)
                                                  }}
                                                  className="flex items-center px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors">
                                                  <Upload
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Import Keywords
                                             </button>
                                             <button
                                                  onClick={() => {
                                                       if (!projectId) {
                                                            toast.error('Project ID not found')
                                                            return
                                                       }
                                                       setFormData({
                                                            name: '',
                                                            url: '',
                                                            volume: '',
                                                            position: ''
                                                       })
                                                       setShowCreateKeyword(true)
                                                  }}
                                                  className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white transition-colors">
                                                  <Plus
                                                       size={16}
                                                       className="mr-2"
                                                  />
                                                  Add Target Keyword
                                             </button>
                                        </div>
                                   )}
                              </div>
                         </div>
                    </div>

                    {/* Table with sticky columns wrapper */}
                    <div className="w-full overflow-x-auto relative">
                         <table className="min-w-full divide-y divide-gray-200 table-fixed">
                              <thead className="bg-gray-50">
                                   <tr>
                                        {canManageKeywords && (
                                             <th className="w-10 px-4 py-3">
                                                  <input
                                                       type="checkbox"
                                                       checked={selectAll}
                                                       onChange={handleSelectAll}
                                                       className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                  />
                                             </th>
                                        )}
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('name')}>
                                             <div className="flex items-center">
                                                  Keyword
                                                  {renderSortIcon('name')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('url')}>
                                             <div className="flex items-center">
                                                  URL
                                                  {renderSortIcon('url')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('updatedAt')}>
                                             <div className="flex items-center">
                                                  Updated At
                                                  {renderSortIcon('updatedAt')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('volume')}>
                                             <div className="flex items-center">
                                                  Volume
                                                  {renderSortIcon('volume')}
                                             </div>
                                        </th>
                                        <th
                                             scope="col"
                                             className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                             onClick={() => handleSort('position')}>
                                             <div className="flex items-center">
                                                  Position
                                                  {renderSortIcon('position')}
                                             </div>
                                        </th>
                                        {canManageKeywords && (
                                             <th
                                                  scope="col"
                                                  className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                        )}
                                   </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                   {paginatedKeywords.length === 0 ? (
                                        <tr>
                                             <td
                                                  colSpan={canManageKeywords ? '7' : '6'}
                                                  className="px-4 py-4 text-center text-gray-500">
                                                  {projectId ? 'No target keywords found for this project' : 'Project ID not found'}
                                             </td>
                                        </tr>
                                   ) : (
                                        paginatedKeywords.map((keyword, index) => (
                                             <tr
                                                  key={`${keyword.name}-${index}`}
                                                  className="hover:bg-gray-50">
                                                  {canManageKeywords && (
                                                       <td className="px-4 py-4 whitespace-nowrap">
                                                            <input
                                                                 type="checkbox"
                                                                 checked={selectedRows.includes(keyword.name)}
                                                                 onChange={() => handleRowSelect(keyword.name)}
                                                                 className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                            />
                                                       </td>
                                                  )}
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{keyword.name}</td>

                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {keyword.url ? (
                                                            <div className="relative group inline-block">
                                                                 <a
                                                                      href={keyword.url}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer"
                                                                      className="text-blue-600">
                                                                      <Link size={16} />
                                                                 </a>

                                                                 <div className="absolute left-6 -top-6 hidden group-hover:block bg-white border text-blue-600 text-xs px-2 py-1 rounded shadow">
                                                                      {keyword.url}
                                                                 </div>
                                                            </div>
                                                       ) : (
                                                            <span className="text-gray-400">-</span>
                                                       )}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       {keyword.updatedAt ? (
                                                            new Date(keyword.updatedAt).toLocaleDateString('en-US', {
                                                                 year: 'numeric',
                                                                 month: 'short',
                                                                 day: 'numeric',
                                                                 hour: '2-digit',
                                                                 minute: '2-digit'
                                                            })
                                                       ) : (
                                                            <span className="text-gray-400">-</span>
                                                       )}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{keyword.volume || '-'}</td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                       <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                                            #{keyword.position}
                                                       </span>
                                                  </td>

                                                  {canManageKeywords && (
                                                       <td className="px-4 py-4 whitespace-nowrap text-center">
                                                            <div className="flex justify-center space-x-2">
                                                                 <button
                                                                      onClick={() => handleEditClick(keyword)}
                                                                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs transition-colors">
                                                                      <Edit size={12} />
                                                                 </button>
                                                                 <button
                                                                      onClick={() => openDeleteDialog(keyword)}
                                                                      disabled={loadingAction === `delete-${keyword.name}`}
                                                                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs transition-colors disabled:opacity-50">
                                                                      {loadingAction === `delete-${keyword.name}` ? (
                                                                           <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                                      ) : (
                                                                           <Trash2 size={12} />
                                                                      )}
                                                                 </button>
                                                            </div>
                                                       </td>
                                                  )}
                                             </tr>
                                        ))
                                   )}
                              </tbody>
                         </table>
                    </div>

                    {/* Updated Pagination using shadcn/ui components */}
                    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <div>
                                   <span>
                                        Page {currentPage} of {totalPages}
                                   </span>
                              </div>
                         </div>

                         <div className="flex items-center space-x-6">
                              <Pagination>
                                   <PaginationContent>
                                        <PaginationItem>
                                             <PaginationPrevious
                                                  onClick={() => handlePageChange(currentPage - 1)}
                                                  disabled={currentPage === 1}
                                                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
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
                                                  disabled={currentPage === totalPages}
                                                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                                             />
                                        </PaginationItem>
                                   </PaginationContent>
                              </Pagination>
                         </div>
                    </div>
               </div>

               {/* Import Keywords Modal */}
               {canManageKeywords && (
                    <ImportKeywordsModal
                         isOpen={showImportKeywords}
                         onClose={() => setShowImportKeywords(false)}
                         onImportComplete={refreshKeywords}
                         projectId={projectId}
                         api={api}
                    />
               )}

               {/* Create Keyword Panel - Only show if user has permissions */}
               {canManageKeywords && showCreateKeyword && (
                    <div className="fixed top-0 right-0 h-full w-full md:w-[500px] bg-white shadow-xl z-50">
                         <div className="flex flex-col h-full">
                              <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <Target
                                             size={20}
                                             className="mr-2"
                                        />
                                        Add New Target Keyword
                                   </h3>
                                   <button
                                        onClick={() => {
                                             setShowCreateKeyword(false)
                                             setFormData({
                                                  name: '',
                                                  url: '',
                                                  volume: '',
                                                  position: ''
                                             })
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>
                              <div className="p-6 flex-1 overflow-y-auto">
                                   {formError && <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md">{formError}</div>}
                                   <form
                                        onSubmit={handleCreateKeyword}
                                        className="space-y-6">
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="name"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Keyword Name <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="text"
                                                  id="name"
                                                  name="name"
                                                  value={formData.name}
                                                  onChange={handleInputChange}
                                                  placeholder="Enter target keyword"
                                                  className="w-full border rounded-md p-2"
                                                  required
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="url"
                                                  className="block text-sm font-medium text-gray-700">
                                                  URL
                                             </label>
                                             <input
                                                  type="url"
                                                  id="url"
                                                  name="url"
                                                  value={formData.url}
                                                  onChange={handleInputChange}
                                                  placeholder="https://example.com"
                                                  className="w-full border rounded-md p-2"
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="volume"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Search Volume
                                             </label>
                                             <input
                                                  type="number"
                                                  id="volume"
                                                  name="volume"
                                                  value={formData.volume}
                                                  onChange={handleInputChange}
                                                  placeholder="e.g., 1000"
                                                  className="w-full border rounded-md p-2"
                                                  min="0"
                                             />
                                        </div>

                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="position"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Position <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="number"
                                                  id="position"
                                                  name="position"
                                                  value={formData.position}
                                                  onChange={handleInputChange}
                                                  placeholder="e.g., 1"
                                                  className="w-full border rounded-md p-2"
                                                  min="1"
                                                  required
                                             />
                                        </div>
                                   </form>
                              </div>
                              <div className="border-t p-4 flex justify-between bg-gray-50">
                                   <button
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowCreateKeyword(false)
                                             setFormData({
                                                  name: '',
                                                  url: '',
                                                  volume: '',
                                                  position: ''
                                             })
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        className="flex items-center text-sm px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-300"
                                        onClick={handleCreateKeyword}
                                        disabled={isSubmitting}>
                                        {isSubmitting ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                  Adding...
                                             </>
                                        ) : (
                                             <>
                                                  <Check className="h-4 w-4 mr-2" />
                                                  Add Keyword
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Edit Keyword Panel - Only show if user has permissions */}
               {canManageKeywords && showEditKeyword && editingKeyword && (
                    <div className="fixed top-0 right-0 h-full w-full md:w-[500px] bg-white shadow-xl z-50">
                         <form
                              onSubmit={handleEditKeyword}
                              className="flex flex-col h-full">
                              <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                                   <h3 className="font-medium text-lg flex items-center">
                                        <Edit
                                             size={20}
                                             className="mr-2"
                                        />
                                        Edit Target Keyword
                                   </h3>
                                   <button
                                        type="button"
                                        onClick={() => {
                                             setShowEditKeyword(false)
                                             setEditingKeyword(null)
                                             setFormData({ name: '', url: '', volume: '', position: '' })
                                        }}
                                        className="text-white hover:text-gray-200">
                                        <X size={24} />
                                   </button>
                              </div>

                              <div className="p-6 flex-1 overflow-y-auto">
                                   {formError && <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-md">{formError}</div>}

                                   <div className="space-y-6">
                                        {/* Read-only Keyword Name */}
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="edit-name"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Keyword Name
                                             </label>
                                             <input
                                                  type="text"
                                                  id="edit-name"
                                                  name="name"
                                                  value={formData.name}
                                                  className="w-full border rounded-md p-2 bg-gray-100 cursor-not-allowed"
                                                  readOnly
                                                  disabled
                                             />
                                             <p className="text-xs text-gray-500">Keyword name cannot be changed</p>
                                        </div>

                                        {/* Read-only URL */}
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="edit-url"
                                                  className="block text-sm font-medium text-gray-700">
                                                  URL
                                             </label>
                                             <input
                                                  type="url"
                                                  id="edit-url"
                                                  name="url"
                                                  value={formData.url}
                                                  onChange={handleInputChange}
                                                  placeholder="https://example.com"
                                                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                                             />
                                             <p className="text-xs text-gray-500">Update the target URL for this keyword</p>
                                        </div>

                                        {/* Read-only Volume */}
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="edit-volume"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Search Volume
                                             </label>
                                             <input
                                                  type="text"
                                                  id="edit-volume"
                                                  name="volume"
                                                  value={formData.volume || '-'}
                                                  className="w-full border rounded-md p-2 bg-gray-100 cursor-not-allowed"
                                                  readOnly
                                                  disabled
                                             />
                                        </div>

                                        {/* Editable Position */}
                                        <div className="space-y-2">
                                             <label
                                                  htmlFor="edit-position"
                                                  className="block text-sm font-medium text-gray-700">
                                                  Position <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="number"
                                                  id="edit-position"
                                                  name="position"
                                                  value={formData.position}
                                                  onChange={handleInputChange}
                                                  placeholder="e.g., 1"
                                                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                                                  min="1"
                                                  required
                                             />
                                             <p className="text-xs text-gray-500">Position and URL can be updated</p>
                                        </div>
                                   </div>
                              </div>

                              <div className="border-t p-4 flex justify-between bg-gray-50">
                                   <button
                                        type="button"
                                        className="flex items-center text-sm px-4 py-2 border rounded-md hover:bg-gray-50"
                                        onClick={() => {
                                             setShowEditKeyword(false)
                                             setEditingKeyword(null)
                                             setFormData({ name: '', url: '', volume: '', position: '' })
                                        }}>
                                        Cancel
                                   </button>
                                   <button
                                        type="submit"
                                        className="flex items-center text-sm px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-300"
                                        disabled={isSubmitting}>
                                        {isSubmitting ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                  Updating...
                                             </>
                                        ) : (
                                             <>
                                                  <Check className="h-4 w-4 mr-2" />
                                                  Update Keyword
                                             </>
                                        )}
                                   </button>
                              </div>
                         </form>
                    </div>
               )}

               {/* Overlay for Create/Edit Panels */}
               {/* Overlay for Create/Edit Panels */}
               {canManageKeywords && (showCreateKeyword || showEditKeyword) && (
                    <div
                         className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                         onClick={(e) => {
                              e.stopPropagation()
                              setShowCreateKeyword(false)
                              setShowEditKeyword(false)
                              setEditingKeyword(null)
                         }}
                         onWheel={(e) => e.preventDefault()} // Prevent wheel scroll
                         onTouchMove={(e) => e.preventDefault()} // Prevent touch scroll
                    ></div>
               )}

               {/* Delete Confirmation Dialog - Only show if user has permissions */}
               {canManageKeywords && (
                    <AlertDialog
                         open={deleteDialogOpen}
                         onOpenChange={setDeleteDialogOpen}>
                         <AlertDialogContent>
                              <AlertDialogHeader>
                                   <AlertDialogTitle>Delete Keyword</AlertDialogTitle>
                                   <AlertDialogDescription>
                                        Are you sure you want to delete the keyword &quot;{keywordToDelete?.name}&quot;? This action cannot be undone.
                                   </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                   <AlertDialogCancel
                                        onClick={() => {
                                             setDeleteDialogOpen(false)
                                             setKeywordToDelete(null)
                                        }}>
                                        Cancel
                                   </AlertDialogCancel>
                                   <AlertDialogAction
                                        onClick={handleDeleteKeyword}
                                        className="bg-red-600 hover:bg-red-700">
                                        {loadingAction === `delete-${keywordToDelete?.name}` ? (
                                             <>
                                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                  Deleting...
                                             </>
                                        ) : (
                                             'Delete'
                                        )}
                                   </AlertDialogAction>
                              </AlertDialogFooter>
                         </AlertDialogContent>
                    </AlertDialog>
               )}
          </div>
     )
}

export default OnPage
