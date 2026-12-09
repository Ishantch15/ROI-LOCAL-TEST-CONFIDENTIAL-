import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Map, Search, Sparkles, ArrowRight, RefreshCw, Plus, MessageCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { documentApi } from '@/lib/document.api'
import DocumentTypeSelector from '@/components/documents/DocumentTypeSelector'
import { useAuth } from '@/context/AuthContext'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Checkbox } from '@/components/ui/checkbox'
import { FaReddit } from 'react-icons/fa'

function SuggestionRow({ topic, type, projectId, source }) {
     const [creating, setCreating] = useState(false)
     const [created, setCreated] = useState(false)
     const [showTypeSelector, setShowTypeSelector] = useState(false)

     const handleCreate = () => {
          setShowTypeSelector(true)
     }

     const handleTypeSelected = async (documentType) => {
          setShowTypeSelector(false)
          setCreating(true)

          try {
               await documentApi.createDocument(projectId, topic, `Content for: ${topic}\n\nStart writing...`, documentType._id, true, 'reddit')

               setCreated(true)
               toast.success('Document created! Redirecting to Documents...')
          } catch (err) {
               toast.error(err.message || 'Failed to create document. Please try again.')
          } finally {
               setCreating(false)
          }
     }

     return (
          <>
               <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-[#e8e5de] hover:border-[#d4a574] hover:shadow-sm transition-all group">
                    {source === 'reddit' ? (
                         <FaReddit
                              size={18}
                              className="text-[#ff4500] shrink-0"
                         />
                    ) : (
                         <Sparkles
                              size={16}
                              className="text-[#c97b3a] shrink-0"
                         />
                    )}
                    <span className="flex-1 text-sm text-[#2a2a2a] font-medium">{topic}</span>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#fef0e6] text-[#c97b3a] border border-[#f4d4b0] shrink-0">
                         {type}
                    </span>
                    <button
                         onClick={handleCreate}
                         disabled={creating}
                         className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 disabled:cursor-not-allowed"
                         style={{
                              background: created ? 'linear-gradient(135deg,#43a047,#2e7d32)' : 'linear-gradient(135deg,#f4a23a,#e8404a)',
                              color: 'white',
                              opacity: creating ? 0.7 : 1,
                              boxShadow: created ? '0 1px 8px rgba(67,160,71,0.2)' : '0 1px 8px rgba(244,162,58,0.2)'
                         }}>
                         {creating ? (
                              <>
                                   <RefreshCw
                                        size={11}
                                        className="animate-spin"
                                   />{' '}
                                   Creating...
                              </>
                         ) : created ? (
                              <>✓ Created</>
                         ) : (
                              <>
                                   <Plus size={11} /> Add to document
                              </>
                         )}
                    </button>
               </div>

               <DocumentTypeSelector
                    isOpen={showTypeSelector}
                    onClose={() => setShowTypeSelector(false)}
                    onSelect={handleTypeSelected}
               />
          </>
     )
}

function SuggestionsSection({ title, items, projectId, source }) {
     const [visibleCount, setVisibleCount] = useState(8)

     const handleLoadMore = () => {
          setVisibleCount((prev) => prev + 8)
     }

     const visibleItems = items.slice(0, visibleCount)

     return (
          <div className="mt-6">
               <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-[#e8e5de]" />
                    <span className="text-xs font-semibold text-[#9e9b94] uppercase tracking-widest px-2">
                         {title} ({items.length})
                    </span>
                    <div className="h-px flex-1 bg-[#e8e5de]" />
               </div>
               <div className="flex flex-col gap-2">
                    {visibleItems.map((item) => (
                         <SuggestionRow
                              key={item.id}
                              topic={item.topic}
                              type={item.type}
                              projectId={projectId}
                              source={source}
                         />
                    ))}
               </div>
               {visibleCount < items.length && (
                    <div className="flex justify-center mt-5">
                         <button
                              onClick={handleLoadMore}
                              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#c97b3a] bg-[#fef0e6] border border-[#f4d4b0] rounded-xl hover:bg-[#f4d4b0] transition-colors shadow-sm">
                              <RefreshCw size={14} /> Load Next 8
                         </button>
                    </div>
               )}
          </div>
     )
}

export default function ContentSuggestion() {
     const { projectId } = useParams()
     const { api } = useAuth()

     const [isRedditSheetOpen, setIsRedditSheetOpen] = useState(false)
     const [projectKeywords, setProjectKeywords] = useState([])
     const [selectedKeywords, setSelectedKeywords] = useState([])

     const [sitemapLoading, setSitemapLoading] = useState(false)
     const [searchConsoleLoading, setSearchConsoleLoading] = useState(false)
     const [redditLoading, setRedditLoading] = useState(false)
     const [sitemapDone, setSitemapDone] = useState(false)
     const [searchConsoleDone, setSearchConsoleDone] = useState(false)
     const [redditDone, setRedditDone] = useState(false)
     const [sitemapError, setSitemapError] = useState('')
     const [contentSuggestions, setContentSuggestions] = useState([])
     const [redditSuggestions, setRedditSuggestions] = useState([])

     const handleSitemapAnalysis = async () => {
          setSitemapLoading(true)
          setSitemapDone(false)
          setSitemapError('')

          const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL || ''

          try {
               const res = await fetch(`${baseUrl}/api/content-suggestions/run-sitemap-analysis`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectId })
               })

               if (!res.ok) {
                    setSitemapError(`Server error (${res.status}). Please try again.`)
                    return
               }

               const data = await res.json()

               if (data.success) {
                    const suggestions = data.data.contentSuggestions.map((topic, index) => ({
                         id: index + 1,
                         topic,
                         type: 'Suggestion'
                    }))
                    setContentSuggestions(suggestions)
                    setSitemapDone(true)
               } else {
                    setSitemapError(data.error || 'Analysis failed. Please try again.')
               }
          } catch {
               setSitemapError('Something went wrong. Please try again.')
          } finally {
               setSitemapLoading(false)
          }
     }

     const handleSearchConsoleAnalysis = () => {
          setSearchConsoleLoading(true)
          setSearchConsoleDone(false)
          setTimeout(() => {
               setSearchConsoleLoading(false)
               setSearchConsoleDone(true)
          }, 2000)
     }

     const handleRedditAnalysis = async () => {
          setRedditLoading(true)
          setRedditDone(false)
          try {
               const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)
               if (response.data.success) {
                    setProjectKeywords(response.data.data.targetKeywords || [])
               } else {
                    setProjectKeywords([])
               }
               setIsRedditSheetOpen(true)
          } catch (err) {
               if (err.response && err.response.status === 404) {
                    setProjectKeywords([])
                    setIsRedditSheetOpen(true)
               } else {
                    toast.error('An error occurred while fetching keywords')
               }
          } finally {
               setRedditLoading(false)
          }
     }

     const handleSendRedditAnalysis = async () => {
          if (selectedKeywords.length === 0) {
               toast.error('Please select at least one keyword')
               return
          }

          setIsRedditSheetOpen(false)
          setRedditLoading(true)
          setRedditDone(false)

          try {
               const webhookUrl = import.meta.env.VITE_N8N_REDDIT_WEBHOOK_URL
               let topics = []

               if (!webhookUrl) {
                    toast.success('Webhook not found. Showing demo suggestions!')
                    await new Promise((resolve) => setTimeout(resolve, 1500))
                    topics = [
                         'Exploring the Future of Augmented Reality with Apple',
                         'Top 10 Tips for Enhancing Your Productivity with Apple Devices',
                         "Understanding Apple's Environmental Initiatives: A Deep Dive",
                         'How to Choose the Right Apple Device for Your Needs',
                         'The Evolution of Apple Design: A Look Back at Iconic Products'
                    ]
               } else {
                    const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL || ''
                    const res = await fetch(`${baseUrl}/api/content-suggestions/run-reddit-analysis`, {
                         method: 'POST',
                         headers: { 'Content-Type': 'application/json' },
                         body: JSON.stringify({ projectId, keywords: selectedKeywords, webhookUrl })
                    })

                    if (!res.ok) {
                         let errorMsg = `Error from backend proxy: ${res.status}`
                         try {
                              const errData = await res.json()
                              errorMsg = errData.error || errData.details?.message || errorMsg
                         } catch {
                              // ignore
                         }
                         toast.error(errorMsg)
                         setRedditLoading(false)
                         return
                    }

                    const responseJson = await res.json()

                    if (!responseJson.success) {
                         toast.error(responseJson.error || 'Failed to fetch Reddit Analysis')
                         setRedditLoading(false)
                         return
                    }

                    const data = responseJson.data

                    let extractedData = data
                    if (Array.isArray(data) && data.length === 1 && data[0].json) {
                         extractedData = data[0].json
                    } else if (data && data.json && !Array.isArray(data)) {
                         extractedData = data.json
                    }

                    if (extractedData?.topics && Array.isArray(extractedData.topics)) {
                         topics = extractedData.topics
                    } else if (extractedData?.data?.contentSuggestions && Array.isArray(extractedData.data.contentSuggestions)) {
                         topics = extractedData.data.contentSuggestions
                    } else if (Array.isArray(extractedData)) {
                         topics = extractedData
                    } else if (extractedData && typeof extractedData === 'object') {
                         let foundArr = false
                         for (const key in extractedData) {
                              if (Array.isArray(extractedData[key])) {
                                   topics = extractedData[key]
                                   foundArr = true
                                   break
                              } else if (typeof extractedData[key] === 'string') {
                                   try {
                                        const parsed = JSON.parse(extractedData[key])
                                        if (Array.isArray(parsed)) {
                                             topics = parsed
                                             foundArr = true
                                             break
                                        }
                                   } catch {
                                        // ignore
                                   }
                              }
                         }
                         if (!foundArr) {
                              topics = [extractedData.topic || JSON.stringify(extractedData)]
                         }
                    } else {
                         topics = [JSON.stringify(extractedData)]
                    }
               }

               if (topics.length > 0) {
                    const mappedSuggestions = topics
                         .map((topic, index) => {
                              let actualTopic = topic
                              if (actualTopic && typeof actualTopic === 'object' && actualTopic.json) {
                                   actualTopic = actualTopic.json
                              }

                              let topicString =
                                   typeof actualTopic === 'string'
                                        ? actualTopic
                                        : actualTopic?.topic ||
                                          actualTopic?.title ||
                                          actualTopic?.url ||
                                          actualTopic?.name ||
                                          JSON.stringify(actualTopic)

                              if (typeof topicString === 'string' && topicString.trim().startsWith('{') && topicString.trim().endsWith('}')) {
                                   try {
                                        const parsed = JSON.parse(topicString)
                                        topicString = parsed.answer || parsed.topic || parsed.title || Object.values(parsed)[0] || topicString
                                   } catch {
                                        // ignore
                                   }
                              }

                              return {
                                   id: `reddit-${index + 1}`,
                                   topic: typeof topicString === 'string' ? topicString.replace(/^[0-9]+\.\s*/, '') : topicString,
                                   type: 'Suggestion'
                              }
                         })
                         .filter((item) => item.topic && item.topic !== 'undefined' && item.topic !== '{}')

                    setRedditSuggestions(mappedSuggestions)
                    setRedditDone(true)
                    toast.success('Reddit analysis complete!')
               } else {
                    toast.error('n8n returned empty topics')
                    setRedditLoading(false)
               }
          } catch {
               toast.error('Network error calling webhook. Make sure CORS is enabled in n8n.')
               setRedditLoading(false)
          }
     }

     const handleSelectAllKeywords = (checked) => {
          if (checked) {
               setSelectedKeywords(projectKeywords.map((k) => k.name))
          } else {
               setSelectedKeywords([])
          }
     }

     return (
          <div className="p-6 bg-[#f5f4ef] min-h-screen">
               <div className="mb-8">
                    <div className="flex items-center gap-3 mb-1">
                         <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
                              style={{ background: 'linear-gradient(135deg,#f4a23a,#e8404a)' }}>
                              <Sparkles
                                   size={16}
                                   color="white"
                              />
                         </div>
                         <h1 className="text-2xl font-bold text-[#1a1a1a] tracking-tight">Content Suggestion</h1>
                    </div>
                    <p className="text-sm text-[#9e9b94] ml-12">Run analysis to generate AI-powered content suggestions for your website</p>
               </div>

               <div className="flex gap-4">
                    <div className="flex-1">
                         <button
                              onClick={handleSitemapAnalysis}
                              disabled={sitemapLoading}
                              className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0"
                              style={{
                                   background: sitemapDone ? 'linear-gradient(135deg,#43a047,#2e7d32)' : 'linear-gradient(135deg,#f4a23a,#f06b47)',
                                   boxShadow: sitemapDone ? '0 2px 12px rgba(67,160,71,0.25)' : '0 2px 12px rgba(244,162,58,0.25)'
                              }}>
                              {sitemapLoading ? (
                                   <>
                                        <RefreshCw
                                             size={15}
                                             className="animate-spin"
                                        />{' '}
                                        Analysing Sitemap...
                                   </>
                              ) : sitemapDone ? (
                                   <>
                                        <Sparkles size={15} /> Analysis Complete — Run Again
                                   </>
                              ) : (
                                   <>
                                        <Map size={15} /> Analysis for Sitemap{' '}
                                        <ArrowRight
                                             size={14}
                                             className="ml-auto"
                                        />
                                   </>
                              )}
                         </button>
                         {sitemapDone && (
                              <p className="text-center text-[11.5px] text-[#43a047] font-medium mt-2">
                                   ✓ Sitemap analysis complete. Check results below.
                              </p>
                         )}
                         {sitemapError && <p className="text-center text-[11.5px] text-[#e8404a] font-medium mt-2">⚠ {sitemapError}</p>}
                    </div>

                    <div className="flex-1">
                         <button
                              onClick={handleSearchConsoleAnalysis}
                              disabled={searchConsoleLoading}
                              className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0"
                              style={{
                                   background: searchConsoleDone
                                        ? 'linear-gradient(135deg,#43a047,#2e7d32)'
                                        : 'linear-gradient(135deg,#e8404a,#c62828)',
                                   boxShadow: searchConsoleDone ? '0 2px 12px rgba(67,160,71,0.25)' : '0 2px 12px rgba(232,64,74,0.2)'
                              }}>
                              {searchConsoleLoading ? (
                                   <>
                                        <RefreshCw
                                             size={15}
                                             className="animate-spin"
                                        />{' '}
                                        Analysing Search Console...
                                   </>
                              ) : searchConsoleDone ? (
                                   <>
                                        <Sparkles size={15} /> Analysis Complete — Run Again
                                   </>
                              ) : (
                                   <>
                                        <Search size={15} /> Analysis for Search Console{' '}
                                        <ArrowRight
                                             size={14}
                                             className="ml-auto"
                                        />
                                   </>
                              )}
                         </button>
                         {searchConsoleDone && (
                              <p className="text-center text-[11.5px] text-[#43a047] font-medium mt-2">
                                   ✓ Search Console analysis complete. Check results below.
                              </p>
                         )}
                    </div>

                    <div className="flex-1">
                         <button
                              onClick={handleRedditAnalysis}
                              disabled={redditLoading}
                              className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0"
                              style={{
                                   background: redditDone ? 'linear-gradient(135deg,#43a047,#2e7d32)' : 'linear-gradient(135deg,#ff4500,#cc3700)',
                                   boxShadow: redditDone ? '0 2px 12px rgba(67,160,71,0.25)' : '0 2px 12px rgba(255,69,0,0.2)'
                              }}>
                              {redditLoading ? (
                                   <>
                                        <RefreshCw
                                             size={15}
                                             className="animate-spin"
                                        />{' '}
                                        Analysing Reddit...
                                   </>
                              ) : redditDone ? (
                                   <>
                                        <Sparkles size={15} /> Analysis Complete — Run Again
                                   </>
                              ) : (
                                   <>
                                        <MessageCircle size={15} /> Analysis for Reddit{' '}
                                        <ArrowRight
                                             size={14}
                                             className="ml-auto"
                                        />
                                   </>
                              )}
                         </button>
                         {redditDone && (
                              <p className="text-center text-[11.5px] text-[#43a047] font-medium mt-2">
                                   ✓ Reddit analysis complete. Check results below.
                              </p>
                         )}
                    </div>
               </div>

               {sitemapDone && contentSuggestions.length > 0 && (
                    <SuggestionsSection
                         title="Sitemap Suggestions"
                         items={contentSuggestions}
                         projectId={projectId}
                    />
               )}

               {redditDone && redditSuggestions.length > 0 && (
                    <SuggestionsSection
                         title="Reddit Analysis Suggestions"
                         items={redditSuggestions}
                         projectId={projectId}
                         source="reddit"
                    />
               )}

               <Sheet
                    open={isRedditSheetOpen}
                    onOpenChange={setIsRedditSheetOpen}>
                    <SheetContent
                         side="right"
                         className="w-[400px] sm:w-[500px] overflow-y-auto bg-white flex flex-col">
                         <SheetHeader className="mb-6">
                              <SheetTitle className="text-xl">Target Keywords</SheetTitle>
                              <SheetDescription>Select the keywords you want to use for Reddit Analysis.</SheetDescription>
                         </SheetHeader>

                         <div className="flex-1 overflow-y-auto mb-6">
                              {projectKeywords.length === 0 ? (
                                   <div className="text-center py-8 text-gray-500">
                                        No target keywords found for this project. Please add them in the project settings.
                                   </div>
                              ) : (
                                   <div className="divide-y divide-gray-100 border border-gray-200 rounded-md">
                                        <div className="p-3 bg-gray-50 flex items-center gap-3 rounded-t-md">
                                             <Checkbox
                                                  id="select-all"
                                                  checked={projectKeywords.length > 0 && selectedKeywords.length === projectKeywords.length}
                                                  onCheckedChange={handleSelectAllKeywords}
                                             />
                                             <label
                                                  htmlFor="select-all"
                                                  className="text-sm font-semibold text-gray-700 cursor-pointer">
                                                  Select All
                                             </label>
                                        </div>
                                        {projectKeywords.map((keyword) => (
                                             <div
                                                  key={keyword.name}
                                                  className="p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                                                  <Checkbox
                                                       id={`keyword-${keyword.name}`}
                                                       checked={selectedKeywords.includes(keyword.name)}
                                                       onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                 setSelectedKeywords([...selectedKeywords, keyword.name])
                                                            } else {
                                                                 setSelectedKeywords(selectedKeywords.filter((k) => k !== keyword.name))
                                                            }
                                                       }}
                                                  />
                                                  <label
                                                       htmlFor={`keyword-${keyword.name}`}
                                                       className="text-sm font-medium leading-none cursor-pointer flex-1 py-1">
                                                       {keyword.name}
                                                  </label>
                                             </div>
                                        ))}
                                   </div>
                              )}
                         </div>

                         <div className="mt-auto pt-4 border-t border-gray-200">
                              <button
                                   onClick={handleSendRedditAnalysis}
                                   disabled={selectedKeywords.length === 0 || projectKeywords.length === 0}
                                   className="w-full py-2.5 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                   style={{ background: 'linear-gradient(135deg,#ff4500,#cc3700)' }}>
                                   Send
                              </button>
                         </div>
                    </SheetContent>
               </Sheet>
          </div>
     )
}
