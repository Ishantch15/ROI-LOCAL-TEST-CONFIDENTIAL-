import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { X, Loader2, FileType } from 'lucide-react'
import { documentApi } from '@/lib/document.api'
import toast from 'react-hot-toast'

export default function DocumentTypeSelector({ isOpen, onClose, onSelect }) {
     const [documentTypes, setDocumentTypes] = useState([])
     const [loading, setLoading] = useState(true)
     const [selectedType, setSelectedType] = useState(null)

     useEffect(() => {
          if (isOpen) {
               loadDocumentTypes()
          }
     }, [isOpen])

     const loadDocumentTypes = async () => {
          try {
               setLoading(true)
               const response = await documentApi.getDocumentTypes()
               setDocumentTypes(response.data || [])
          } catch (error) {
               toast.error(error.message || 'Failed to load document types')
          } finally {
               setLoading(false)
          }
     }

     const handleSelect = () => {
          if (selectedType) {
               onSelect(selectedType)
               onClose()
          }
     }

     const handleTypeClick = (type) => {
          setSelectedType(type)
     }

     if (!isOpen) return null

     return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
               <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl max-h-[80vh] flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b">
                         <div className="flex items-center gap-2">
                              <FileType className="h-5 w-5 text-orange-600" />
                              <h2 className="text-xl font-semibold">Select Document Type</h2>
                         </div>
                         <Button
                              variant="ghost"
                              size="sm"
                              onClick={onClose}
                              className="h-8 w-8 p-0">
                              <X className="h-4 w-4" />
                         </Button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                         {loading ? (
                              <div className="flex items-center justify-center h-40">
                                   <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                              </div>
                         ) : documentTypes.length === 0 ? (
                              <div className="text-center py-12">
                                   <FileType className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                   <h3 className="text-lg font-medium text-gray-900 mb-2">No Document Types Available</h3>
                                   <p className="text-gray-500">Please contact an administrator to create document types.</p>
                              </div>
                         ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                   {documentTypes.map((type) => (
                                        <button
                                             key={type._id}
                                             onClick={() => handleTypeClick(type)}
                                             className={`p-4 border-2 rounded-lg text-left transition-all hover:border-orange-300 hover:shadow-md ${
                                                  selectedType?._id === type._id ? 'border-orange-600 bg-orange-50' : 'border-gray-200 bg-white'
                                             }`}>
                                             <div className="flex items-center gap-3">
                                                  <div
                                                       className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                                            selectedType?._id === type._id ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600'
                                                       }`}>
                                                       <FileType className="h-5 w-5" />
                                                  </div>
                                                  <div className="flex-1">
                                                       <h3 className="font-medium text-gray-900">{type.name}</h3>
                                                  </div>
                                             </div>
                                        </button>
                                   ))}
                              </div>
                         )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
                         <Button
                              variant="outline"
                              onClick={onClose}>
                              Cancel
                         </Button>
                         <Button
                              onClick={handleSelect}
                              disabled={!selectedType}
                              className="bg-orange-600 hover:bg-orange-700">
                              Select & Create Document
                         </Button>
                    </div>
               </div>
          </div>
     )
}
