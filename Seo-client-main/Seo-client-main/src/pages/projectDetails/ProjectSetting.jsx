import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Settings, Map, Plus, Trash2, Link, RotateCcw, Save, Check, Loader2 } from 'lucide-react'

export default function ProjectSettings() {
     const { projectId } = useParams()

     const [settingsOpen, setSettingsOpen] = useState(true)
     const [sitemaps, setSitemaps] = useState([])
     const [newSitemap, setNewSitemap] = useState('')
     const [saved, setSaved] = useState(false)
     const [saving, setSaving] = useState(false)
     const [adding, setAdding] = useState(false)
     const [error, setError] = useState('')
     const [loadingUrls, setLoadingUrls] = useState(true)

     const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL || ''

     useEffect(() => {
          const fetchSavedUrls = async () => {
               try {
                    const res = await fetch(`${baseUrl}/api/sitemap/${projectId}`)
                    if (!res.ok) return
                    const data = await res.json()
                    if (data.success && Array.isArray(data.data)) {
                         setSitemaps(
                              data.data.map((item) => ({
                                   id: item._id,
                                   value: item.url
                              }))
                         )
                    }
               } catch {
                    // silent
               } finally {
                    setLoadingUrls(false)
               }
          }

          if (projectId) fetchSavedUrls()
     }, [projectId])

     const validateURL = (url) => {
          try {
               new URL(url)
               return true
          } catch {
               return false
          }
     }

     const addSitemap = () => {
          const t = newSitemap.trim()
          if (!t) {
               setError('Please enter a sitemap URL')
               return
          }
          if (!validateURL(t)) {
               setError('Please enter a valid URL (must start with https://)')
               return
          }
          if (sitemaps.find((s) => s.value === t)) {
               setError('This sitemap has already been added')
               return
          }
          setSitemaps((p) => [...p, { id: Date.now(), value: t }])
          setNewSitemap('')
          setError('')
          setAdding(false)
     }

     const handleSave = async () => {
          if (saving) return
          setError('')
          setSaving(true)

          try {
               const res = await fetch(`${baseUrl}/api/sitemap/save`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                         projectId,
                         urls: sitemaps.map((s) => s.value)
                    })
               })

               if (!res.ok) {
                    setError(`Server error (${res.status}). Please try again.`)
                    return
               }

               const data = await res.json()

               if (data.success) {
                    setSaved(true)
                    setTimeout(() => setSaved(false), 2500)
               } else {
                    setError(data.error || 'Failed to save. Please try again.')
               }
          } catch {
               setError('Something went wrong. Please check your connection and try again.')
          } finally {
               setSaving(false)
          }
     }

     return (
          <div className="p-6 bg-[#f5f4ef] min-h-screen">
               <div className="bg-white rounded-2xl border border-[#e8e6df] overflow-hidden shadow-sm">
                    <div
                         className="flex items-center justify-between px-7 py-4 border-b border-[#f0ede6] cursor-pointer select-none hover:bg-[#fafaf8] transition-colors"
                         onClick={() => setSettingsOpen((o) => !o)}>
                         <div className="flex items-center gap-3">
                              <div
                                   className="w-9 h-9 rounded-lg flex items-center justify-center"
                                   style={{ background: 'linear-gradient(135deg,#f4a23a,#e8404a)' }}>
                                   <Settings
                                        size={15}
                                        color="white"
                                   />
                              </div>
                              <div>
                                   <div className="text-[15px] font-semibold text-[#1a1a1a] tracking-tight">Project Settings</div>
                                   <div className="text-xs text-[#9e9b94] mt-0.5">Configure sitemaps and crawl preferences</div>
                              </div>
                         </div>
                         <span
                              className="text-[#aaa] transition-transform duration-200"
                              style={{ display: 'inline-block', transform: settingsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                              ▾
                         </span>
                    </div>

                    {settingsOpen && (
                         <div className="px-7 py-6">
                              <div className="flex items-center gap-2 text-[11.5px] font-bold text-[#5a5750] uppercase tracking-wider mb-2">
                                   <Map size={15} /> Sitemap URLs
                              </div>

                              {loadingUrls ? (
                                   <div className="flex items-center gap-2 text-[13px] text-[#aaa] py-4">
                                        <Loader2
                                             size={14}
                                             className="animate-spin"
                                        />
                                        Loading saved sitemaps...
                                   </div>
                              ) : (
                                   <>
                                        {sitemaps.map((s) => (
                                             <div
                                                  key={s.id}
                                                  className="flex items-center gap-3 bg-[#fafaf8] border border-[#e8e6df] rounded-xl px-4 py-2.5 mb-2 hover:border-[#f4a23a] hover:shadow-[0_0_0_3px_rgba(244,162,58,0.07)] transition-all">
                                                  <Link
                                                       size={13}
                                                       className="text-[#f4a23a] flex-shrink-0"
                                                  />
                                                  <span className="flex-1 text-[12.5px] text-[#2d2b28] font-medium break-all">{s.value}</span>
                                                  <button
                                                       onClick={() => setSitemaps((p) => p.filter((x) => x.id !== s.id))}
                                                       className="text-[#ccc] hover:text-[#e8404a] hover:bg-[#fde8e8] p-1.5 rounded-md transition-colors">
                                                       <Trash2 size={13} />
                                                  </button>
                                             </div>
                                        ))}

                                        {sitemaps.length === 0 && !adding && (
                                             <div className="text-center text-[12.5px] text-[#bbb] py-3">No sitemaps added yet.</div>
                                        )}

                                        {adding ? (
                                             <div className="mt-2">
                                                  <div
                                                       className="flex gap-2"
                                                       style={{ animation: 'slideDown 0.18s ease' }}>
                                                       <input
                                                            className={`flex-1 border rounded-lg px-3 py-2.5 text-sm outline-none font-[inherit] transition-all
                          ${
                               error
                                    ? 'border-[#e8404a] shadow-[0_0_0_3px_rgba(232,64,74,0.1)]'
                                    : 'border-[#e8e6df] focus:border-[#f4a23a] focus:shadow-[0_0_0_3px_rgba(244,162,58,0.1)]'
                          }`}
                                                            placeholder="https://yoursite.com/sitemap.xml"
                                                            value={newSitemap}
                                                            onChange={(e) => {
                                                                 setNewSitemap(e.target.value)
                                                                 setError('')
                                                            }}
                                                            onKeyDown={(e) => e.key === 'Enter' && addSitemap()}
                                                            autoFocus
                                                       />
                                                       <button
                                                            onClick={addSitemap}
                                                            className="text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-opacity hover:opacity-90"
                                                            style={{ background: 'linear-gradient(135deg,#f4a23a,#f06b47)' }}>
                                                            Add
                                                       </button>
                                                       <button
                                                            onClick={() => {
                                                                 setAdding(false)
                                                                 setNewSitemap('')
                                                                 setError('')
                                                            }}
                                                            className="bg-[#f5f4ef] text-[#6b6862] border border-[#e0ddd6] text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#eceae3] transition-colors">
                                                            Cancel
                                                       </button>
                                                  </div>
                                                  {error && <p className="text-[#e8404a] text-xs mt-1.5">⚠ {error}</p>}
                                             </div>
                                        ) : (
                                             <button
                                                  onClick={() => setAdding(true)}
                                                  className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-[#d0cdc6] rounded-lg py-2.5 text-[13px] text-[#aaa] font-medium mt-1.5 hover:border-[#f4a23a] hover:text-[#f4a23a] hover:bg-[rgba(244,162,58,0.03)] transition-all">
                                                  <Plus size={14} /> Add Sitemap URL
                                             </button>
                                        )}
                                   </>
                              )}

                              {error && !adding && <p className="text-[#e8404a] text-xs mt-3">⚠ {error}</p>}

                              <div className="h-px bg-[#f0ede6] my-5" />

                              <div className="flex justify-end gap-2">
                                   <button
                                        onClick={() => {
                                             setSitemaps([])
                                             setAdding(false)
                                             setNewSitemap('')
                                             setError('')
                                        }}
                                        disabled={saving}
                                        className="bg-white text-[#6b6862] border border-[#e0ddd6] text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-[#f5f4ef] transition-colors flex items-center gap-2 disabled:opacity-50">
                                        <RotateCcw size={13} /> Reset
                                   </button>
                                   <button
                                        onClick={handleSave}
                                        disabled={saving || saved}
                                        className={`text-white text-sm font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:translate-y-0 ${
                                             saved ? 'shadow-green-200' : 'shadow-orange-200'
                                        }`}
                                        style={{
                                             background: saved ? 'linear-gradient(135deg,#43a047,#2e7d32)' : 'linear-gradient(135deg,#f4a23a,#e8404a)'
                                        }}>
                                        {saving ? (
                                             <>
                                                  <Loader2
                                                       size={13}
                                                       className="animate-spin"
                                                  />{' '}
                                                  Saving...
                                             </>
                                        ) : saved ? (
                                             <>
                                                  <Check size={13} /> Saved!
                                             </>
                                        ) : (
                                             <>
                                                  <Save size={13} /> Save Settings
                                             </>
                                        )}
                                   </button>
                              </div>
                         </div>
                    )}
               </div>

               <style>{`@keyframes slideDown { from { opacity:0; transform:translateY(-5px); } to { opacity:1; transform:translateY(0); } }`}</style>
          </div>
     )
}
