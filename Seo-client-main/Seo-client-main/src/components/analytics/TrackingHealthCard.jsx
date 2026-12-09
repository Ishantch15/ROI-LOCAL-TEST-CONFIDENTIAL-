import { useEffect, useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'

export default function TrackingHealthCard({ projectId, onTokenExpired }) {
     const { api } = useAuth(); const [health, setHealth] = useState(null); const [checking, setChecking] = useState(false)
     const load = async () => { try { const { data } = await api.get(`/api/v1/projects/${projectId}/google/analytics/tracking-health`); setHealth(data.data) } catch (error) { if (error.response?.status === 401) onTokenExpired?.() } }
     useEffect(() => { if (projectId) load() }, [projectId])
     const verify = async () => { try { setChecking(true); const { data } = await api.post(`/api/v1/projects/${projectId}/google/analytics/verify-tracking`); toast.success(`Tracking check: ${data.data.status}`); load() } catch (error) { toast.error(error.response?.data?.message || 'Could not verify tracking') } finally { setChecking(false) } }
     const status = health?.latestRealtimeCheck?.status || 'not checked'; const tone = status === 'ok' ? 'bg-green-100 text-green-700' : status === 'failing' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
     return <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4"><div className="flex items-center gap-3"><div className="rounded-lg bg-blue-50 p-2"><Activity className="h-5 w-5 text-blue-600" /></div><div><div className="flex gap-2"><h2 className="font-semibold">Tracking health</h2><span className={`rounded-full px-2 py-0.5 text-xs ${tone}`}>{status}</span></div><p className="text-sm text-gray-600">{health ? `Score ${health.score}/100 · ${health.trackingGaps.length} zero-session days in the last 30 days.` : 'Check whether GA4 is receiving data.'}</p></div></div><Button variant="outline" onClick={verify} disabled={checking}><RefreshCw className={`mr-2 h-4 w-4 ${checking ? 'animate-spin' : ''}`} />Verify tracking</Button></div>
}
