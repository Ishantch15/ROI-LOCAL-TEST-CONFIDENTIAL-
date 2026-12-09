import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { X, Share2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { documentApi } from '@/lib/document.api'

export default function ShareDialog({ onClose, projectId, documentId }) {
     const [sharing, setSharing] = useState(false)

     const handleShare = async () => {
          try {
               setSharing(true)
               await documentApi.shareDocument(projectId, documentId)
               toast.success('Document shared successfully!')

               // Close dialog after a short delay
               setTimeout(() => {
                    onClose()
               }, 1000)
          } catch (error) {
               toast.error(error.message || 'Failed to share document')
          } finally {
               setSharing(false)
          }
     }

     return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
               <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl">
                    <div className="p-6 border-b flex items-center justify-between">
                         <h3 className="text-xl font-semibold">Share Document</h3>
                         <button
                              onClick={onClose}
                              className="text-gray-400 hover:text-gray-600">
                              <X className="h-5 w-5" />
                         </button>
                    </div>
                    <div className="p-6">
                         <div className="mb-4">
                              <p className="text-base text-gray-600 mb-4">
                                   Share this document with clients by clicking the button below. This will mark the document as shared and notify
                                   relevant parties.
                              </p>
                              <div className="flex justify-end">
                                   <Button
                                        onClick={handleShare}
                                        disabled={sharing}
                                        className="mb-4 ml-auto">
                                        <Share2 className="h-4 w-4 mr-2" />
                                        {sharing ? 'Sharing...' : 'Share with Client'}
                                   </Button>
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     )
}
