import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { X, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { userApi } from '@/lib/document.api'

export default function CommentPopup({ position, selectedText, onClose, onSubmit, projectId, isSubmitting }) {
     const [comment, setComment] = useState('')
     const [showMentions, setShowMentions] = useState(false)
     // eslint-disable-next-line no-unused-vars
     const [mentionSearch, setMentionSearch] = useState('')
     const [filteredUsers, setFilteredUsers] = useState([])
     const [allUsers, setAllUsers] = useState([])
     const [cursorPosition, setCursorPosition] = useState(0)
     const [mentionStartPos, setMentionStartPos] = useState(-1)
     const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
     const [mentions, setMentions] = useState([]) // Track all mentions with positions
     const textareaRef = useRef(null)
     const popupRef = useRef(null)

     useEffect(() => {
          textareaRef.current?.focus()
          loadAssociateUsers()
     }, [])

     // Load associate users from API
     const loadAssociateUsers = async () => {
          try {
               const response = await userApi.getAssociateUsers(projectId)
               const users = response.data.map((item) => ({
                    _id: item.user._id,
                    fullName: item.user.fullName,
                    role: item.user.role,
                    avatar: item.user.fullName[0].toUpperCase()
               }))
               setAllUsers(users)
          } catch (error) {
               throw new Error(error)
          }
     }

     // Handle @ mention detection
     useEffect(() => {
          const lastAtIndex = comment.lastIndexOf('@', cursorPosition)
          const textAfterAt = comment.substring(lastAtIndex + 1, cursorPosition)
          const hasSpaceAfterAt = textAfterAt.includes(' ')

          if (lastAtIndex !== -1 && !hasSpaceAfterAt && lastAtIndex < cursorPosition) {
               setShowMentions(true)
               setMentionSearch(textAfterAt.toLowerCase())
               setMentionStartPos(lastAtIndex)

               const filtered = allUsers.filter((user) => user.fullName.toLowerCase().includes(textAfterAt.toLowerCase()))
               setFilteredUsers(filtered)
               setSelectedMentionIndex(0)
          } else {
               setShowMentions(false)
               setMentionStartPos(-1)
          }
     }, [comment, cursorPosition, allUsers])

     const handleTextChange = (e) => {
          const newText = e.target.value
          setComment(newText)
          setCursorPosition(e.target.selectionStart)

          // Check if any tracked mentions have been removed from the text
          const updatedMentions = mentions.filter((mention) => {
               const mentionText = `@${mention.fullName}`
               const mentionInText = newText.substring(mention.startIndex, mention.startIndex + mention.length)
               return mentionInText === mentionText
          })

          // Update mentions if any were removed
          if (updatedMentions.length !== mentions.length) {
               setMentions(updatedMentions)
          }
     }

     const handleKeyDown = (e) => {
          if (showMentions && filteredUsers.length > 0) {
               if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setSelectedMentionIndex((prev) => (prev + 1) % filteredUsers.length)
               } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setSelectedMentionIndex((prev) => (prev - 1 + filteredUsers.length) % filteredUsers.length)
               } else if (e.key === 'Enter' || e.key === 'Tab') {
                    e.preventDefault()
                    insertMention(filteredUsers[selectedMentionIndex])
               } else if (e.key === 'Escape') {
                    setShowMentions(false)
               }
          } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
               e.preventDefault()
               handleSubmit()
          }
     }

     const insertMention = (user) => {
          const beforeMention = comment.substring(0, mentionStartPos)
          const afterMention = comment.substring(cursorPosition)
          const mentionText = `@${user.fullName}`
          const newComment = `${beforeMention}${mentionText} ${afterMention}`

          // Calculate the actual position and length in the new text
          const actualStartIndex = mentionStartPos
          const actualLength = mentionText.length

          // Track this mention
          const newMention = {
               userId: user._id,
               startIndex: actualStartIndex,
               length: actualLength,
               fullName: user.fullName
          }

          // Update positions of mentions that come after this insertion
          const updatedExistingMentions = mentions.map((m) => {
               if (m.startIndex >= cursorPosition) {
                    // Adjust position for mentions after insertion point
                    return {
                         ...m,
                         startIndex: m.startIndex + (mentionText.length + 1) // +1 for space
                    }
               }
               return m
          })

          // Add new mention to the list
          setMentions([...updatedExistingMentions, newMention])

          setComment(newComment)
          setShowMentions(false)

          // Set cursor after the inserted mention
          setTimeout(() => {
               const newPos = mentionStartPos + mentionText.length + 1
               textareaRef.current?.setSelectionRange(newPos, newPos)
               textareaRef.current?.focus()
               setCursorPosition(newPos)
          }, 0)
     }

     const handleSubmit = () => {
          if (!comment.trim()) {
               toast.error('Please enter a comment')
               return
          }

          // Use tracked mentions (from dropdown selections)
          // No need to parse from text - we already have accurate mention data
          const commentData = {
               text: comment,
               mentions: mentions, // Use tracked mentions
               selectedText
          }

          onSubmit(commentData)
          onClose()
     }

     return (
          <>
               <div
                    className="fixed inset-0 z-40"
                    onClick={onClose}
               />
               <div
                    ref={popupRef}
                    className="fixed z-50 bg-white rounded-lg shadow-2xl border border-gray-200 w-80"
                    style={{
                         top: `${position.y}px`,
                         left: `${position.x}px`
                    }}>
                    <div className="p-4">
                         <div className="flex items-center justify-between mb-3">
                              <div>
                                   <h3 className="font-medium text-sm">Add Comment</h3>
                                   <p className="text-xs text-gray-500 mt-0.5">
                                        On: &apos;<span className="font-medium">{selectedText}</span>&apos;
                                   </p>
                              </div>
                              <button
                                   onClick={onClose}
                                   className="text-gray-400 hover:text-gray-600 p-1">
                                   <X className="h-4 w-4" />
                              </button>
                         </div>

                         <div className="relative">
                              <Textarea
                                   ref={textareaRef}
                                   value={comment}
                                   onChange={handleTextChange}
                                   onKeyDown={handleKeyDown}
                                   placeholder="Type @ to mention someone..."
                                   className="min-h-[80px] text-sm resize-none"
                              />

                              {/* Mention dropdown */}
                              {showMentions && filteredUsers.length > 0 && (
                                   <div className="absolute bottom-full left-0 mb-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto z-10">
                                        {filteredUsers.map((user, index) => (
                                             <button
                                                  key={user._id}
                                                  onMouseDown={(e) => {
                                                       e.preventDefault()
                                                       insertMention(user)
                                                  }}
                                                  className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-gray-50 ${
                                                       index === selectedMentionIndex ? 'bg-blue-50' : ''
                                                  }`}>
                                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium">
                                                       {user.avatar}
                                                  </div>
                                                  <div className="flex-1 min-w-0">
                                                       <div className="text-sm font-medium text-gray-900 truncate">{user.fullName}</div>
                                                       <div className="text-xs text-gray-500 truncate capitalize">{user.role}</div>
                                                  </div>
                                             </button>
                                        ))}
                                   </div>
                              )}
                         </div>

                         <div className="flex items-center justify-between mt-3">
                              <p className="text-xs text-gray-400">Ctrl+Enter to send</p>
                              <div className="flex gap-2">
                                   <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={onClose}>
                                        Cancel
                                   </Button>
                                   <Button
                                        size="sm"
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className="gap-1">
                                        {isSubmitting ? (
                                             'Adding...' // ← Show loading text
                                        ) : (
                                             <>
                                                  <Send className="h-3 w-3" />
                                                  Comment
                                             </>
                                        )}
                                   </Button>
                              </div>
                         </div>
                    </div>
               </div>
          </>
     )
}
