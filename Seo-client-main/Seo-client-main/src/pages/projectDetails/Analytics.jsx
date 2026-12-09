'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { RefreshCw, CheckCircle2, Users, FileText, Target, CalendarDays, X, Calendar, AlertTriangle, Link2Off } from 'lucide-react'
import GoogleButton from 'react-google-button'
import toast from 'react-hot-toast'
import { format as formatDateFns, subDays } from 'date-fns'

import TrafficSourcesTab from '@/components/analytics/TrafficSourcesTab'
import AudienceTab from '@/components/analytics/AudienceTab'
import PagesTab from '@/components/analytics/PagesTab'
import ConversionsTab from '@/components/analytics/ConversionsTab'
import DateRangePicker from '@/components/analytics/DateRangePicker'
import ConnectionModal from '@/components/analytics/ConnectionModal'
import DisconnectDialog from '@/components/analytics/DisconnectDialog'
import TrackingHealthCard from '@/components/analytics/TrackingHealthCard'
import { cn } from '@/lib/utils'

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

export default function AnalyticsReports() {
     const { projectId } = useParams()
     const { api } = useAuth()

     const [analyticsProperty, setAnalyticsProperty] = useState(null)
     const [isConnected, setIsConnected] = useState(false)
     const [isLoading, setIsLoading] = useState(true)
     const [isRefreshing, setIsRefreshing] = useState(false)
     const [showModal, setShowModal] = useState(false)
     const [activeMainTab, setActiveMainTab] = useState('traffic-sources')
     const [showDateRangeSidePanel, setShowDateRangeSidePanel] = useState(false)
     const [dateRange, setDateRange] = useState(getDefaultDateRange())
     const [compareRange, setCompareRange] = useState(null)
     const [isCompareEnabledState, setIsCompareEnabledState] = useState(false)

     // Token expiration handling states
     const [tokenExpired, setTokenExpired] = useState(false)
     const [showReconnectModal, setShowReconnectModal] = useState(false)
     const [expiredConnectionEmail, setExpiredConnectionEmail] = useState('')
     const [hasShownExpiredToast, setHasShownExpiredToast] = useState(false)
     const processingTokenExpiration = useRef(false)

     const datePickerApplyFnRef = useRef(null)

     useEffect(() => {
          if (projectId) {
               checkConnectionStatus()
          }
          const messageListener = (event) => {
               if (event.origin === window.location.origin && event.data?.type === 'oauth_success' && event.data?.authType === 'analytics') {
                    // Reset token expired state on successful reconnection
                    setTokenExpired(false)
                    setShowReconnectModal(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    handleOAuthSuccess()
               }
          }
          window.addEventListener('message', messageListener)
          return () => window.removeEventListener('message', messageListener)
     }, [projectId])

     // Enhanced function to check if error is token expiration
     const isTokenExpiredError = (error) => {
          if (!error.response) return false

          const status = error.response.status
          const errorMessage = error.response?.data?.message?.toLowerCase() || ''
          const errorDescription = error.response?.data?.error_description?.toLowerCase() || ''
          const errorType = error.response?.data?.error?.toLowerCase() || ''

          // Check for 401 status
          if (status === 401) {
               // Check various error patterns from Google APIs
               const expiredKeywords = [
                    'connection_expired',
                    'connection has expired',
                    'reconnect',
                    'refresh token',
                    'token has expired',
                    'token expired',
                    'access token is expired',
                    'invalid credentials',
                    'invalid_token',
                    'expired',
                    'please reconnect your google account',
                    'authentication failed'
               ]

               return expiredKeywords.some(
                    (keyword) => errorMessage.includes(keyword) || errorDescription.includes(keyword) || errorType.includes(keyword)
               )
          }

          return false
     }

     // Global token expiration handler that can be called from anywhere
     const handleTokenExpiration = () => {
          // Prevent concurrent processing or duplicate handling
          if (tokenExpired || processingTokenExpiration.current) {
               return
          }

          processingTokenExpiration.current = true

          setTokenExpired(true)
          setIsConnected(false)

          // Store the email for display in reconnect modal
          if (analyticsProperty?.email) {
               setExpiredConnectionEmail(analyticsProperty.email)
          }

          setShowReconnectModal(true)

          // Only show toast once per token expiration session
          if (!hasShownExpiredToast) {
               setHasShownExpiredToast(true)
               toast.error('Your Google Analytics connection has expired. Please reconnect your account.')
          }

          // Reset processing flag after a short delay
          setTimeout(() => {
               processingTokenExpiration.current = false
          }, 1000)
     }

     const checkConnectionStatus = async () => {
          try {
               setIsLoading(true)

               // First, get the project to see if Analytics property exists
               const projectResponse = await api.get(`/api/v1/projects/${projectId}`)

               if (projectResponse.data?.data?.googleAnalyticsProperty) {
                    const property = projectResponse.data.data.googleAnalyticsProperty

                    // Now validate the token by making a real analytics API call
                    try {
                         await api.get(`/api/v1/projects/${projectId}/google/analytics/traffic-sources`, {
                              params: {
                                   startDate: '7daysAgo',
                                   endDate: 'today',
                                   selectedMetric: 'sessions',
                                   trafficType: 'overview'
                              }
                         })

                         // If we get here, token is valid
                         setAnalyticsProperty(property)
                         setIsConnected(true)
                         setTokenExpired(false)
                         setHasShownExpiredToast(false)
                    } catch (apiError) {
                         if (isTokenExpiredError(apiError)) {
                              setAnalyticsProperty(property) // Keep property info for reconnect modal
                              handleTokenExpiration()
                         } else {
                              // Other API error, still consider connected but user will see error in components
                              setAnalyticsProperty(property)
                              setIsConnected(true)
                              setTokenExpired(false)
                              setHasShownExpiredToast(false)
                         }
                    }
               } else {
                    // No Analytics property found
                    setIsConnected(false)
                    setAnalyticsProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    // Try to get property info from error response
                    if (error.response?.data?.data?.googleAnalyticsProperty) {
                         setAnalyticsProperty(error.response.data.data.googleAnalyticsProperty)
                    }
                    handleTokenExpiration()
               } else {
                    setIsConnected(false)
                    setAnalyticsProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
               }
          } finally {
               setIsLoading(false)
          }
     }

     const handleAddAccount = async () => {
          try {
               const response = await api.get(`/api/v1/auth/google/analytics?projectId=${projectId}`)
               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Could not connect to Google Analytics')
               }
          }
     }

     const handleReconnect = async () => {
          try {
               setIsLoading(true)
               const response = await api.get(`/api/v1/auth/google/analytics?projectId=${projectId}`)

               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    setShowReconnectModal(false)
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Could not start reconnection process')
          } finally {
               setIsLoading(false)
          }
     }

     const handleOAuthSuccess = () => {
          setTokenExpired(false)
          setShowReconnectModal(false)
          setHasShownExpiredToast(false)
          processingTokenExpiration.current = false
          setShowModal(true)
     }

     const handleConnectionSuccess = (property) => {
          setAnalyticsProperty(property)
          setIsConnected(true)
          setTokenExpired(false)
          setHasShownExpiredToast(false)
          setShowModal(false)
          setShowReconnectModal(false)
          toast.success('Analytics property connected successfully!')
     }

     const handleRemoveConnection = async () => {
          try {
               const response = await api.delete(`/api/v1/auth/google/analytics/${projectId}`)
               if (response.status === 200) {
                    setAnalyticsProperty(null)
                    setIsConnected(false)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    setExpiredConnectionEmail('')
                    toast.success('Analytics connection removed successfully')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to remove Analytics connection')
          }
     }

     const handleRefresh = () => {
          setIsRefreshing(true)
          setHasShownExpiredToast(false)
          // Re-check connection status to validate token
          checkConnectionStatus()
          setTimeout(() => setIsRefreshing(false), 1000)
     }

     const handleDateRangeChange = (newRange) => {
          setDateRange(newRange)
     }
     const handleCompareRangeChange = (newCompareRange) => {
          setCompareRange(newCompareRange)
     }
     const handleCompareEnabledChange = (enabled) => {
          setIsCompareEnabledState(enabled)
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

     const mainTabs = [
          { value: 'traffic-sources', label: 'Traffic sources', icon: null },
          { value: 'audience', label: 'Audience', icon: <Users className="h-4 w-4" /> },
          { value: 'pages', label: 'Pages', icon: <FileText className="h-4 w-4" /> },
          { value: 'conversions', label: 'Conversions', icon: <Target className="h-4 w-4" /> }
     ]

     const displayDateRangeOnButton = () => {
          const start = formatDateFns(dateRange.startDateObj, 'MMM d, yy')
          const end = formatDateFns(dateRange.endDateObj, 'MMM d, yy')
          if (isCompareEnabledState && compareRange?.startDateObj && compareRange?.endDateObj) {
               const compareStart = formatDateFns(compareRange.startDateObj, 'MMM d, yy')
               const compareEnd = formatDateFns(compareRange.endDateObj, 'MMM d, yy')
               return `${start} - ${end} vs ${compareStart} - ${compareEnd}`
          }
          return `${start} - ${end}`
     }

     // Reconnection Modal Component
     const ReconnectModal = () => {
          return (
               <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
                         <div className="p-6">
                              <div className="flex items-center justify-between mb-6">
                                   <h2 className="text-xl font-semibold text-gray-900">Reconnect Google Analytics</h2>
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
                                             <p>Your Google Analytics connection has expired and needs to be renewed.</p>
                                        </div>
                                   </div>

                                   {expiredConnectionEmail && (
                                        <div className="text-sm text-gray-600 mb-4">
                                             <span className="font-medium">Previous account:</span> {expiredConnectionEmail}
                                        </div>
                                   )}

                                   <p className="text-sm text-gray-600">
                                        Click below to reconnect your Google Analytics account. You can use the same account or connect a different
                                        one.
                                   </p>
                              </div>

                              <div className="flex gap-3 pt-2">
                                   <Button
                                        variant="outline"
                                        onClick={() => setShowReconnectModal(false)}
                                        disabled={isLoading}
                                        className="flex-1">
                                        Later
                                   </Button>
                                   <Button
                                        onClick={handleReconnect}
                                        disabled={isLoading}
                                        className="flex-1">
                                        {isLoading ? 'Connecting...' : 'Reconnect'}
                                   </Button>
                              </div>
                         </div>
                    </div>
               </div>
          )
     }

     if (isLoading) {
          return (
               <div className="p-6 w-full">
                    <Skeleton className="h-8 w-48 mb-6" />
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                         {[...Array(4)].map((_, i) => (
                              <Skeleton
                                   key={i}
                                   className="h-32"
                              />
                         ))}
                    </div>
               </div>
          )
     }

     return (
          <div className="p-6 w-full">
               <div className="mb-6">
                    <h1 className="text-3xl font-bold mb-1">Google Analytics</h1>
                    <p className="text-gray-600 dark:text-gray-400 text-LG">View your website traffic and user behavior insights</p>
               </div>

               {isConnected && !tokenExpired && <TrackingHealthCard projectId={projectId} onTokenExpired={handleTokenExpiration} />}

               {/* Token Expiration Warning */}
               {tokenExpired && (
                    <Alert className="mb-6 bg-orange-50 border-orange-200">
                         <Link2Off className="h-4 w-4 text-orange-600" />
                         <AlertTitle className="text-orange-800">Connection Expired</AlertTitle>
                         <AlertDescription className="text-orange-700">
                              Your Google Analytics connection has expired. Please reconnect your account to continue accessing your data.
                              <Button
                                   variant="link"
                                   className="p-0 h-auto ml-2 text-orange-600 hover:text-orange-800"
                                   onClick={() => setShowReconnectModal(true)}>
                                   Reconnect now
                              </Button>
                         </AlertDescription>
                    </Alert>
               )}

               <Card className="mb-6 bg-gradient-to-r from-amber-50 to-amber-50 rounded-xl shadow-sm border border-gray-200">
                    <CardHeader className="flex flex-row items-center justify-between py-4">
                         <div>
                              <CardTitle className="text-lg">Connection Status</CardTitle>
                              <CardDescription className="text-sm">
                                   {isConnected && !tokenExpired ? 'Your Google Analytics is connected' : 'Connect your Google Analytics account'}
                              </CardDescription>
                         </div>
                         {isConnected && !tokenExpired && analyticsProperty && (
                              <div className="flex gap-2">
                                   <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleRefresh}>
                                        <RefreshCw className={`h-4 w-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
                                        Refresh
                                   </Button>

                                   <DisconnectDialog onDisconnect={handleRemoveConnection} />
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
                    </CardHeader>
                    <CardContent className="pt-0">
                         {!isConnected || tokenExpired ? (
                              <div className="text-center py-6">
                                   <p className="text-gray-600 dark:text-gray-400 mb-4">
                                        {tokenExpired ? 'Google Analytics connection expired.' : 'No Google Analytics connected to this project.'}
                                   </p>
                                   <GoogleButton
                                        label={tokenExpired ? 'Reconnect Google Analytics' : 'Connect Google Analytics'}
                                        onClick={tokenExpired ? handleReconnect : handleAddAccount}
                                   />
                              </div>
                         ) : (
                              <div className="flex items-center gap-2">
                                   <Badge
                                        variant="success"
                                        className="gap-1">
                                        <CheckCircle2 className="h-3 w-3" /> Connected
                                   </Badge>
                                   <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                        {analyticsProperty?.propertyName} • {analyticsProperty?.email}
                                   </span>
                              </div>
                         )}
                    </CardContent>
               </Card>

               {/* Only show tabs if connected and token is not expired */}
               {isConnected && !tokenExpired && analyticsProperty && (
                    <Tabs
                         value={activeMainTab}
                         onValueChange={setActiveMainTab}
                         className="space-y-6">
                         <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <TabsList className="grid w-full max-w-full sm:max-w-[600px] grid-cols-2 sm:grid-cols-4 bg-gradient-to-r from-blue-100 to-purple-100 p-1">
                                   {mainTabs.map((tab) => (
                                        <TabsTrigger
                                             key={tab.value}
                                             value={tab.value}
                                             className="flex items-center gap-1 text-xs sm:text-sm">
                                             {tab.icon}
                                             <span className="hidden sm:inline">{tab.label}</span>
                                             <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                                        </TabsTrigger>
                                   ))}
                              </TabsList>
                              <Button
                                   variant="outline"
                                   onClick={() => setShowDateRangeSidePanel(true)}
                                   className="w-full sm:w-auto text-xs sm:text-sm">
                                   <CalendarDays className="mr-2 h-4 w-4" />
                                   <span className="truncate">{displayDateRangeOnButton()}</span>
                              </Button>
                         </div>
                         <TabsContent
                              value="traffic-sources"
                              className="space-y-4">
                              <TrafficSourcesTab
                                   projectId={projectId}
                                   dateRange={dateRange}
                                   compareRange={compareRange}
                                   isCompareEnabled={isCompareEnabledState}
                                   isRefreshing={isRefreshing}
                                   onTokenExpired={handleTokenExpiration}
                              />
                         </TabsContent>
                         <TabsContent
                              value="audience"
                              className="space-y-4">
                              <AudienceTab
                                   projectId={projectId}
                                   dateRange={dateRange}
                                   compareRange={compareRange}
                                   isCompareEnabled={isCompareEnabledState}
                                   isRefreshing={isRefreshing}
                                   onTokenExpired={handleTokenExpiration}
                              />
                         </TabsContent>
                         <TabsContent
                              value="pages"
                              className="space-y-4">
                              <PagesTab
                                   projectId={projectId}
                                   dateRange={dateRange}
                                   compareRange={compareRange}
                                   isCompareEnabled={isCompareEnabledState}
                                   isRefreshing={isRefreshing}
                                   onTokenExpired={handleTokenExpiration}
                              />
                         </TabsContent>
                         <TabsContent
                              value="conversions"
                              className="space-y-4">
                              <ConversionsTab
                                   projectId={projectId}
                                   dateRange={dateRange}
                                   compareRange={compareRange}
                                   isCompareEnabled={isCompareEnabledState}
                                   isRefreshing={isRefreshing}
                                   onTokenExpired={handleTokenExpiration}
                              />
                         </TabsContent>
                    </Tabs>
               )}

               {showModal && (
                    <ConnectionModal
                         projectId={projectId}
                         onClose={() => setShowModal(false)}
                         onSuccess={handleConnectionSuccess}
                    />
               )}

               {/* Reconnection Modal */}
               {showReconnectModal && <ReconnectModal />}

               {showDateRangeSidePanel && (
                    <>
                         <div
                              className="fixed inset-0 bg-black/60 dark:bg-black/70 z-40 transition-opacity duration-300 ease-in-out animate-in fade-in-0"
                              onClick={() => setShowDateRangeSidePanel(false)}
                              aria-hidden="true"></div>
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
     )
}
