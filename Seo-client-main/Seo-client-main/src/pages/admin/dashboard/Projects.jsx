import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { debounce } from 'lodash'
import { DynamicTable } from '@/components/ui/dynamic-table'

const Projects = () => {
     const [searchParams, setSearchParams] = useState({
          websiteUrl: '',
          status: '',
          billingCycle: '',
          totalPrice: '',
          page: 1,
          limit: 10
     })
     const [pagination, setPagination] = useState({
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          itemsPerPage: 1,
          totalItems: 0,
          totalPages: 0
     })

     const [searchResults, setSearchResults] = useState([])
     const [isLoading, setIsLoading] = useState(false)
     const [error, setError] = useState(null)
     const { api } = useAuth()

     const fetchUsers = async (params) => {
          setIsLoading(true)
          setError(null)
          try {
               const { websiteUrl, status, billingCycle, totalPrice, page, limit } = params
               const queryParams = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                    ...(websiteUrl && { websiteUrl }),
                    ...(status && { status }),
                    ...(billingCycle && { billingCycle }),
                    ...(totalPrice && { totalPrice: totalPrice.toString() }) // Ensure totalPrice is converted to string
               })
               const response = await api.get(`/api/v1/admin/projects?${queryParams}`, {
                    headers: {
                         'Content-Type': 'application/json'
                    }
               })

               // Adjust the mapping according to your API response structure
               const projects = response.data.data.projects.map((project) => ({
                    websiteUrl: project.websiteUrl,
                    status: project.status,
                    targetLocations: project.targetLocations?.join(', ') || '',
                    focusKeywords: project.focusKeywords?.length || 0,
                    billingCycle: project.billingCycle,
                    // Store raw number for filtering, format only for display
                    totalPrice: project.totalPrice,
                    totalPriceFormatted: project.totalPrice ? `$${project.totalPrice}` : '-',
                    createdAt: project.createdAt ? new Date(project.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
               }))
               setPagination(response.data.data.pagination)
               setSearchResults(projects)
          } catch (error) {
               setError(error.response?.data?.message || 'An error occurred while fetching projects')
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

     const handleChange = (e) => {
          const { name, value } = e.target
          // For totalPrice, ensure it's a valid number or empty string
          const processedValue = name === 'totalPrice' ? (value === '' ? '' : parseFloat(value)) : value
          const newParams = { ...searchParams, [name]: processedValue, page: 1 }
          setSearchParams(newParams)
          setError(null)
          debouncedFetchUsers(newParams)
     }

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

     const handleClearFilters = () => {
          const newParams = {
               websiteUrl: '',
               status: '',
               billingCycle: '',
               totalPrice: '',
               page: 1,
               limit: searchParams.limit
          }
          setSearchParams(newParams)
          fetchUsers(newParams)
     }

     useEffect(() => {
          fetchUsers(searchParams)
     }, [])

     const columns = [
          {
               key: 'websiteUrl',
               header: 'Website URL'
          },
          {
               key: 'status',
               header: 'Status'
          },
          {
               key: 'targetLocations',
               header: 'Target Locations'
          },
          {
               key: 'focusKeywords',
               header: 'Focus Keywords Count'
          },
          {
               key: 'billingCycle',
               header: 'Billing Cycle'
          },
          {
               key: 'totalPriceFormatted', // Use formatted price for display
               header: 'Total Price'
          },
          {
               key: 'createdAt',
               header: 'Created At'
          }
     ]

     return (
          <div className="p-4">
               <div className="mb-4 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:space-x-2">
                    <input
                         type="text"
                         name="websiteUrl"
                         value={searchParams.websiteUrl}
                         onChange={handleChange}
                         placeholder="Search by Website URL"
                         className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2"
                         disabled={isLoading}
                    />
                    <input
                         type="text"
                         name="status"
                         value={searchParams.status}
                         onChange={handleChange}
                         placeholder="Search by Status"
                         className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2"
                         disabled={isLoading}
                    />
                    <input
                         type="text"
                         name="billingCycle"
                         value={searchParams.billingCycle}
                         onChange={handleChange}
                         placeholder="Billing Cycle"
                         className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2"
                         disabled={isLoading}
                    />
                    <input
                         type="number"
                         name="totalPrice"
                         value={searchParams.totalPrice}
                         onChange={handleChange}
                         placeholder="Total Price"
                         className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2"
                         disabled={isLoading}
                         min="0"
                         step="0.01"
                    />

                    <button
                         onClick={handleClearFilters}
                         className="w-full sm:w-auto  bg-[#334155] text-white rounded px-4 py-2 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                         disabled={isLoading}>
                         Clear Filters
                    </button>
               </div>
               {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}
               {isLoading && (
                    <div className="flex justify-center items-center py-4">
                         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
               )}
               {!isLoading && searchResults.length > 0 && (
                    <DynamicTable
                         columns={columns}
                         data={searchResults}
                         pagination={pagination}
                         onPageChange={handlePageChange}
                         onItemsPerPageChange={handleItemsPerPageChange}
                    />
               )}
               {!isLoading && searchResults.length === 0 && !error && <div className="text-center text-gray-500 py-4">No results found</div>}
          </div>
     )
}

export default Projects
