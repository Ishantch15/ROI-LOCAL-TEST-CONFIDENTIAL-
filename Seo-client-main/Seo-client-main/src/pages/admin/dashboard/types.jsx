import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import { Plus, Edit2, X, Check, Search, FileText, Calendar, File } from 'lucide-react'

const Types = () => {
     const [activeTab, setActiveTab] = useState('MEETING')
     const [meetingTypes, setMeetingTypes] = useState([])
     const [raiseRequestTypes, setRaiseRequestTypes] = useState([])
     const [documentTypes, setDocumentTypes] = useState([])
     const [loading, setLoading] = useState(true)
     const [searchTerm, setSearchTerm] = useState('')
     const [showCreateModal, setShowCreateModal] = useState(false)
     const [showEditModal, setShowEditModal] = useState(false)
     const [editingType, setEditingType] = useState(null)
     const [newTypeName, setNewTypeName] = useState('')
     const [editTypeName, setEditTypeName] = useState('')
     const [isSubmitting, setIsSubmitting] = useState(false)

     const { api } = useAuth()

     // Fetch data based on active tab
     useEffect(() => {
          fetchTypes()
     }, [activeTab, api])

     const fetchTypes = async () => {
          try {
               setLoading(true)
               let endpoint = ''

               switch (activeTab) {
                    case 'MEETING':
                         endpoint = '/api/v1/meeting/types'
                         break
                    case 'RAISE_REQUEST':
                         endpoint = '/api/v1/raiseRequest/types'
                         break
                    case 'DOCUMENT':
                         endpoint = '/api/v1/documents/types'
                         break
                    default:
                         return
               }

               const response = await api.get(endpoint)

               if (response.data.success) {
                    switch (activeTab) {
                         case 'MEETING':
                              setMeetingTypes(response.data.data.meetingTypes || [])
                              break
                         case 'RAISE_REQUEST':
                              setRaiseRequestTypes(response.data.data.raiseRequestTypes || [])
                              break
                         case 'DOCUMENT':
                              setDocumentTypes(response.data.data || [])
                              break
                    }
               } else {
                    toast.error(response.data.message || 'Failed to fetch types')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || 'Failed to fetch types')
          } finally {
               setLoading(false)
          }
     }

     const handleCreateType = async (e) => {
          e.preventDefault()

          if (!newTypeName.trim()) {
               toast.error('Type name cannot be empty')
               return
          }

          try {
               setIsSubmitting(true)
               let endpoint = ''

               switch (activeTab) {
                    case 'MEETING':
                         endpoint = '/api/v1/meeting/types'
                         break
                    case 'RAISE_REQUEST':
                         endpoint = '/api/v1/raiseRequest/types'
                         break
                    case 'DOCUMENT':
                         endpoint = '/api/v1/documents/types'
                         break
                    default:
                         return
               }

               const response = await api.post(endpoint, {
                    name: newTypeName.trim()
               })

               if (response.data.success) {
                    toast.success(response.data.message || 'Type created successfully!')
                    setShowCreateModal(false)
                    setNewTypeName('')
                    fetchTypes()
               } else {
                    throw new Error(response.data.message || 'Failed to create type')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'Failed to create type')
          } finally {
               setIsSubmitting(false)
          }
     }

     const handleUpdateType = async (e) => {
          e.preventDefault()

          if (!editTypeName.trim()) {
               toast.error('Type name cannot be empty')
               return
          }

          try {
               setIsSubmitting(true)
               let endpoint = ''

               switch (activeTab) {
                    case 'MEETING':
                         endpoint = `/api/v1/meeting/types/${editingType._id}`
                         break
                    case 'RAISE_REQUEST':
                         endpoint = `/api/v1/raiseRequest/types/${editingType._id}`
                         break
                    case 'DOCUMENT':
                         endpoint = `/api/v1/documents/types/${editingType._id}`
                         break
                    default:
                         return
               }

               const response = await api.patch(endpoint, {
                    name: editTypeName.trim()
               })

               if (response.data.success) {
                    toast.success(response.data.message || 'Type updated successfully!')
                    setShowEditModal(false)
                    setEditingType(null)
                    setEditTypeName('')
                    fetchTypes()
               } else {
                    throw new Error(response.data.message || 'Failed to update type')
               }
          } catch (err) {
               toast.error(err.response?.data?.message || err.message || 'Failed to update type')
          } finally {
               setIsSubmitting(false)
          }
     }

     const openEditModal = (type) => {
          setEditingType(type)
          setEditTypeName(type.name)
          setShowEditModal(true)
     }

     const getCurrentTypes = () => {
          switch (activeTab) {
               case 'MEETING':
                    return meetingTypes
               case 'RAISE_REQUEST':
                    return raiseRequestTypes
               case 'DOCUMENT':
                    return documentTypes
               default:
                    return []
          }
     }

     const getTabIcon = (tab) => {
          switch (tab) {
               case 'MEETING':
                    return <Calendar className="h-4 w-4 mr-2" />
               case 'RAISE_REQUEST':
                    return <FileText className="h-4 w-4 mr-2" />
               case 'DOCUMENT':
                    return <File className="h-4 w-4 mr-2" />
               default:
                    return null
          }
     }

     const getTabTitle = () => {
          switch (activeTab) {
               case 'MEETING':
                    return 'Meeting Types'
               case 'RAISE_REQUEST':
                    return 'Raise Request Types'
               case 'DOCUMENT':
                    return 'Document Types'
               default:
                    return 'Types'
          }
     }

     // Filter types based on search term
     const filteredTypes = getCurrentTypes().filter((type) => {
          if (!searchTerm) return true
          return type.name?.toLowerCase().includes(searchTerm.toLowerCase())
     })

     const formatDate = (dateString) => {
          const options = {
               year: 'numeric',
               month: 'short',
               day: 'numeric',
               hour: '2-digit',
               minute: '2-digit'
          }
          return new Date(dateString).toLocaleDateString(undefined, options)
     }

     // Reset search when switching tabs
     useEffect(() => {
          setSearchTerm('')
     }, [activeTab])

     return (
          <div className="p-6 max-w-[1500px] mx-auto bg-white rounded-2xl shadow-md">
               {/* Header */}
               <div className="border-b">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4">
                         <div className="flex items-center mb-4 sm:mb-0">
                              <h2 className="text-2xl font-semibold mr-2">Types Management</h2>
                              <div className="text-base text-gray-500 bg-gray-100 rounded-md px-2 py-1">{filteredTypes.length} found</div>
                         </div>
                         <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                              <div className="relative w-full sm:w-auto">
                                   <div className="flex items-center border rounded-md w-full">
                                        <div className="p-2 border-r">
                                             <Search className="h-4 w-4 text-gray-400" />
                                        </div>
                                        <input
                                             type="text"
                                             placeholder="Search types..."
                                             className="py-2 px-2 outline-none text-sm w-full"
                                             value={searchTerm}
                                             onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                   </div>
                              </div>
                              <button
                                   onClick={() => setShowCreateModal(true)}
                                   className="flex items-center px-3 py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white whitespace-nowrap">
                                   <Plus
                                        size={16}
                                        className="mr-2"
                                   />
                                   Create New Type
                              </button>
                         </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex flex-wrap px-4 py-2 bg-gray-50">
                         <div className="flex flex-wrap gap-2">
                              <button
                                   className={`flex items-center px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${
                                        activeTab === 'MEETING' ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
                                   }`}
                                   onClick={() => setActiveTab('MEETING')}>
                                   {getTabIcon('MEETING')}
                                   Meeting Types
                              </button>
                              <button
                                   className={`flex items-center px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${
                                        activeTab === 'RAISE_REQUEST' ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
                                   }`}
                                   onClick={() => setActiveTab('RAISE_REQUEST')}>
                                   {getTabIcon('RAISE_REQUEST')}
                                   Raise Request Types
                              </button>
                              <button
                                   className={`flex items-center px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all ${
                                        activeTab === 'DOCUMENT' ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
                                   }`}
                                   onClick={() => setActiveTab('DOCUMENT')}>
                                   {getTabIcon('DOCUMENT')}
                                   Document Types
                              </button>
                         </div>
                    </div>
               </div>

               {/* Loading State */}
               {loading ? (
                    <div className="p-8 text-center">
                         <div className="inline-block w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                         <p className="mt-4 text-gray-600">Loading {getTabTitle()}...</p>
                    </div>
               ) : (
                    <>
                         {/* Table */}
                         <div className="w-full overflow-x-auto relative">
                              <table className="min-w-full divide-y divide-gray-200">
                                   <thead className="bg-gray-50">
                                        <tr>
                                             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Type Name
                                             </th>
                                             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Created At
                                             </th>
                                             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Last Updated
                                             </th>
                                             <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                  Actions
                                             </th>
                                        </tr>
                                   </thead>
                                   <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredTypes.length === 0 ? (
                                             <tr>
                                                  <td
                                                       colSpan="4"
                                                       className="px-6 py-8 text-center text-gray-500">
                                                       <div className="flex flex-col items-center">
                                                            <FileText className="h-12 w-12 text-gray-300 mb-2" />
                                                            <p>No {getTabTitle().toLowerCase()} found</p>
                                                            {searchTerm && <p className="text-sm mt-1">Try adjusting your search</p>}
                                                       </div>
                                                  </td>
                                             </tr>
                                        ) : (
                                             filteredTypes.map((type) => (
                                                  <tr
                                                       key={type._id}
                                                       className="hover:bg-gray-50">
                                                       <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                 <span className="text-sm font-medium text-gray-900">{type.name}</span>
                                                            </div>
                                                       </td>
                                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {formatDate(type.createdAt)}
                                                       </td>
                                                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {formatDate(type.updatedAt)}
                                                       </td>
                                                       <td className="px-6 py-4 whitespace-nowrap text-center">
                                                            <button
                                                                 onClick={() => openEditModal(type)}
                                                                 className="inline-flex items-center px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs transition-colors">
                                                                 <Edit2
                                                                      size={14}
                                                                      className="mr-1"
                                                                 />
                                                                 Edit
                                                            </button>
                                                       </td>
                                                  </tr>
                                             ))
                                        )}
                                   </tbody>
                              </table>
                         </div>

                         {/* Pagination Info */}
                         <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                              <p className="text-sm text-gray-700">
                                   Showing <span className="font-medium">{filteredTypes.length}</span> {getTabTitle().toLowerCase()}
                              </p>
                         </div>
                    </>
               )}

               {/* Create Modal */}
               {showCreateModal && (
                    <>
                         <div
                              className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                              onClick={() => setShowCreateModal(false)}></div>
                         <div className="fixed inset-0 flex justify-center items-center z-50 p-4">
                              <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
                                   <button
                                        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                        onClick={() => {
                                             setShowCreateModal(false)
                                             setNewTypeName('')
                                        }}>
                                        <X size={20} />
                                   </button>

                                   <div className="flex items-center mb-4">
                                        {getTabIcon(activeTab)}
                                        <h3 className="text-xl font-semibold text-gray-900">Create New {getTabTitle().slice(0, -1)}</h3>
                                   </div>

                                   <form onSubmit={handleCreateType}>
                                        <div className="mb-4">
                                             <label
                                                  htmlFor="newTypeName"
                                                  className="block text-sm font-medium text-gray-700 mb-2">
                                                  Type Name <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="text"
                                                  id="newTypeName"
                                                  value={newTypeName}
                                                  onChange={(e) => setNewTypeName(e.target.value)}
                                                  placeholder="Enter type name"
                                                  className="w-full border rounded-md p-3 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                                  required
                                                  autoFocus
                                             />
                                        </div>

                                        <div className="flex justify-end gap-3">
                                             <button
                                                  type="button"
                                                  className="px-4 py-2 border rounded-md hover:bg-gray-50 transition-colors"
                                                  onClick={() => {
                                                       setShowCreateModal(false)
                                                       setNewTypeName('')
                                                  }}>
                                                  Cancel
                                             </button>
                                             <button
                                                  type="submit"
                                                  className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-300 transition-colors"
                                                  disabled={isSubmitting || !newTypeName.trim()}>
                                                  {isSubmitting ? (
                                                       <>
                                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                            Creating...
                                                       </>
                                                  ) : (
                                                       <>
                                                            <Check
                                                                 size={16}
                                                                 className="mr-2"
                                                            />
                                                            Create Type
                                                       </>
                                                  )}
                                             </button>
                                        </div>
                                   </form>
                              </div>
                         </div>
                    </>
               )}

               {/* Edit Modal */}
               {showEditModal && editingType && (
                    <>
                         <div
                              className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
                              onClick={() => setShowEditModal(false)}></div>
                         <div className="fixed inset-0 flex justify-center items-center z-50 p-4">
                              <div className="bg-white rounded-xl w-full max-w-md p-6 relative">
                                   <button
                                        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                                        onClick={() => {
                                             setShowEditModal(false)
                                             setEditingType(null)
                                             setEditTypeName('')
                                        }}>
                                        <X size={20} />
                                   </button>

                                   <div className="flex items-center mb-4">
                                        <Edit2 className="h-5 w-5 mr-2 text-blue-600" />
                                        <h3 className="text-xl font-semibold text-gray-900">Edit {getTabTitle().slice(0, -1)}</h3>
                                   </div>

                                   <form onSubmit={handleUpdateType}>
                                        <div className="mb-4">
                                             <label
                                                  htmlFor="editTypeName"
                                                  className="block text-sm font-medium text-gray-700 mb-2">
                                                  Type Name <span className="text-red-500">*</span>
                                             </label>
                                             <input
                                                  type="text"
                                                  id="editTypeName"
                                                  value={editTypeName}
                                                  onChange={(e) => setEditTypeName(e.target.value)}
                                                  placeholder="Enter type name"
                                                  className="w-full border rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                  required
                                                  autoFocus
                                             />
                                             <p className="text-xs text-gray-500 mt-1">
                                                  Original name: <span className="font-medium">{editingType.name}</span>
                                             </p>
                                        </div>

                                        <div className="flex justify-end gap-3">
                                             <button
                                                  type="button"
                                                  className="px-4 py-2 border rounded-md hover:bg-gray-50 transition-colors"
                                                  onClick={() => {
                                                       setShowEditModal(false)
                                                       setEditingType(null)
                                                       setEditTypeName('')
                                                  }}>
                                                  Cancel
                                             </button>
                                             <button
                                                  type="submit"
                                                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
                                                  disabled={isSubmitting || !editTypeName.trim()}>
                                                  {isSubmitting ? (
                                                       <>
                                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                            Updating...
                                                       </>
                                                  ) : (
                                                       <>
                                                            <Check
                                                                 size={16}
                                                                 className="mr-2"
                                                            />
                                                            Update Type
                                                       </>
                                                  )}
                                             </button>
                                        </div>
                                   </form>
                              </div>
                         </div>
                    </>
               )}
          </div>
     )
}

export default Types
