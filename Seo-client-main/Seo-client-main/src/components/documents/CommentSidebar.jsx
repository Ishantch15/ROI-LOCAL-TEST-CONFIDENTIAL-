import { useState } from 'react'
import { MoreVertical, Check } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function CommentSidebar({ comments, onResolveComment, selectedCommentId, onCommentClick, userRole, isResolving }) {
     const [activeDropdown, setActiveDropdown] = useState(null)

     const formatTime = (timestamp) => {
          return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
     }

     const renderCommentText = (text) => {
          // Highlight @mentions in blue
          const parts = text.split(/(@[^\s]+(?:\s+[^\s@]+)*?)(?=\s|$|@)/g)
          return parts.map((part, index) => {
               if (part.startsWith('@')) {
                    return (
                         <span
                              key={index}
                              className="text-blue-600 font-medium">
                              {part}
                         </span>
                    )
               }
               return <span key={index}>{part}</span>
          })
     }

     const displayComments = comments

     return (
          <div className="h-full flex flex-col bg-white">
               {/* Header */}
               <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <h3 className="font-semibold text-gray-900">Comments</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                         {comments.length} comment{comments.length !== 1 ? 's' : ''}
                    </p>
               </div>

               {/* Comments list */}
               <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {displayComments.length === 0 ? (
                         <div className="text-center py-12">
                              <p className="text-gray-400 text-sm">No comments yet</p>
                              <p className="text-gray-400 text-xs mt-1">Right-click on text to add a comment</p>
                         </div>
                    ) : (
                         displayComments.map((comment) => (
                              <div
                                   id={`comment-${comment.id}`}
                                   key={comment.id}
                                   onClick={() => onCommentClick(comment.id)}
                                   className={`bg-gray-50 rounded-lg p-3 border transition-all duration-300 cursor-pointer hover:shadow-md ${
                                        comment.resolved ? 'border-green-200 bg-green-50/50' : 'border-gray-200'
                                   } ${comment.id === selectedCommentId ? 'ring-2 ring-blue-500' : ''}`}>
                                   {/* Comment header */}
                                   <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                                                  {comment.author.name[0]}
                                             </div>
                                             <div className="flex-1 min-w-0">
                                                  <div className="text-sm font-medium text-gray-900 truncate">{comment.author.name}</div>
                                                  <div className="text-xs text-gray-500">{formatTime(comment.timestamp)}</div>
                                             </div>
                                        </div>
                                        {/* Show menu button ONLY for non-user/non-executive AND when comment is UNRESOLVED */}
                                        {!comment.resolved && userRole !== 'user' && userRole !== 'executive' && (
                                             <div className="relative">
                                                  {/* Three-dot menu button */}
                                                  <button
                                                       onClick={(e) => {
                                                            e.stopPropagation()
                                                            setActiveDropdown(activeDropdown === comment.id ? null : comment.id)
                                                       }}
                                                       className="text-gray-400 hover:text-gray-600 p-1">
                                                       <MoreVertical className="h-4 w-4" />
                                                  </button>

                                                  {/* Dropdown menu - ONLY shows "Resolve" option */}
                                                  {activeDropdown === comment.id && (
                                                       <>
                                                            <div
                                                                 className="fixed inset-0 z-10"
                                                                 onClick={(e) => {
                                                                      e.stopPropagation()
                                                                      setActiveDropdown(null)
                                                                 }}
                                                            />
                                                            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20 min-w-[120px]">
                                                                 <button
                                                                      onClick={(e) => {
                                                                           e.stopPropagation()
                                                                           if (!isResolving) {
                                                                                onResolveComment(comment.id)
                                                                                setActiveDropdown(null)
                                                                           }
                                                                      }}
                                                                      disabled={isResolving}
                                                                      className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                                      {/* <Check className="h-3 w-3" /> */}
                                                                      {isResolving ? (
                                                                           <>Resolving...</>
                                                                      ) : (
                                                                           <>
                                                                                <Check className="h-3 w-3" />
                                                                                Resolve
                                                                           </>
                                                                      )}
                                                                 </button>
                                                            </div>
                                                       </>
                                                  )}
                                             </div>
                                        )}
                                   </div>

                                   {/* Selected text reference */}
                                   <div className="mb-2 p-2 bg-white rounded border border-gray-200">
                                        <p className="text-xs text-gray-500 mb-1">On text:</p>
                                        <p className="text-sm font-medium text-gray-700">&apos;{comment.selectedText}&apos;</p>
                                   </div>

                                   {/* Comment text */}
                                   <p className="text-sm text-gray-700 whitespace-pre-wrap">{renderCommentText(comment.text)}</p>

                                   {/* Resolved badge */}
                                   {comment.resolved && (
                                        <div className="mt-2 flex items-center gap-1 text-green-600 text-xs">
                                             <Check className="h-3 w-3" />
                                             Resolved
                                             {comment.resolvedBy && (
                                                  <span className="text-gray-500">
                                                       by {comment.resolvedBy.name} {comment.resolvedAt && `• ${formatTime(comment.resolvedAt)}`}
                                                  </span>
                                             )}
                                        </div>
                                   )}
                              </div>
                         ))
                    )}
               </div>
          </div>
     )
}
