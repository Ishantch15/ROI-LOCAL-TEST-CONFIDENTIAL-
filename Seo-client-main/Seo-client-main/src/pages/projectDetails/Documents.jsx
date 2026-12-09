import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { FileText, Trash2, User, Clock, Plus, Loader2, Sparkles } from 'lucide-react'
import { FaReddit } from 'react-icons/fa'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import { documentApi } from '@/lib/document.api'
import { useAuth } from '@/context/AuthContext'
import DocumentTypeSelector from '@/components/documents/DocumentTypeSelector'

export default function Documents() {
     const { projectId } = useParams()
     const [documents, setDocuments] = useState([])
     const [showDeleteModal, setShowDeleteModal] = useState(false)
     const [showTypeSelector, setShowTypeSelector] = useState(false)
     const [documentToDelete, setDocumentToDelete] = useState(null)
     const [loading, setLoading] = useState(true)
     const [isCreating, setIsCreating] = useState(false)
     const [isDeleting, setIsDeleting] = useState(false)
     const { user } = useAuth()

     // Load all documents for this project
     useEffect(() => {
          loadDocuments()
     }, [projectId])

     const loadDocuments = async () => {
          try {
               setLoading(true)
               const queryParams = user?.role === 'user' ? '?status=shared&status=finalized&status=uploaded' : ''
               const response = await documentApi.getAllDocuments(projectId, queryParams)

               // ✅ Use commentCount from API response directly
               const documentsWithComments = response.data.map((doc) => ({
                    id: doc._id,
                    title: doc.title,
                    status: doc.status,
                    createdBy: doc.createdBy,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    commentCount: doc.commentCount || 0, // ✅ From API
                    finalized: doc.status === 'finalized',
                    documentType: doc.documentTypeId, // Include document type
                    isAiGenerated: doc.isAiGenerated || false,
                    source: doc.source || 'manual'
               }))

               // Sort by most recent first
               documentsWithComments.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
               setDocuments(documentsWithComments)
          } catch (error) {
               toast.error(error.message || 'Failed to load documents')
          } finally {
               setLoading(false)
          }
     }

     const handleCreateDocument = () => {
          setShowTypeSelector(true)
     }

     function shortName(name) {
          if (!name) return 'Unknown'
          const parts = name.trim().split(' ')
          if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
          return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
     }

     const handleTypeSelected = async (documentType) => {
          if (isCreating) return // Prevent multiple clicks

          try {
               setIsCreating(true)
               const response = await documentApi.createDocument(
                    projectId,
                    'Untitled Document',
                    'Start writing your analytics report here...',
                    documentType._id
               )

               const documentId = response.data._id
               const url = `/projects/${projectId}/documents/${documentId}`
               window.open(url, '_blank')

               // Refresh documents after creation
               setTimeout(() => {
                    loadDocuments()
               }, 1000)
          } catch (error) {
               toast.error(error.message || 'Failed to create document')
          } finally {
               setIsCreating(false)
          }
     }

     const handleOpenDocument = (documentId) => {
          const url = `/projects/${projectId}/documents/${documentId}`
          window.open(url, '_blank')
     }

     const handleDeleteDocument = (e, doc) => {
          e.stopPropagation() // Prevent row click
          setDocumentToDelete(doc)
          setShowDeleteModal(true)
     }

     const confirmDelete = async () => {
          if (!documentToDelete || isDeleting) return // Prevent multiple clicks

          try {
               setIsDeleting(true)
               await documentApi.deleteDocument(projectId, documentToDelete.id)
               toast.success('Document deleted successfully')
               setShowDeleteModal(false)
               setDocumentToDelete(null)
               loadDocuments()
          } catch (error) {
               toast.error(error.message || 'Failed to delete document')
          } finally {
               setIsDeleting(false)
          }
     }

     const cancelDelete = () => {
          if (isDeleting) return // Prevent closing while deleting
          setShowDeleteModal(false)
          setDocumentToDelete(null)
     }

     const formatDateDistance = (dateString) => {
          if (!dateString) return 'Recently'

          try {
               const date = new Date(dateString)
               if (isNaN(date.getTime())) {
                    return 'Recently'
               }
               return formatDistanceToNow(date, { addSuffix: true })
          } catch {
               return 'Recently'
          }
     }

     const formatDate = (dateString) => {
          if (!dateString) return '-'
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'long',
               day: 'numeric'
          })
     }

     if (loading) {
          return (
               <div className="p-6 w-full">
                    <div className="flex items-center justify-center h-64">
                         <p className="text-gray-500">Loading documents...</p>
                    </div>
               </div>
          )
     }

     return (
          <div className="p-6 w-full">
               {/* Header */}
               <div className="flex items-center justify-between mb-6">
                    <div>
                         <h1 className="text-3xl font-bold mb-1">Documents</h1>
                         <p className="text-gray-600">Analytics reports and documentation</p>
                    </div>
                    {/* Hide Create button for user and executive */}
                    {user?.role !== 'user' && user?.role !== 'executive' && (
                         <Button
                              onClick={handleCreateDocument}
                              disabled={isCreating}
                              className="gap-2 bg-orange-600 hover:bg-orange-700">
                              {isCreating ? (
                                   <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Creating...
                                   </>
                              ) : (
                                   <>
                                        <Plus className="h-4 w-4" />
                                        Create Document
                                   </>
                              )}
                         </Button>
                    )}
               </div>

               {/* Documents List */}
               {documents.length === 0 ? (
                    <div className="border border-gray-200 rounded-lg p-12 text-center bg-white">
                         <FileText className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                         <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
                         <p className="text-gray-500 mb-4">
                              {user?.role === 'user' || user?.role === 'executive'
                                   ? 'No documents available to view'
                                   : 'Create your first analytics report or documentation'}
                         </p>
                         {/* Hide Create button for user and executive */}
                         {user?.role !== 'user' && user?.role !== 'executive' && (
                              <Button
                                   onClick={handleCreateDocument}
                                   variant="outline"
                                   disabled={isCreating}>
                                   {isCreating ? (
                                        <>
                                             <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                             Creating...
                                        </>
                                   ) : (
                                        <>
                                             <Plus className="h-4 w-4 mr-2" />
                                             Create Document
                                        </>
                                   )}
                              </Button>
                         )}
                    </div>
               ) : (
                    <div className="space-y-2">
                         {documents.map((doc) => (
                              <div
                                   key={doc.id}
                                   onClick={() => handleOpenDocument(doc.id)}
                                   className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:shadow-md transition-all duration-200 cursor-pointer">
                                   {/* Icon */}
                                   {doc.source === 'reddit' ? (
                                        <FaReddit className="h-5 w-5 text-[#ff4500] flex-shrink-0" />
                                   ) : doc.isAiGenerated ? (
                                        <Sparkles className="h-5 w-5 text-orange-500 flex-shrink-0" />
                                   ) : (
                                        <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                                   )}

                                   {/* Document Name */}
                                   <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-gray-900 truncate">{doc.title || 'Untitled Document'}</h3>
                                   </div>

                                   {/* Document Type */}
                                   {doc.documentType && (
                                        <Badge className=" bg-orange-100 text-orange-700 hover:bg-orange-100">
                                             {/* <FileType className="h-4 w-4" /> */}
                                             <span>{doc.documentType.name}</span>
                                        </Badge>
                                   )}
                                   {/* Status Badge */}
                                   <Badge
                                        variant={
                                             doc.status === 'uploaded'
                                                  ? 'default'
                                                  : doc.status === 'finalized'
                                                    ? 'success'
                                                    : doc.status === 'shared'
                                                      ? 'info'
                                                      : 'secondary'
                                        }
                                        className={
                                             doc.status === 'uploaded'
                                                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                                                  : doc.status === 'finalized'
                                                    ? 'bg-green-100 text-green-700 hover:bg-green-100'
                                                    : doc.status === 'shared'
                                                      ? 'bg-purple-100 text-purple-700 hover:bg-purple-100'
                                                      : 'bg-orange-100 text-orange-700 hover:bg-orange-100'
                                        }>
                                        {doc.status === 'uploaded'
                                             ? 'Uploaded'
                                             : doc.status === 'finalized'
                                               ? 'Finalized'
                                               : doc.status === 'shared'
                                                 ? 'Shared'
                                                 : 'Draft'}
                                   </Badge>

                                   {/* Comments Count */}
                                   {/* <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                        <MessageSquare className="h-4 w-4" />
                                        <span>{doc.commentCount}</span>
                                   </div> */}

                                   {/* Author */}
                                   <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                        <User className="h-4 w-4" />
                                        <span>{shortName(doc.createdBy?.fullName) || 'Unknown'}</span>
                                   </div>

                                   {/* Created At */}
                                   <div
                                        className="flex items-center gap-1.5 text-sm text-gray-600 cursor-help"
                                        title={`Created ${formatDateDistance(doc.createdAt)}`}>
                                        <Clock className="h-4 w-4" />
                                        <span className="text-xs text-gray-500">Created:</span>
                                        <span>{formatDate(doc.createdAt)}</span>
                                   </div>

                                   {/* Updated At */}
                                   {/* <div
                                        className="flex items-center gap-1.5 text-sm text-gray-600 cursor-help"
                                        title={`Updated ${formatDateDistance(doc.updatedAt)}`}>
                                        <Clock className="h-4 w-4" />
                                        <span className="text-xs text-gray-500">Updated:</span>
                                        <span>{formatDate(doc.updatedAt)}</span>
                                   </div> */}

                                   {/* Delete Button - Hide for user and executive */}
                                   {user?.role !== 'user' && user?.role !== 'executive' && (
                                        <Button
                                             variant="ghost"
                                             size="sm"
                                             onClick={(e) => handleDeleteDocument(e, doc)}
                                             className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                                             disabled={isDeleting && documentToDelete?.id === doc.id}>
                                             <Trash2 className="h-4 w-4" />
                                        </Button>
                                   )}
                              </div>
                         ))}
                    </div>
               )}

               {/* Delete Confirmation Modal */}
               {showDeleteModal && documentToDelete && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                         <div className="bg-white rounded-lg w-full max-w-md shadow-xl p-6">
                              <h3 className="text-lg font-semibold mb-4">Delete Document?</h3>
                              <p className="text-gray-600 mb-6">
                                   Are you sure you want to delete{' '}
                                   <span className="font-semibold">&apos;{documentToDelete.title || 'Untitled Document'}&apos;</span>? This action
                                   cannot be undone.
                              </p>
                              <div className="flex gap-3 justify-end">
                                   <Button
                                        variant="outline"
                                        onClick={cancelDelete}
                                        disabled={isDeleting}>
                                        Cancel
                                   </Button>
                                   <Button
                                        onClick={confirmDelete}
                                        disabled={isDeleting}
                                        className="bg-red-600 hover:bg-red-700 text-white">
                                        {isDeleting ? (
                                             <>
                                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                  Deleting...
                                             </>
                                        ) : (
                                             <>
                                                  <Trash2 className="h-4 w-4 mr-2" />
                                                  Delete Document
                                             </>
                                        )}
                                   </Button>
                              </div>
                         </div>
                    </div>
               )}

               {/* Document Type Selector Modal */}
               <DocumentTypeSelector
                    isOpen={showTypeSelector}
                    onClose={() => setShowTypeSelector(false)}
                    onSelect={handleTypeSelected}
               />
          </div>
     )
}
