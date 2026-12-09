import { useState } from 'react'
import { Database, FileSearch, Tags } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'

export default function SearchOperations({ projectId, dateRange, onTokenExpired }) {
     const { api } = useAuth()
     const [running, setRunning] = useState('')
     const execute = async (name, url, body = {}) => {
          try { setRunning(name); await api.post(`/api/v1/projects/${projectId}${url}`, { startDate: dateRange.startDate, endDate: dateRange.endDate, ...body }); toast.success(`${name} completed`) } catch (error) { if (error.response?.status === 401) onTokenExpired?.(); else toast.error(error.response?.data?.message || `${name} could not complete`) } finally { setRunning('') }
     }
     const tools = [
          { name: 'Sync tracked keywords', detail: 'Creates daily ranking history for saved tracked keywords.', icon: Database, url: '/search-console/tracked-keywords/sync' },
          { name: 'Sync sitemap health', detail: 'Retrieves sitemap status, warnings and errors.', icon: FileSearch, url: '/search-console/sitemaps/sync' },
          { name: 'Sync brand split', detail: 'Calculates branded and non-branded performance from saved terms.', icon: Tags, url: '/search-console/brand-split/sync' }
     ]
     return <div className="grid gap-4 md:grid-cols-3">{tools.map(({ name, detail, icon: Icon, url }) => <div key={name} className="rounded-xl border bg-white p-5"><Icon className="mb-3 h-5 w-5 text-blue-600" /><h3 className="font-semibold">{name}</h3><p className="mt-1 min-h-10 text-sm text-gray-600">{detail}</p><Button className="mt-4" variant="outline" disabled={Boolean(running)} onClick={() => execute(name, url)}>{running === name ? 'Working…' : 'Run now'}</Button></div>)}</div>
}
