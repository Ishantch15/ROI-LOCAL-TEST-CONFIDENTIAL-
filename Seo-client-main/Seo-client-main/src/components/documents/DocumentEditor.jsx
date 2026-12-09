'use client'
import './editor-styles.css'
import { useCallback, useMemo, useState, useEffect } from 'react'
import { createEditor, Transforms, Editor, Element as SlateElement, Text } from 'slate'
import { Slate, Editable, withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import EditorToolbar from './EditorToolbar'
import ShareDialog from './ShareDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Save, Share2, X, Check, MessageSquare, FileType, ChevronDown, Upload, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import CommentPopup from './CommentPopup'
import CommentSidebar from './CommentSidebar'
import { documentApi, commentApi } from '@/lib/document.api'
import { useAuth } from '@/context/AuthContext'
import { generateDocumentPDF } from '@/utils/pdfGenerator'

const HOTKEYS = {
     'mod+b': 'bold',
     'mod+i': 'italic',
     'mod+u': 'underline',
     'mod+`': 'code'
}

const LIST_TYPES = ['numbered-list', 'bulleted-list']
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify']

export default function DocumentEditor({ projectId, documentId }) {
     const [title, setTitle] = useState('Untitled Report')
     const [value, setValue] = useState(initialValue)
     const [showShareDialog, setShowShareDialog] = useState(false)
     const [isSaving, setIsSaving] = useState(false)
     const [lastSaved, setLastSaved] = useState(null)
     const [showCommentPopup, setShowCommentPopup] = useState(false)
     const [commentPopupPosition, setCommentPopupPosition] = useState({ x: 0, y: 0 })
     const [selectedTextForComment, setSelectedTextForComment] = useState('')
     const [comments, setComments] = useState([])
     const [selectedCommentId, setSelectedCommentId] = useState(null)
     const [currentUser, setCurrentUser] = useState(null)
     const [showFinalizeModal, setShowFinalizeModal] = useState(false)
     const [isFinalized, setIsFinalized] = useState(false)
     const [documentStatus, setDocumentStatus] = useState('draft')
     const [showCommentsSidebar, setShowCommentsSidebar] = useState(false)
     const [loading, setLoading] = useState(true)
     const { user } = useAuth()
     const [isResolving, setIsResolving] = useState(false)
     const [isAddingComment, setIsAddingComment] = useState(false)
     const [isFinalizing, setIsFinalizing] = useState(false)
     const [isDownloadingPDF, setIsDownloadingPDF] = useState(false)
     const [lastUpdatedBy, setLastUpdatedBy] = useState(null)
     const [documentTypes, setDocumentTypes] = useState([])
     const [currentDocumentType, setCurrentDocumentType] = useState(null)
     const [showTypeDropdown, setShowTypeDropdown] = useState(false)
     const editor = useMemo(() => withHistory(withReact(createEditor())), [])
     const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
     const [lastSavedContent, setLastSavedContent] = useState(null)
     // Load document from API
     useEffect(() => {
          loadDocument()
          loadDocumentTypes()
     }, [projectId, documentId])

     const loadDocument = async () => {
          try {
               setLoading(true)
               const response = await documentApi.getDocumentById(projectId, documentId)
               const doc = response.data

               setTitle(doc.title)
               setIsFinalized(doc.status === 'finalized')
               setDocumentStatus(doc.status || 'draft')

               // Set document type
               if (doc.documentTypeId) {
                    setCurrentDocumentType(doc.documentTypeId)
               }

               // Parse content if it's a string
               let parsedContent
               if (typeof doc.content === 'string') {
                    try {
                         parsedContent = JSON.parse(doc.content)
                    } catch {
                         parsedContent = [
                              {
                                   type: 'paragraph',
                                   children: [{ text: doc.content }]
                              }
                         ]
                    }
               } else {
                    parsedContent = doc.content || initialValue
               }

               setValue(parsedContent)
               setLastSaved(new Date(doc.updatedAt))

               // Store the initial content for comparison
               setLastSavedContent(JSON.stringify(parsedContent))
               setHasUnsavedChanges(false) // Reset on load

               // Set last updated by user
               if (doc.lastUpdatedBy) {
                    setLastUpdatedBy(doc.lastUpdatedBy.fullName)
               }

               // Set current user from createdBy
               if (doc.createdBy) {
                    setCurrentUser({
                         _id: doc.createdBy._id,
                         name: doc.createdBy.fullName,
                         email: doc.createdBy.email
                    })
               }

               // Load comments
               await loadComments()
          } catch (error) {
               toast.error(error.message || 'Failed to load document')
          } finally {
               setLoading(false)
          }
     }

     const loadComments = async () => {
          try {
               const response = await commentApi.getAllComments(projectId, documentId)
               setComments(response.data)
          } catch (error) {
               throw new Error(error)
          }
     }

     const loadDocumentTypes = async () => {
          try {
               const response = await documentApi.getDocumentTypes()
               setDocumentTypes(response.data || [])
          } catch {
               //
          }
     }

     const handleDocumentTypeChange = async (newTypeId) => {
          try {
               const contentString = JSON.stringify(editor.children)
               await documentApi.updateDocument(projectId, documentId, title, contentString, newTypeId)

               const selectedType = documentTypes.find((t) => t._id === newTypeId)
               setCurrentDocumentType(selectedType)
               setShowTypeDropdown(false)
               toast.success('Document type updated successfully!')
          } catch (error) {
               toast.error(error.message || 'Failed to update document type')
          }
     }

     useEffect(() => {
          if (!loading && currentUser && !isFinalized && hasUnsavedChanges) {
               const interval = setInterval(() => {
                    handleSave(true)
               }, 30000)
               return () => clearInterval(interval)
          }
     }, [hasUnsavedChanges, loading, currentUser, isFinalized])

     const handleSlateChange = (newValue) => {
          setValue(newValue)
          if (!isFinalized && !loading && lastSavedContent) {
               const currentContent = JSON.stringify(newValue)
               if (currentContent !== lastSavedContent) {
                    setHasUnsavedChanges(true)
               }
          }
     }

     useEffect(() => {
          loadDocument()
          loadDocumentTypes()
     }, [projectId, documentId])

     const handleSave = async (isAutoSave = false) => {
          if (isSaving || !hasUnsavedChanges) return // Don't save if no changes

          try {
               setIsSaving(true)

               // Use editor.children to get FRESH content (not stale value state)
               const contentString = JSON.stringify(editor.children)

               const response = await documentApi.updateDocument(projectId, documentId, title, contentString)

               setLastSaved(new Date())
               setHasUnsavedChanges(false) // Reset after successful save
               setLastSavedContent(contentString) // Update the last saved content

               // Update last updated by from response
               if (response.data && response.data.lastUpdatedBy) {
                    setLastUpdatedBy(response.data.lastUpdatedBy.fullName)
               }

               if (!isAutoSave) {
                    toast.success('Document saved successfully!')
               }
          } catch (error) {
               if (!isAutoSave) {
                    toast.error(error.message || 'Failed to save document')
               }
          } finally {
               setIsSaving(false)
          }
     }

     useEffect(() => {
          if (!loading && lastSavedContent) {
               setHasUnsavedChanges(true)
          }
     }, [title])

     const handleAddComment = async (commentData) => {
          try {
               setIsAddingComment(true)
               const loadingToast = toast.loading('Adding comment...')
               // Store the selection before API call
               const { selection } = editor

               // Create comment via API first to get the real comment ID
               const response = await commentApi.createComment(
                    projectId,
                    documentId,
                    commentData.text,
                    commentData.selectedText,
                    commentData.mentions
               )

               // Get the actual comment ID from API response
               const apiCommentId = response.data._id || response.data.id

               // Add highlighting to the selected text using API's comment ID
               if (selection) {
                    Transforms.setNodes(editor, { highlighted: true, commentId: apiCommentId }, { match: Text.isText, split: true, at: selection })
               }

               // Update document content with highlighting to persist it
               // Use editor.children to get the FRESH value with highlighting applied
               const contentString = JSON.stringify(editor.children)
               await documentApi.updateDocument(projectId, documentId, title, contentString)

               // Reload comments
               await loadComments()
               toast.success('Comment added successfully!')
               toast.dismiss(loadingToast)
          } catch (error) {
               toast.error(error.message || 'Failed to add comment')
          } finally {
               setIsAddingComment(false) // End loading
          }
     }

     const handleResolveComment = async (commentId) => {
          try {
               setIsResolving(true)
               const loadingToast = toast.loading('Resolving comment...')

               await commentApi.resolveComment(projectId, documentId, commentId)
               await loadComments()

               toast.success('Comment resolved!')
               toast.dismiss(loadingToast)
          } catch (error) {
               toast.error(error.message || 'Failed to resolve comment')
          } finally {
               setIsResolving(false)
          }
     }

     const handleTextSelect = () => {
          const { selection } = editor
          if (selection) {
               const selectedText = Editor.string(editor, selection)
               if (selectedText.trim().length > 0) {
                    return selectedText
               }
          }
          return null
     }

     const handleContextMenu = (event) => {
          event.preventDefault()

          // Disable right-click comment for executive role or finalized documents
          if (user?.role === 'executive' || isFinalized) {
               return
          }

          const selectedText = handleTextSelect()

          if (selectedText) {
               setSelectedTextForComment(selectedText)
               setCommentPopupPosition({ x: event.clientX, y: event.clientY })
               setShowCommentPopup(true)
          }
     }
     const handleFinalizeDocument = async () => {
          try {
               setIsFinalizing(true)
               const loadingToast = toast.loading('Finalizing document...')
               await documentApi.finalizeDocument(projectId, documentId)
               setIsFinalized(true)
               setShowFinalizeModal(false)
               toast.success('Document marked as finalized!')
               toast.dismiss(loadingToast)
               // Reload to get updated data
               await loadDocument()
          } catch (error) {
               toast.error(error.message || 'Failed to finalize document')
          } finally {
               setIsFinalizing(false) // End loading
          }
     }

     const handleUploadDocument = async () => {
          try {
               const loadingToast = toast.loading('Uploading document...')
               await documentApi.uploadDocument(projectId, documentId)
               toast.success('Document marked as uploaded!')
               toast.dismiss(loadingToast)
               // Reload to get updated data
               await loadDocument()
          } catch (error) {
               toast.error(error.message || 'Failed to upload document')
          }
     }

     const handleDownloadPDF = async () => {
          if (isDownloadingPDF) return
          try {
               setIsDownloadingPDF(true)
               const loadingToast = toast.loading('Generating PDF...')
               // editor.children se latest fresh content lo
               const contentToExport = editor.children || value
               await generateDocumentPDF(title, contentToExport)
               toast.dismiss(loadingToast)
               toast.success('PDF downloaded successfully!')
          } catch (error) {
               toast.error(error.message || 'Failed to generate PDF')
          } finally {
               setIsDownloadingPDF(false)
          }
     }

     const handleTextClick = (event) => {
          let target = event.target

          // If clicked on inner slate span, get the parent
          if (!target.dataset.commentId && target.parentElement) {
               target = target.parentElement
          }

          // Check if element or parent has a comment ID
          if (target.dataset && target.dataset.commentId) {
               const commentId = target.dataset.commentId
               setShowCommentsSidebar(true)
               setSelectedCommentId(commentId)

               // Scroll to comment in sidebar with flash effect
               setTimeout(() => {
                    const commentElement = document.getElementById(`comment-${commentId}`)

                    if (commentElement) {
                         // Scroll to the comment
                         commentElement.scrollIntoView({ behavior: 'smooth', block: 'center' })

                         // Add flash/beep effect
                         commentElement.classList.add('ring-4', 'ring-blue-400', 'scale-105', 'shadow-lg')
                         setTimeout(() => {
                              commentElement.classList.remove('ring-4', 'ring-blue-400', 'scale-105', 'shadow-lg')
                         }, 2000)
                    }
               }, 100)
          }
     }

     const handleScrollToText = (commentId) => {
          // Find the highlighted span with this comment ID
          const highlightedElement = document.querySelector(`[data-comment-id="${commentId}"]`)

          if (highlightedElement) {
               // Scroll to the element
               highlightedElement.scrollIntoView({ behavior: 'smooth', block: 'center' })

               // Add flash effect
               highlightedElement.classList.add('ring-4', 'ring-blue-500', 'scale-110')
               setTimeout(() => {
                    highlightedElement.classList.remove('ring-4', 'ring-blue-500', 'scale-110')
               }, 2000)
          }
     }

     // **NEW: Paste Handler - Preserves Formatting**
     const handlePaste = useCallback(
          (event) => {
               event.preventDefault()

               const clipboardData = event.clipboardData

               // Try to get HTML first
               const html = clipboardData.getData('text/html')
               const text = clipboardData.getData('text/plain')

               if (html && html.trim()) {
                    try {
                         const parsed = parseHTMLToSlate(html)

                         if (parsed.length > 0) {
                              Transforms.insertFragment(editor, parsed)

                              return
                         }
                    } catch (error) {
                         throw new Error(error)
                    }
               }

               // Fallback to plain text if no HTML or parsing failed
               if (text) {
                    const lines = text.split('\n').filter((line) => line.trim())
                    const fragment = lines.map((line) => ({
                         type: 'paragraph',
                         children: [{ text: line }]
                    }))
                    Transforms.insertFragment(editor, fragment)
               }
          },
          [editor]
     )

     const renderElement = useCallback((props) => <Element {...props} />, [])
     const renderLeaf = useCallback(
          (props) => (
               <Leaf
                    {...props}
                    comments={comments}
               />
          ),
          [comments]
     )

     const handleKeyDown = (event) => {
          for (const hotkey in HOTKEYS) {
               if (isHotkey(hotkey, event)) {
                    event.preventDefault()
                    const mark = HOTKEYS[hotkey]
                    toggleMark(editor, mark)
               }
          }
     }

     // Calculate unresolved comments count
     const unresolvedCommentsCount = comments.filter((c) => !c.resolved).length

     if (loading) {
          return (
               <div className="h-screen flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500">Loading document...</p>
               </div>
          )
     }

     return (
          <div className="h-screen flex flex-col bg-gray-50 document-editor-container">
               {/* Header - Professional Gradient */}
               <div className="bg-gradient-to-r from-[#121640] via-[#1a1f5c] to-[#121640] border-b border-blue-500/30 px-6 py-4 shadow-2xl">
                    <div className="flex items-center justify-between">
                         {/* Left Side - Title */}
                         <div className="flex items-center gap-3 flex-1 min-w-0">
                              {user?.role === 'user' || user?.role === 'executive' || isFinalized ? (
                                   <h1 className="text-xl font-semibold text-white truncate max-w-sm">{title}</h1>
                              ) : (
                                   <Input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="text-xl font-semibold border-none shadow-none focus-visible:ring-2 focus-visible:ring-blue-300 max-w-xs bg-white/5 text-white placeholder:text-white/60 backdrop-blur-md hover:bg-white/10 transition-all"
                                        placeholder="Document title..."
                                   />
                              )}
                              {lastSaved && (
                                   <span
                                        className="text-sm font-medium text-white flex items-center gap-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-3 py-1.5 rounded-full backdrop-blur-md cursor-help whitespace-nowrap flex-shrink-0"
                                        title={`Last saved on ${lastSaved.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at ${lastSaved.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`}>
                                        <Check className="h-4 w-4" />
                                        <span className="text-xs">Saved:</span>
                                        {lastSaved.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at{' '}
                                        {lastSaved.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                        {lastUpdatedBy && <span className="ml-1">by {lastUpdatedBy}</span>}
                                   </span>
                              )}

                              {/* Document Type Selector */}
                              {currentDocumentType && (
                                   <div className="relative flex-shrink-0">
                                        <button
                                             onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                                             className="text-sm font-medium text-white flex items-center gap-2 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-400/30 px-3 py-1.5 rounded-full backdrop-blur-md hover:bg-blue-500/30 transition-all whitespace-nowrap">
                                             <FileType className="h-4 w-4" />
                                             <span>{currentDocumentType.name}</span>
                                             <ChevronDown className="h-3 w-3" />
                                        </button>

                                        {showTypeDropdown && (
                                             <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[200px] z-50">
                                                  {documentTypes.map((type) => (
                                                       <button
                                                            key={type._id}
                                                            onClick={() => handleDocumentTypeChange(type._id)}
                                                            className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                                                                 type._id === currentDocumentType._id
                                                                      ? 'bg-orange-50 text-orange-700 font-medium'
                                                                      : 'text-gray-700'
                                                            }`}>
                                                            <FileType className="h-4 w-4 inline mr-2" />
                                                            {type.name}
                                                       </button>
                                                  ))}
                                             </div>
                                        )}
                                   </div>
                              )}
                         </div>

                         {/* Right Side - Actions */}
                         <div className="flex items-center gap-2">
                              {!isFinalized && (
                                   <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleSave(false)}
                                        disabled={isSaving}
                                        className="bg-white/20 text-white hover:text-white border-white/30 hover:bg-white/30 backdrop-blur-sm">
                                        <Save className="h-4 w-4 mr-1" />
                                        {isSaving ? 'Saving...' : 'Save'}
                                   </Button>
                              )}

                              {/* {isFinalized && (
                                   <div className="bg-green-500/90 text-white px-3 py-1.5 rounded-md flex items-center gap-1 text-sm font-medium backdrop-blur-sm">
                                        <Check className="h-4 w-4" />
                                        Finalized
                                   </div>
                              )} */}

                              <Button
                                   variant="outline"
                                   size="sm"
                                   onClick={() => setShowCommentsSidebar(!showCommentsSidebar)}
                                   className="bg-white/20 text-white hover:text-white border-white/30 hover:bg-white/30  backdrop-blur-sm relative">
                                   <MessageSquare className="h-4 w-4 mr-1" />
                                   Comments
                                   {unresolvedCommentsCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-red-500 text-white hover:text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                                             {unresolvedCommentsCount}
                                        </span>
                                   )}
                              </Button>

                              {/* Share button - only for draft status */}
                              {documentStatus === 'draft' && user?.role !== 'user' && user?.role !== 'executive' && (
                                   <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowShareDialog(true)}
                                        className="bg-white/20 text-white border-white/30 hover:text-white  hover:bg-white/30 backdrop-blur-sm">
                                        <Share2 className="h-4 w-4 mr-1" />
                                        Share
                                   </Button>
                              )}

                              {/* Finalize button - only for shared status */}
                              {documentStatus === 'shared' && user?.role !== 'executive' && (
                                   <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFinalizeModal(true)}
                                        className="bg-green-500/90 text-white hover:text-white border-green-400/50 hover:bg-green-600 backdrop-blur-sm">
                                        <Check className="h-4 w-4 mr-1" />
                                        Finalize
                                   </Button>
                              )}

                              {/* Upload button - only for finalized status */}
                              {documentStatus === 'finalized' && user?.role !== 'user' && user?.role !== 'executive' && (
                                   <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleUploadDocument}
                                        className="bg-blue-500/90 text-white hover:text-white border-blue-400/50 hover:bg-blue-600 backdrop-blur-sm">
                                        <Upload className="h-4 w-4 mr-1" />
                                        Upload
                                   </Button>
                              )}

                              {/* Download PDF button - hamesha visible (draft/shared/finalized/uploaded) */}
                              <Button
                                   variant="outline"
                                   size="sm"
                                   onClick={handleDownloadPDF}
                                   disabled={isDownloadingPDF}
                                   title="Download document as PDF"
                                   className="bg-white/20 text-white hover:text-white border-white/30 hover:bg-white/30 backdrop-blur-sm">
                                   <Download className="h-4 w-4 mr-1" />
                                   {isDownloadingPDF ? 'Generating...' : 'Download PDF'}
                              </Button>

                              <Button
                                   variant="ghost"
                                   size="sm"
                                   onClick={() => window.close()}
                                   className="text-white hover:bg-white/20 hover:text-white backdrop-blur-sm">
                                   <X className="h-4 w-4" />
                              </Button>
                         </div>
                    </div>
               </div>
               {/* Main Content Area - Editor + Sidebar */}
               <div className="flex-1 flex overflow-hidden">
                    {/* Editor Area */}
                    <div className="flex-1 overflow-auto">
                         <div className="max-w-5xl mx-auto bg-white shadow-sm my-8 min-h-[calc(100vh-200px)]">
                              <Slate
                                   editor={editor}
                                   initialValue={value}
                                   onChange={handleSlateChange}>
                                   <EditorToolbar editor={editor} />
                                   <div className="px-16 py-12">
                                        <Editable
                                             renderElement={renderElement}
                                             renderLeaf={renderLeaf}
                                             placeholder="Start writing your report..."
                                             spellCheck
                                             autoFocus
                                             readOnly={isFinalized}
                                             onKeyDown={handleKeyDown}
                                             onContextMenu={handleContextMenu}
                                             onClick={handleTextClick}
                                             onPaste={handlePaste}
                                             className="outline-none min-h-[600px]"
                                        />
                                   </div>
                              </Slate>
                         </div>
                    </div>

                    {/* Comments Sidebar - Conditionally Rendered */}
                    {showCommentsSidebar && (
                         <div className="w-80 flex-shrink-0 border-l border-gray-200 bg-white overflow-hidden">
                              <CommentSidebar
                                   comments={comments}
                                   onResolveComment={handleResolveComment}
                                   currentUser={currentUser}
                                   selectedCommentId={selectedCommentId}
                                   onCommentClick={handleScrollToText}
                                   userRole={user?.role}
                                   isResolving={isResolving}
                              />
                         </div>
                    )}
               </div>

               {/* Comment Popup */}
               {showCommentPopup && (
                    <CommentPopup
                         position={commentPopupPosition}
                         selectedText={selectedTextForComment}
                         onClose={() => setShowCommentPopup(false)}
                         onSubmit={handleAddComment}
                         currentUser={currentUser}
                         projectId={projectId}
                         isSubmitting={isAddingComment}
                    />
               )}
               {/* Share Dialog */}
               {showShareDialog && (
                    <ShareDialog
                         content={value}
                         title={title}
                         onClose={() => setShowShareDialog(false)}
                         projectId={projectId}
                         documentId={documentId}
                    />
               )}

               {/* Finalize Modal */}
               {showFinalizeModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                         <div className="bg-white rounded-lg w-full max-w-md shadow-xl p-6">
                              <h3 className="text-lg font-semibold mb-4">Finalize Document?</h3>
                              <p className="text-gray-600 mb-6">
                                   Are you sure you want to mark this document as finalized? This indicates the document is complete and ready for
                                   review.
                              </p>
                              <div className="flex gap-3 justify-end">
                                   <Button
                                        variant="outline"
                                        onClick={() => setShowFinalizeModal(false)}>
                                        Cancel
                                   </Button>
                                   <Button
                                        onClick={handleFinalizeDocument}
                                        className="bg-green-600 hover:bg-green-700">
                                        {isFinalizing ? (
                                             'Finalizing...' // Show loading text
                                        ) : (
                                             <>
                                                  <Check className="h-4 w-4 mr-2" />
                                                  Finalize Document
                                             </>
                                        )}
                                   </Button>
                              </div>
                         </div>
                    </div>
               )}
          </div>
     )
}

// **NEW: HTML to Slate Parser - Enhanced Version**
const parseHTMLToSlate = (html) => {
     const parser = new DOMParser()
     const doc = parser.parseFromString(html, 'text/html')
     const body = doc.body

     // Helper to check if node has formatting
     // const getFormatting = (element) => {
     //      const formatting = {}
     //      let current = element

     //      while (current && current !== body) {
     //           const tagName = current.tagName?.toLowerCase()

     //           // Get computed style if available
     //           const style = current.style
     //           const fontWeight = style?.fontWeight || window.getComputedStyle?.(current)?.fontWeight

     //           // Check for bold - but exclude if font-weight is normal or 400
     //           if (tagName === 'strong' || tagName === 'b') {
     //                // Only apply bold if font-weight is not explicitly normal/400
     //                if (fontWeight && (fontWeight === 'normal' || fontWeight === '400')) {
     //                     // Skip - this is Google Docs wrapping with font-weight: normal
     //                } else {
     //                     formatting.bold = true
     //                }
     //           }

     //           if (tagName === 'em' || tagName === 'i') {
     //                formatting.italic = true
     //           }
     //           if (tagName === 'u') {
     //                formatting.underline = true
     //           }
     //           if (tagName === 'code') {
     //                formatting.code = true
     //           }

     //           current = current.parentElement
     //      }

     //      return formatting
     // }

     // Process inline content (text with formatting)
     const processInlineNodes = (node, inheritedFormatting = {}) => {
          const results = []

          if (node.nodeType === Node.TEXT_NODE) {
               const text = node.textContent
               if (text) {
                    // Keep all text including whitespace for proper formatting
                    results.push({
                         text: text,
                         ...inheritedFormatting
                    })
               }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
               const tagName = node.tagName.toLowerCase()

               // Get formatting from this element
               const currentFormatting = { ...inheritedFormatting }

               // Get style information from inline styles
               const style = node.getAttribute('style') || ''
               const fontWeight = style.match(/font-weight:\s*(\d+|bold|normal)/)?.[1]

               // Check for bold based on font-weight in style attribute
               if (fontWeight) {
                    if (fontWeight === 'bold' || fontWeight === '700' || parseInt(fontWeight) >= 600) {
                         currentFormatting.bold = true
                    } else if (fontWeight === 'normal' || fontWeight === '400' || parseInt(fontWeight) < 600) {
                         // Explicitly not bold - remove any inherited bold
                         delete currentFormatting.bold
                    }
               } else {
                    // No explicit font-weight, check tag names
                    if (tagName === 'strong' || tagName === 'b') {
                         currentFormatting.bold = true
                    }
               }

               if (tagName === 'em' || tagName === 'i') {
                    currentFormatting.italic = true
               }
               if (tagName === 'u') {
                    currentFormatting.underline = true
               }
               if (tagName === 'code') {
                    currentFormatting.code = true
               }

               // Handle line breaks
               if (tagName === 'br') {
                    results.push({ text: '\n', ...inheritedFormatting })
                    return results
               }

               // Process all child nodes with current formatting
               Array.from(node.childNodes).forEach((child) => {
                    const childResults = processInlineNodes(child, currentFormatting)
                    results.push(...childResults)
               })
          }

          return results
     }

     // Process block-level nodes
     const processBlockNode = (node) => {
          if (node.nodeType === Node.TEXT_NODE) {
               const text = node.textContent?.trim()
               if (text) {
                    return {
                         type: 'paragraph',
                         children: [{ text }]
                    }
               }
               return null
          }

          if (node.nodeType === Node.ELEMENT_NODE) {
               const tagName = node.tagName.toLowerCase()

               // Map HTML tags to Slate block types
               switch (tagName) {
                    case 'h1':
                    case 'h2':
                    case 'h3':
                    case 'h4':
                    case 'h5':
                    case 'h6': {
                         const children = processInlineNodes(node)
                         const type = tagName === 'h1' ? 'heading-one' : 'heading-two'
                         return {
                              type,
                              children: children.length > 0 ? children : [{ text: '' }]
                         }
                    }

                    case 'p': {
                         const children = processInlineNodes(node)

                         // Check if this paragraph should be a heading based on font-size
                         // const style = node.getAttribute('style') || ''
                         const hasChildren = node.children.length > 0

                         // Check first child's font size if it exists
                         let fontSize = null
                         if (hasChildren && node.children[0]) {
                              const childStyle = node.children[0].getAttribute('style') || ''
                              const fontSizeMatch = childStyle.match(/font-size:\s*(\d+(?:\.\d+)?)(pt|px)/i)
                              if (fontSizeMatch) {
                                   fontSize = parseFloat(fontSizeMatch[1])
                              }
                         }

                         // Convert large font sizes to headings
                         // Google Docs typically uses: 16pt+ for H1, 14pt for H2, 11pt for normal
                         if (fontSize) {
                              if (fontSize >= 16) {
                                   return {
                                        type: 'heading-one',
                                        children: children.length > 0 ? children : [{ text: '' }]
                                   }
                              } else if (fontSize >= 14) {
                                   return {
                                        type: 'heading-two',
                                        children: children.length > 0 ? children : [{ text: '' }]
                                   }
                              }
                         }

                         // Keep as paragraph
                         // IMPORTANT: Preserve empty paragraphs for spacing
                         return {
                              type: 'paragraph',
                              children: children.length > 0 ? children : [{ text: '' }]
                         }
                    }

                    case 'blockquote': {
                         const children = processInlineNodes(node)
                         return {
                              type: 'block-quote',
                              children: children.length > 0 ? children : [{ text: '' }]
                         }
                    }

                    case 'ul': {
                         const items = Array.from(node.children)
                              .map((li) => {
                                   if (li.tagName.toLowerCase() === 'li') {
                                        const children = processInlineNodes(li)
                                        return {
                                             type: 'list-item',
                                             children: children.length > 0 ? children : [{ text: '' }]
                                        }
                                   }
                                   return null
                              })
                              .filter(Boolean)

                         return {
                              type: 'bulleted-list',
                              children: items.length > 0 ? items : [{ type: 'list-item', children: [{ text: '' }] }]
                         }
                    }

                    case 'ol': {
                         const items = Array.from(node.children)
                              .map((li) => {
                                   if (li.tagName.toLowerCase() === 'li') {
                                        const children = processInlineNodes(li)
                                        return {
                                             type: 'list-item',
                                             children: children.length > 0 ? children : [{ text: '' }]
                                        }
                                   }
                                   return null
                              })
                              .filter(Boolean)

                         return {
                              type: 'numbered-list',
                              children: items.length > 0 ? items : [{ type: 'list-item', children: [{ text: '' }] }]
                         }
                    }

                    case 'table': {
                         const rows = []

                         // Process thead, tbody, and direct tr elements
                         Array.from(node.children).forEach((child) => {
                              const childTag = child.tagName.toLowerCase()

                              if (childTag === 'thead' || childTag === 'tbody' || childTag === 'tfoot') {
                                   // Process rows inside thead/tbody/tfoot
                                   Array.from(child.children).forEach((row) => {
                                        if (row.tagName.toLowerCase() === 'tr') {
                                             const cells = Array.from(row.children)
                                                  .filter((cell) => {
                                                       const cellTag = cell.tagName.toLowerCase()
                                                       return cellTag === 'td' || cellTag === 'th'
                                                  })
                                                  .map((cell) => {
                                                       const cellTag = cell.tagName.toLowerCase()
                                                       const children = processInlineNodes(cell)
                                                       return {
                                                            type: 'table-cell',
                                                            isHeader: cellTag === 'th',
                                                            children: children.length > 0 ? children : [{ text: '' }]
                                                       }
                                                  })

                                             if (cells.length > 0) {
                                                  rows.push({
                                                       type: 'table-row',
                                                       children: cells
                                                  })
                                             }
                                        }
                                   })
                              } else if (childTag === 'tr') {
                                   // Direct tr elements
                                   const cells = Array.from(child.children)
                                        .filter((cell) => {
                                             const cellTag = cell.tagName.toLowerCase()
                                             return cellTag === 'td' || cellTag === 'th'
                                        })
                                        .map((cell) => {
                                             const cellTag = cell.tagName.toLowerCase()
                                             const children = processInlineNodes(cell)
                                             return {
                                                  type: 'table-cell',
                                                  isHeader: cellTag === 'th',
                                                  children: children.length > 0 ? children : [{ text: '' }]
                                             }
                                        })

                                   if (cells.length > 0) {
                                        rows.push({
                                             type: 'table-row',
                                             children: cells
                                        })
                                   }
                              }
                         })

                         return {
                              type: 'table',
                              children:
                                   rows.length > 0
                                        ? rows
                                        : [
                                               {
                                                    type: 'table-row',
                                                    children: [{ type: 'table-cell', children: [{ text: '' }] }]
                                               }
                                          ]
                         }
                    }

                    case 'div':
                    case 'article':
                    case 'section':
                    case 'b': // Google Docs wrapper
                    case 'span': {
                         // Process children and return them (unwrap the container)
                         const results = []

                         Array.from(node.childNodes).forEach((child) => {
                              const childResult = processBlockNode(child)
                              if (childResult) {
                                   if (Array.isArray(childResult)) {
                                        results.push(...childResult)
                                   } else {
                                        results.push(childResult)
                                   }
                              }
                         })

                         // If no block children, check if there's inline content
                         if (results.length === 0) {
                              const inlineChildren = processInlineNodes(node)
                              if (inlineChildren.length > 0 && inlineChildren.some((c) => c.text && c.text.trim())) {
                                   return {
                                        type: 'paragraph',
                                        children: inlineChildren
                                   }
                              }
                         }

                         return results.length > 0 ? results : null
                    }

                    default: {
                         // For unknown tags, try to extract text content
                         const children = processInlineNodes(node)
                         if (children.length > 0 && children.some((c) => c.text && c.text.trim())) {
                              return {
                                   type: 'paragraph',
                                   children
                              }
                         }
                         return null
                    }
               }
          }

          return null
     }

     // Process all body children
     const fragment = []

     Array.from(body.childNodes).forEach((node) => {
          const result = processBlockNode(node)

          if (result) {
               if (Array.isArray(result)) {
                    fragment.push(...result)
               } else {
                    fragment.push(result)
               }
          }
     })

     // Clean up and validate fragment
     const cleanedFragment = fragment
          .filter((node) => {
               // Keep nodes with valid structure
               if (!node || !node.type) return false
               if (!node.children || node.children.length === 0) return false

               // KEEP empty paragraphs for spacing (don't remove them)
               // Only remove if completely invalid
               return true
          })
          .map((node) => {
               // Ensure proper structure
               if (node.type && !node.children) {
                    return { ...node, children: [{ text: '' }] }
               }
               return node
          })

     return cleanedFragment.length > 0 ? cleanedFragment : [{ type: 'paragraph', children: [{ text: '' }] }]
}

// Helper functions
const toggleBlock = (editor, format) => {
     const isActive = isBlockActive(editor, format, TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type')
     const isList = LIST_TYPES.includes(format)

     Transforms.unwrapNodes(editor, {
          match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n) && LIST_TYPES.includes(n.type) && !TEXT_ALIGN_TYPES.includes(format),
          split: true
     })

     let newProperties
     if (TEXT_ALIGN_TYPES.includes(format)) {
          newProperties = {
               align: isActive ? undefined : format
          }
     } else {
          newProperties = {
               type: isActive ? 'paragraph' : isList ? 'list-item' : format
          }
     }

     Transforms.setNodes(editor, newProperties)

     if (!isActive && isList) {
          const block = { type: format, children: [] }
          Transforms.wrapNodes(editor, block)
     }
}

const toggleMark = (editor, format) => {
     const isActive = isMarkActive(editor, format)
     if (isActive) {
          Editor.removeMark(editor, format)
     } else {
          Editor.addMark(editor, format, true)
     }
}

const isBlockActive = (editor, format, blockType = 'type') => {
     const { selection } = editor
     if (!selection) return false

     const [match] = Array.from(
          Editor.nodes(editor, {
               at: Editor.unhangRange(editor, selection),
               match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n) && n[blockType] === format
          })
     )

     return !!match
}

const isMarkActive = (editor, format) => {
     const marks = Editor.marks(editor)
     return marks ? marks[format] === true : false
}

const Element = ({ attributes, children, element }) => {
     const style = { textAlign: element.align }
     switch (element.type) {
          case 'block-quote':
               return (
                    <blockquote
                         style={style}
                         {...attributes}
                         className="border-l-4 border-gray-300 pl-4 italic my-4">
                         {children}
                    </blockquote>
               )
          case 'bulleted-list':
               return (
                    <ul
                         style={style}
                         {...attributes}
                         className="list-disc list-inside my-4">
                         {children}
                    </ul>
               )
          case 'heading-one':
               return (
                    <h1
                         style={style}
                         {...attributes}
                         className="text-3xl font-bold my-4">
                         {children}
                    </h1>
               )
          case 'heading-two':
               return (
                    <h2
                         style={style}
                         {...attributes}
                         className="text-2xl font-bold my-3">
                         {children}
                    </h2>
               )
          case 'list-item':
               return (
                    <li
                         style={style}
                         {...attributes}
                         className="ml-4">
                         {children}
                    </li>
               )
          case 'numbered-list':
               return (
                    <ol
                         style={style}
                         {...attributes}
                         className="list-decimal list-inside my-4">
                         {children}
                    </ol>
               )
          case 'table':
               return (
                    <table
                         {...attributes}
                         className="border-collapse border border-gray-300 my-4 w-full">
                         <tbody>{children}</tbody>
                    </table>
               )
          case 'table-row':
               return (
                    <tr
                         {...attributes}
                         className="border border-gray-300">
                         {children}
                    </tr>
               )
          case 'table-cell': {
               const CellTag = element.isHeader ? 'th' : 'td'
               return (
                    <CellTag
                         {...attributes}
                         className={`border border-gray-300 px-4 py-2 ${element.isHeader ? 'bg-gray-100 font-bold text-left' : ''}`}>
                         {children}
                    </CellTag>
               )
          }
          default:
               return (
                    <p
                         style={style}
                         {...attributes}
                         className="my-2">
                         {children}
                    </p>
               )
     }
}

const Leaf = ({ attributes, children, leaf }) => {
     if (leaf.bold) {
          children = <strong>{children}</strong>
     }
     if (leaf.code) {
          children = <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">{children}</code>
     }
     if (leaf.italic) {
          children = <em>{children}</em>
     }
     if (leaf.underline) {
          children = <u>{children}</u>
     }

     if (leaf.highlighted && leaf.commentId) {
          return (
               <span
                    {...attributes}
                    className="bg-yellow-200 cursor-pointer hover:bg-yellow-300 transition-all duration-300"
                    data-comment-id={leaf.commentId}
                    title="Click to view comment">
                    {children}
               </span>
          )
     }

     return <span {...attributes}>{children}</span>
}

const isHotkey = (hotkey, event) => {
     const keys = hotkey.split('+')
     const modKey = keys[0] === 'mod' ? event.ctrlKey || event.metaKey : false
     const key = keys[1]
     return modKey && event.key === key
}

const initialValue = [
     {
          type: 'paragraph',
          children: [{ text: 'Start writing your analytics report here...' }]
     }
]

export { toggleBlock, toggleMark, isBlockActive, isMarkActive }
