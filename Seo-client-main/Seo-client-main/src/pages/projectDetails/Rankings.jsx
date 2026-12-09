import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import DateRangePicker from '@/components/analytics/DateRangePicker'
import PerformanceTab from '@/components/console/PerformanceTabs'
import TopQueriesTab from '@/components/console/TopQueriesTabs'
import TopPagesTab from '@/components/console/TopPagesTab'
import DevicesTab from '@/components/console/DevicesTab'
import CountriesTab from '@/components/console/CountriesTab'
import KeywordExplorer from '@/components/console/KeywordExplorer'
import SearchOperations from '@/components/console/SearchOperations'
import { cn } from '@/lib/utils'

import {
     Trash2,
     RefreshCw,
     Search,
     MousePointer,
     Eye,
     TrendingUp,
     AlertTriangle,
     Link2Off,
     CalendarDays,
     Calendar,
     X,
     CheckCircle2
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import GoogleButton from 'react-google-button'
import toast from 'react-hot-toast'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { format as formatDateFns, subDays } from 'date-fns'

const getDefaultDateRange = () => {
     const endDate = new Date()
     const startDate = subDays(endDate, 29)
     return {
          startDate: formatDateFns(startDate, 'yyyy-MM-dd'),
          endDate: formatDateFns(endDate, 'yyyy-MM-dd'),
          startDateObj: startDate,
          endDateObj: endDate
     }
}

export default function SearchConsole() {
     const { projectId } = useParams()
     const { api } = useAuth()
     const [consoleProperty, setConsoleProperty] = useState(null)
     const [isConnected, setIsConnected] = useState(false)
     const [sites, setSites] = useState([])
     const [selectedSite, setSelectedSite] = useState(null)
     const [consoleData, setConsoleData] = useState(null)
     const [performanceData, setPerformanceData] = useState(null)
     const [showModal, setShowModal] = useState(false)
     const [isConnecting, setIsConnecting] = useState(false)
     const [isLoading, setIsLoading] = useState(true)
     const [isRefreshing, setIsRefreshing] = useState(false)

     // Token expiration handling states
     const [tokenExpired, setTokenExpired] = useState(false)
     const [showReconnectModal, setShowReconnectModal] = useState(false)
     const [expiredConnectionEmail, setExpiredConnectionEmail] = useState('')
     const [hasShownExpiredToast, setHasShownExpiredToast] = useState(false)
     const processingTokenExpiration = useRef(false)

     // Date range states
     const [showDateRangeSidePanel, setShowDateRangeSidePanel] = useState(false)
     const [dateRange, setDateRange] = useState(getDefaultDateRange())
     const [compareRange, setCompareRange] = useState(null)
     const [isCompareEnabled, setIsCompareEnabled] = useState(false)
     const datePickerApplyFnRef = useRef(null)

     // Target keywords state
     const [targetKeywords, setTargetKeywords] = useState([])

     useEffect(() => {
          if (projectId) {
               checkConnectionStatus()
          }

          const messageListener = (event) => {
               if (event.origin === window.location.origin && event.data?.type === 'oauth_success' && event.data?.authType === 'console') {
                    setTokenExpired(false)
                    setShowReconnectModal(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    fetchConsoleSites()
               }
          }

          window.addEventListener('message', messageListener)
          return () => window.removeEventListener('message', messageListener)
     }, [projectId])

     // Fetch data when date range changes (only performance data, queries are handled by TopQueriesTab)
     useEffect(() => {
          if (isConnected && !tokenExpired && dateRange?.startDate && dateRange?.endDate) {
               fetchConsoleData()
               fetchPerformanceData()
          }
     }, [dateRange, compareRange, isCompareEnabled, isConnected, tokenExpired])

     // Helper function to check if error is token expiration
     const isTokenExpiredError = (error) => {
          const errorMessage = error.response?.data?.message?.toLowerCase() || ''
          return (
               error.response?.status === 401 &&
               (errorMessage.includes('connection_expired') ||
                    errorMessage.includes('connection has expired') ||
                    errorMessage.includes('reconnect') ||
                    errorMessage.includes('refresh token') ||
                    errorMessage.includes('token has expired') ||
                    errorMessage.includes('please reconnect your google account'))
          )
     }

     // Helper function to handle token expiration
     const handleTokenExpiration = () => {
          if (tokenExpired || processingTokenExpiration.current) {
               return
          }

          processingTokenExpiration.current = true
          setTokenExpired(true)
          setIsConnected(false)
          setConsoleData(null)
          setPerformanceData(null)
          setTargetKeywords([])

          if (consoleProperty?.email) {
               setExpiredConnectionEmail(consoleProperty.email)
          }

          setShowReconnectModal(true)

          if (!hasShownExpiredToast) {
               setHasShownExpiredToast(true)
               toast.error('Your Search Console connection has expired. Please reconnect your account.')
          }

          setTimeout(() => {
               processingTokenExpiration.current = false
          }, 1000)
     }

     // Check if project already has Console connected
     const checkConnectionStatus = async () => {
          try {
               setIsLoading(true)
               const response = await api.get(`/api/v1/projects/${projectId}`)

               if (response.data?.data?.googleSearchConsoleProperty) {
                    setConsoleProperty(response.data.data.googleSearchConsoleProperty)
                    setIsConnected(true)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    await Promise.all([fetchConsoleData(), fetchPerformanceData(), fetchTargetKeywords()])
               } else {
                    setIsConnected(false)
                    setConsoleProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    setTargetKeywords([])
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    if (error.response?.data?.data?.googleSearchConsoleProperty) {
                         setConsoleProperty(error.response.data.data.googleSearchConsoleProperty)
                    }
                    handleTokenExpiration()
               } else {
                    setIsConnected(false)
                    setConsoleProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    setTargetKeywords([])
               }
          } finally {
               setIsLoading(false)
          }
     }

     // Start OAuth flow for Console
     const handleAddSite = async () => {
          try {
               const response = await api.get(`/api/v1/auth/google/console?projectId=${projectId}`)

               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Could not connect to Google Search Console')
               }
          }
     }

     // Handle reconnection flow
     const handleReconnect = async () => {
          try {
               setIsConnecting(true)
               const response = await api.get(`/api/v1/auth/google/console?projectId=${projectId}`)

               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    setShowReconnectModal(false)
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Could not start reconnection process')
          } finally {
               setIsConnecting(false)
          }
     }

     // Fetch Console sites after OAuth success
     const fetchConsoleSites = async () => {
          try {
               const response = await api.get(`/api/v1/google/console/sites?projectId=${projectId}`)

               if (response.status === 200) {
                    setSites(response.data.data.sites || [])
                    setShowModal(true)

                    if (response.data.data.sites?.length > 0) {
                         const previousSite = response.data.data.sites.find((site) => site.siteUrl === consoleProperty?.siteUrl)
                         setSelectedSite(previousSite?.siteUrl || response.data.data.sites[0].siteUrl)
                    }
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch Search Console sites')
               }
          }
     }

     // Save selected site to project
     const handleConnect = async () => {
          if (!selectedSite) {
               toast.error('Please select a site')
               return
          }

          setIsConnecting(true)
          try {
               const response = await api.post('/api/v1/google/console/save', {
                    projectId,
                    siteUrl: selectedSite
               })

               if (response.status === 200) {
                    setConsoleProperty(response.data.data.property)
                    setIsConnected(true)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    setShowModal(false)
                    setShowReconnectModal(false)
                    toast.success('Search Console connected successfully!')

                    fetchConsoleData()
                    fetchPerformanceData()
                    fetchTargetKeywords()
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to save Search Console property')
               }
          } finally {
               setIsConnecting(false)
          }
     }

     // Fetch console data (pages, devices, countries only)
     const fetchConsoleData = async () => {
          try {
               setIsRefreshing(true)

               const params = {
                    dimensions: 'page,device,country',
                    startDate: dateRange.startDate,
                    endDate: dateRange.endDate
               }

               if (isCompareEnabled && compareRange) {
                    params.compareStartDate = compareRange.startDate
                    params.compareEndDate = compareRange.endDate
               }

               const response = await api.get(`/api/v1/google/console/data/${projectId}`, { params })

               if (response.status === 200) {
                    setConsoleData(response.data.data)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch console data')
               }
          } finally {
               setIsRefreshing(false)
          }
     }

     // Fetch performance data
     const fetchPerformanceData = async () => {
          try {
               const params = {
                    startDate: dateRange.startDate,
                    endDate: dateRange.endDate
               }

               if (isCompareEnabled && compareRange) {
                    params.compareStartDate = compareRange.startDate
                    params.compareEndDate = compareRange.endDate
               }

               const response = await api.get(`/api/v1/google/console/performance/${projectId}`, { params })

               if (response.status === 200) {
                    setPerformanceData(response.data.data)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch performance data')
               }
          }
     }

     // Fetch target keywords
     const fetchTargetKeywords = async () => {
          const response = await api.get(`/api/v1/admin/projects/${projectId}/target-keywords`)
          if (response.status === 200) {
               setTargetKeywords(response.data.data?.targetKeywords || [])
          }
     }

     // Remove Console connection
     const handleRemoveConnection = async () => {
          try {
               const response = await api.delete(`/api/v1/auth/google/console/${projectId}`)

               if (response.status === 200) {
                    setConsoleProperty(null)
                    setIsConnected(false)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    setConsoleData(null)
                    setPerformanceData(null)
                    setTargetKeywords([])
                    setSites([])
                    setSelectedSite(null)
                    setExpiredConnectionEmail('')
                    toast.success('Search Console connection removed successfully')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to remove Search Console connection')
          }
     }

     // Date range handlers
     const handleDateRangeChange = (newDateRange) => {
          setDateRange(newDateRange)
     }

     const handleCompareRangeChange = (newCompareRange) => {
          setCompareRange(newCompareRange)
     }

     const handleCompareEnabledChange = (enabled) => {
          setIsCompareEnabled(enabled)
          if (!enabled) {
               setCompareRange(null)
          }
     }

     const handlePanelApplyAndClose = () => {
          if (datePickerApplyFnRef.current) {
               const success = datePickerApplyFnRef.current()
               if (success) {
                    setShowDateRangeSidePanel(false)
               } else {
                    toast.error('Please select a valid date range before applying.')
               }
          } else {
               setShowDateRangeSidePanel(false)
          }
     }

     const displayDateRangeOnButton = () => {
          const start = formatDateFns(dateRange.startDateObj, 'MMM d, yy')
          const end = formatDateFns(dateRange.endDateObj, 'MMM d, yy')
          if (isCompareEnabled && compareRange?.startDateObj && compareRange?.endDateObj) {
               const compareStart = formatDateFns(compareRange.startDateObj, 'MMM d, yy')
               const compareEnd = formatDateFns(compareRange.endDateObj, 'MMM d, yy')
               return `${start} - ${end} vs ${compareStart} - ${compareEnd}`
          }
          return `${start} - ${end}`
     }

     // Process console data by dimensions (devices and countries only - pages removed)
     const processConsoleData = () => {
          if (!consoleData?.rows) return { devices: [], countries: [] }

          const devices = []
          const countries = []

          consoleData.rows.forEach((row) => {
               const keys = row.keys || []
               const dimensions = consoleData.dimensions || ['device', 'country']

               const dimensionMap = {}
               dimensions.forEach((dim, index) => {
                    dimensionMap[dim] = keys[index] || 'N/A'
               })

               if (dimensions.includes('device')) {
                    const existing = devices.find((d) => d.device === dimensionMap.device)
                    if (existing) {
                         existing.clicks += row.clicks || 0
                         existing.impressions += row.impressions || 0
                         existing.ctr = existing.clicks / existing.impressions
                    } else {
                         devices.push({
                              device: dimensionMap.device,
                              clicks: row.clicks || 0,
                              impressions: row.impressions || 0,
                              ctr: row.ctr || 0,
                              position: row.position || 0
                         })
                    }
               }

               if (dimensions.includes('country')) {
                    const existing = countries.find((c) => c.country === dimensionMap.country)
                    if (existing) {
                         existing.clicks += row.clicks || 0
                         existing.impressions += row.impressions || 0
                         existing.ctr = existing.clicks / existing.impressions
                    } else {
                         countries.push({
                              country: dimensionMap.country,
                              clicks: row.clicks || 0,
                              impressions: row.impressions || 0,
                              ctr: row.ctr || 0,
                              position: row.position || 0
                         })
                    }
               }
          })

          devices.sort((a, b) => b.clicks - a.clicks)
          countries.sort((a, b) => b.clicks - a.clicks)

          return { devices, countries }
     }

     const { devices, countries } = processConsoleData()

     // Format number
     const formatNumber = (num) => {
          if (num >= 1000000) {
               return (num / 1000000).toFixed(1) + 'M'
          } else if (num >= 1000) {
               return (num / 1000).toFixed(1) + 'K'
          }
          return num.toLocaleString()
     }

     // Calculate percentage change for comparison
     const calculatePercentageChange = (current, previous) => {
          if (!previous || previous === 0) return current > 0 ? 100 : 0
          return ((current - previous) / previous) * 100
     }

     // Get comparison data summary if available
     const getComparisonSummary = () => {
          if (!performanceData?.comparisonData) return null

          const current = performanceData.summary
          const previous = performanceData.comparisonData.summary

          return {
               clicksChange: calculatePercentageChange(current.totalClicks, previous.totalClicks),
               impressionsChange: calculatePercentageChange(current.totalImpressions, previous.totalImpressions),
               ctrChange: calculatePercentageChange(current.averageCtr, previous.averageCtr),
               positionChange: calculatePercentageChange(current.averagePosition, previous.averagePosition)
          }
     }

     const comparisonSummary = getComparisonSummary()

     // Reconnection Modal Component
     const ReconnectModal = () => (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
                    <div className="p-6">
                         <div className="flex items-center justify-between mb-6">
                              <h2 className="text-xl font-semibold text-gray-900">Reconnect Search Console</h2>
                              <button
                                   className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                   onClick={() => setShowReconnectModal(false)}>
                                   ✕
                              </button>
                         </div>

                         <div className="mb-6">
                              <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg mb-4">
                                   <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0" />
                                   <div className="text-sm text-orange-800">
                                        <p className="font-medium">Connection Expired</p>
                                        <p>Your Search Console connection has expired and needs to be renewed.</p>
                                   </div>
                              </div>

                              {expiredConnectionEmail && (
                                   <div className="text-sm text-gray-600 mb-4">
                                        <span className="font-medium">Previous account:</span> {expiredConnectionEmail}
                                   </div>
                              )}

                              <p className="text-sm text-gray-600">
                                   Click below to reconnect your Google Search Console account. You can use the same account or connect a different
                                   one.
                              </p>
                         </div>

                         <div className="flex gap-3 pt-2">
                              <Button
                                   variant="outline"
                                   onClick={() => setShowReconnectModal(false)}
                                   disabled={isConnecting}
                                   className="flex-1">
                                   Later
                              </Button>
                              <Button
                                   onClick={handleReconnect}
                                   disabled={isConnecting}
                                   className="flex-1">
                                   {isConnecting ? 'Connecting...' : 'Reconnect'}
                              </Button>
                         </div>
                    </div>
               </div>
          </div>
     )

     // Modal Component
     const ConnectModal = () => {
          return (
               <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
                         <div className="p-6">
                              <div className="flex items-center justify-between mb-6">
                                   <h2 className="text-xl font-semibold text-gray-900">Connect Google Search Console</h2>
                                   <button
                                        className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                        onClick={() => setShowModal(false)}>
                                        ✕
                                   </button>
                              </div>

                              <div className="mb-6">
                                   <label className="block text-sm font-medium text-gray-700 mb-3">Select a verified site:</label>
                                   <select
                                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        value={selectedSite || ''}
                                        onChange={(e) => setSelectedSite(e.target.value)}>
                                        <option value="">Select a site</option>
                                        {sites.map((site) => (
                                             <option
                                                  key={site.siteUrl}
                                                  value={site.siteUrl}>
                                                  {site.siteUrl}
                                             </option>
                                        ))}
                                   </select>
                              </div>

                              <div className="flex gap-3 pt-2">
                                   <Button
                                        variant="outline"
                                        onClick={() => setShowModal(false)}
                                        disabled={isConnecting}
                                        className="flex-1">
                                        Cancel
                                   </Button>
                                   <Button
                                        onClick={handleConnect}
                                        disabled={!selectedSite || isConnecting}
                                        className="flex-1">
                                        {isConnecting ? 'Connecting...' : 'Connect'}
                                   </Button>
                              </div>
                         </div>
                    </div>
               </div>
          )
     }

     if (isLoading) {
          return (
               <div className="min-h-screen bg-gray-50">
                    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                         <Skeleton className="h-8 w-48 mb-8" />
                         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                              {[...Array(4)].map((_, i) => (
                                   <Skeleton
                                        key={i}
                                        className="h-32"
                                   />
                              ))}
                         </div>
                    </div>
               </div>
          )
     }

     return (
          <div className="min-h-screen bg-gray-50">
               <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-10">
                         <h1 className="text-3xl font-bold text-gray-900 mb-3">Google Search Console</h1>
                         <p className="text-lg text-gray-600">Monitor your site&apos;s search performance and appearance in Google Search results</p>
                    </div>

                    {/* Token Expiration Warning */}
                    {tokenExpired && (
                         <Alert className="mb-6 bg-orange-50 border-orange-200">
                              <Link2Off className="h-4 w-4 text-orange-600" />
                              <AlertTitle className="text-orange-800">Connection Expired</AlertTitle>
                              <AlertDescription className="text-orange-700">
                                   Your Google Search Console connection has expired. Please reconnect your account to continue accessing your data.
                                   <Button
                                        variant="link"
                                        className="p-0 h-auto ml-2 text-orange-600 hover:text-orange-800"
                                        onClick={() => setShowReconnectModal(true)}>
                                        Reconnect now
                                   </Button>
                              </AlertDescription>
                         </Alert>
                    )}

                    {/* Connection Card */}
                    <div className="bg-gradient-to-r from-amber-50 to-amber-50 rounded-xl shadow-sm border border-gray-200 mb-8">
                         <div className="px-6 py-5 border-b border-gray-100">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                   <div>
                                        <h2 className="text-xl font-semibold text-gray-900 mb-1">Connection Status</h2>
                                        <p className="text-gray-600">
                                             {isConnected && !tokenExpired
                                                  ? 'Your Search Console is connected'
                                                  : 'Connect your Search Console account'}
                                        </p>
                                   </div>
                                   {isConnected && !tokenExpired && consoleProperty && (
                                        <div className="flex flex-wrap gap-3">
                                             <Button
                                                  variant="outline"
                                                  size="sm"
                                                  onClick={() => {
                                                       setHasShownExpiredToast(false)
                                                       fetchConsoleData()
                                                       fetchPerformanceData()
                                                       fetchTargetKeywords()
                                                  }}>
                                                  <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                                  Refresh
                                             </Button>
                                             <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                       <Button
                                                            variant="destructive"
                                                            size="sm">
                                                            <Trash2
                                                                 size={16}
                                                                 className="mr-2"
                                                            />
                                                            Disconnect
                                                       </Button>
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                       <AlertDialogHeader>
                                                            <AlertDialogTitle>Disconnect Search Console?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                 This will remove the Search Console connection from this project. You can reconnect
                                                                 anytime.
                                                            </AlertDialogDescription>
                                                       </AlertDialogHeader>
                                                       <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={handleRemoveConnection}>Disconnect</AlertDialogAction>
                                                       </AlertDialogFooter>
                                                  </AlertDialogContent>
                                             </AlertDialog>
                                        </div>
                                   )}
                                   {tokenExpired && (
                                        <div className="flex flex-wrap gap-3">
                                             <Button
                                                  variant="default"
                                                  size="sm"
                                                  onClick={() => setShowReconnectModal(true)}
                                                  className="bg-orange-600 hover:bg-orange-700">
                                                  <Link2Off className="h-4 w-4 mr-2" />
                                                  Reconnect
                                             </Button>
                                        </div>
                                   )}
                              </div>
                         </div>
                         <div className="px-6 py-5">
                              {!isConnected || tokenExpired ? (
                                   <div className="text-center py-8">
                                        <p className="text-gray-600 mb-6 text-base">
                                             {tokenExpired ? 'Search Console connection expired.' : 'No Search Console connected to this project.'}
                                        </p>
                                        <GoogleButton
                                             label={tokenExpired ? 'Reconnect Search Console' : 'Connect Search Console'}
                                             onClick={tokenExpired ? handleReconnect : handleAddSite}
                                        />
                                   </div>
                              ) : (
                                   <div className="flex flex-wrap items-center gap-4">
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                             <CheckCircle2 className="h-4 w-4" />
                                             Connected
                                        </div>
                                        <div className="text-sm text-gray-600 flex flex-wrap items-center gap-2">
                                             <span className="font-medium">{consoleProperty?.siteUrl}</span>
                                             <span>•</span>
                                             <span>{consoleProperty?.email}</span>
                                        </div>
                                   </div>
                              )}
                         </div>
                    </div>

                    {/* Search Console Data */}
                    {isConnected && !tokenExpired && (performanceData || consoleData) && (
                         <>
                              {/* Metrics Cards with Comparison */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                   <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                             <h3 className="text-sm font-medium text-blue-900">Total Clicks</h3>
                                             <MousePointer className="w-5 h-5 text-blue-900" />
                                        </div>
                                        <div className="space-y-1">
                                             <div className="text-2xl font-bold text-blue-900">
                                                  {formatNumber(performanceData?.summary?.totalClicks || 0)}
                                             </div>
                                             {isCompareEnabled && comparisonSummary && (
                                                  <div
                                                       className={`text-xs font-medium ${comparisonSummary.clicksChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                       {comparisonSummary.clicksChange >= 0 ? '+' : ''}
                                                       {comparisonSummary.clicksChange.toFixed(1)}% vs previous
                                                  </div>
                                             )}
                                             <p className="text-xs text-blue-900">
                                                  {formatDateFns(dateRange.startDateObj, 'MMM d')} - {formatDateFns(dateRange.endDateObj, 'MMM d')}
                                             </p>
                                        </div>
                                   </div>

                                   <div className="bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                             <h3 className="text-sm font-medium text-emerald-900">Impressions</h3>
                                             <Eye className="w-5 h-5 text-emerald-900" />
                                        </div>
                                        <div className="space-y-1">
                                             <div className="text-2xl font-bold text-emerald-900">
                                                  {formatNumber(performanceData?.summary?.totalImpressions || 0)}
                                             </div>
                                             {isCompareEnabled && comparisonSummary && (
                                                  <div
                                                       className={`text-xs font-medium ${comparisonSummary.impressionsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                       {comparisonSummary.impressionsChange >= 0 ? '+' : ''}
                                                       {comparisonSummary.impressionsChange.toFixed(1)}% vs previous
                                                  </div>
                                             )}
                                             <p className="text-xs text-emerald-900">
                                                  {formatDateFns(dateRange.startDateObj, 'MMM d')} - {formatDateFns(dateRange.endDateObj, 'MMM d')}
                                             </p>
                                        </div>
                                   </div>

                                   <div className="bg-gradient-to-br from-violet-100 to-violet-200 rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                             <h3 className="text-sm font-medium text-violet-900">Average CTR</h3>
                                             <TrendingUp className="w-5 h-5 text-violet-900" />
                                        </div>
                                        <div className="space-y-1">
                                             <div className="text-2xl font-bold text-violet-900">
                                                  {((performanceData?.summary?.averageCtr || 0) * 100).toFixed(2)}%
                                             </div>
                                             {isCompareEnabled && comparisonSummary && (
                                                  <div
                                                       className={`text-xs font-medium ${comparisonSummary.ctrChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                       {comparisonSummary.ctrChange >= 0 ? '+' : ''}
                                                       {comparisonSummary.ctrChange.toFixed(1)}% vs previous
                                                  </div>
                                             )}
                                             <p className="text-xs text-violet-900">Click-through rate</p>
                                        </div>
                                   </div>

                                   <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                             <h3 className="text-sm font-medium text-gray-600">Avg. Position</h3>
                                             <Search className="w-5 h-5 text-orange-900" />
                                        </div>
                                        <div className="space-y-1">
                                             <div className="text-2xl font-bold text-orange-900">
                                                  {(performanceData?.summary?.averagePosition || 0).toFixed(1)}
                                             </div>
                                             {isCompareEnabled && comparisonSummary && (
                                                  <div
                                                       className={`text-xs font-medium ${comparisonSummary.positionChange <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                       {comparisonSummary.positionChange <= 0 ? '' : '+'}
                                                       {comparisonSummary.positionChange.toFixed(1)}% vs previous
                                                  </div>
                                             )}
                                             <p className="text-xs text-orange-900">In search results</p>
                                        </div>
                                   </div>
                              </div>

                              {/* Charts and Tables */}
                              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                                   <Tabs
                                        defaultValue="performance"
                                        className="w-full">
                                        <div className="border-b border-gray-200">
                                             <div className="px-6 pt-2 pb-0">
                                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                       <TabsList className="flex justify-start space-x-8 bg-transparent border-0 p-0 h-auto overflow-x-auto scrollbar-hide w-auto">
                                                            <TabsTrigger
                                                                 value="performance"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Performance
                                                            </TabsTrigger>
                                                            <TabsTrigger
                                                                 value="queries"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Top Queries
                                                            </TabsTrigger>
                                                            <TabsTrigger
                                                                 value="keyword-explorer"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Keyword Explorer
                                                            </TabsTrigger>
                                                       <TabsTrigger value="search-operations" className="px-0 pb-2 text-sm font-medium text-gray-600 data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600">
                                                            Search Operations
                                                       </TabsTrigger>
                                                            <TabsTrigger
                                                                 value="pages"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Top Pages
                                                            </TabsTrigger>
                                                            <TabsTrigger
                                                                 value="devices"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Devices
                                                            </TabsTrigger>
                                                            <TabsTrigger
                                                                 value="countries"
                                                                 className="whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 bg-transparent shadow-none">
                                                                 Countries
                                                            </TabsTrigger>
                                                       </TabsList>

                                                       <Button
                                                            variant="outline"
                                                            onClick={() => setShowDateRangeSidePanel(true)}
                                                            className="w-full sm:w-auto text-xs sm:text-sm">
                                                            <CalendarDays className="mr-2 h-4 w-4" />
                                                            <span className="truncate">{displayDateRangeOnButton()}</span>
                                                       </Button>
                                                  </div>
                                             </div>
                                        </div>

                                        <div className="p-6">
                                             <TabsContent value="performance">
                                                  <PerformanceTab
                                                       performanceData={performanceData}
                                                       isCompareEnabled={isCompareEnabled}
                                                       compareRange={compareRange}
                                                  />
                                             </TabsContent>

                                             <TabsContent value="queries">
                                                  <TopQueriesTab
                                                       projectId={projectId}
                                                       targetKeywords={targetKeywords}
                                                       dateRange={dateRange}
                                                       compareRange={compareRange}
                                                       isCompareEnabled={isCompareEnabled}
                                                       onTokenExpired={handleTokenExpiration}
                                                  />
                                             </TabsContent>
                                             <TabsContent value="keyword-explorer">
                                                  <KeywordExplorer projectId={projectId} dateRange={dateRange} onTokenExpired={handleTokenExpiration} />
                                             </TabsContent>
                                             <TabsContent value="search-operations">
                                                  <SearchOperations projectId={projectId} dateRange={dateRange} onTokenExpired={handleTokenExpiration} />
                                             </TabsContent>

                                             <TabsContent value="pages">
                                                  <TopPagesTab
                                                       projectId={projectId}
                                                       dateRange={dateRange}
                                                       compareRange={compareRange}
                                                       isCompareEnabled={isCompareEnabled}
                                                       onTokenExpired={handleTokenExpiration}
                                                  />
                                             </TabsContent>

                                             <TabsContent value="devices">
                                                  <DevicesTab devices={devices} />
                                             </TabsContent>

                                             <TabsContent value="countries">
                                                  <CountriesTab countries={countries} />
                                             </TabsContent>
                                        </div>
                                   </Tabs>
                              </div>
                         </>
                    )}

                    {/* No Data State */}
                    {isConnected && !tokenExpired && !performanceData && !consoleData && !isRefreshing && (
                         <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                              <div className="text-center py-16 p-6">
                                   <div className="text-gray-400 mb-6">
                                        <Search className="h-16 w-16 mx-auto" />
                                   </div>
                                   <h3 className="text-xl font-semibold text-gray-900 mb-3">No Data Available</h3>
                                   <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                        We couldn&apos;t find any Search Console data for this property. This could be because:
                                   </p>
                                   <ul className="text-sm text-gray-500 space-y-2 mb-8 max-w-md mx-auto text-left">
                                        <li className="flex items-center gap-2">
                                             <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                             The site is newly connected and data is still being processed
                                        </li>
                                        <li className="flex items-center gap-2">
                                             <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                             There&apos;s no search traffic in the selected date range
                                        </li>
                                        <li className="flex items-center gap-2">
                                             <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                             The site hasn&apos;t been indexed by Google yet
                                        </li>
                                   </ul>
                                   <Button
                                        onClick={() => {
                                             setHasShownExpiredToast(false)
                                             fetchConsoleData()
                                             fetchPerformanceData()
                                             fetchTargetKeywords()
                                        }}>
                                        <RefreshCw className="h-4 w-4 mr-2" />
                                        Try Again
                                   </Button>
                              </div>
                         </div>
                    )}

                    {/* Modals */}
                    {showModal && <ConnectModal />}
                    {showReconnectModal && <ReconnectModal />}

                    {/* Date Range Side Panel */}
                    {showDateRangeSidePanel && (
                         <>
                              <div
                                   className="fixed inset-0 bg-black/60 dark:bg-black/70 z-40 transition-opacity duration-300 ease-in-out animate-in fade-in-0"
                                   onClick={() => setShowDateRangeSidePanel(false)}
                                   aria-hidden="true"
                              />
                              <div
                                   className={cn(
                                        'fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col',
                                        'transition-transform duration-300 ease-in-out',
                                        showDateRangeSidePanel
                                             ? 'translate-x-0 animate-in slide-in-from-right-full'
                                             : 'translate-x-full animate-out slide-out-to-right-full'
                                   )}
                                   role="dialog"
                                   aria-modal="true"
                                   aria-labelledby="date-range-side-panel-title">
                                   <div className="p-6 border-b flex items-center justify-between bg-orange-500 text-white">
                                        <h3 className="font-medium text-lg flex items-center">
                                             <Calendar
                                                  size={20}
                                                  className="mr-2"
                                             />
                                             Select Date Range
                                        </h3>
                                        <button
                                             className="text-white hover:text-gray-200"
                                             onClick={() => setShowDateRangeSidePanel(false)}>
                                             <X size={24} />
                                        </button>
                                   </div>
                                   <div className="p-6 flex-grow overflow-y-auto">
                                        <DateRangePicker
                                             dateRange={dateRange}
                                             compareRange={compareRange}
                                             onDateRangeChange={handleDateRangeChange}
                                             onCompareRangeChange={handleCompareRangeChange}
                                             onCompareEnabledChange={handleCompareEnabledChange}
                                             setApplyHandler={(applyFn) => {
                                                  datePickerApplyFnRef.current = applyFn()
                                             }}
                                        />
                                   </div>
                                   <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                                        <Button
                                             onClick={handlePanelApplyAndClose}
                                             className="w-full bg-orange-600 hover:bg-orange-700 text-white focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800">
                                             Apply
                                        </Button>
                                   </div>
                              </div>
                         </>
                    )}
               </div>
          </div>
     )
}
