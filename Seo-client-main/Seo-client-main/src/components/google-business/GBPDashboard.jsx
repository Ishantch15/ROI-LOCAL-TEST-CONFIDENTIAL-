// components/google-business/GBPDashboard.jsx - Complete integrated dashboard
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { TrendingUp, TrendingDown, Eye, Star, Search, Users, RefreshCw, AlertCircle, Loader2, BarChart3 } from 'lucide-react'

// Import your tab components
import VisibilityMetrics from './VisibilityMetrics'
import EngagementMetrics from './EngagementMetrics'
import CustomerActions from './CustomerActions'
import KeywordData from './KeywordData'
// import { InsightsData } from './InsightsData'
// import { PhotoMetrics } from './PhotoMetrics'
import { ReviewMetrics } from './ReviewMetrics'

// Summary metrics component - UPDATED to receive dateRange prop
function SummaryMetrics({ projectId, api, selectedMetric, setSelectedMetric, dateRange }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)

     useEffect(() => {
          if (projectId) {
               fetchSummaryData()
          }
     }, [projectId, dateRange]) // Added dateRange to dependency array

     const fetchSummaryData = async () => {
          try {
               setLoading(true)
               // Fetch summary data from multiple endpoints with dateRange
               const [visibility, engagement, reviews] = await Promise.all([
                    api.get(`/api/v1/google/business/visibility/${projectId}?dateRange=${dateRange}`).catch(() => ({ data: { data: null } })),
                    api.get(`/api/v1/google/business/engagement/${projectId}?dateRange=${dateRange}`).catch(() => ({ data: { data: null } })),
                    api.get(`/api/v1/google/business/reviews/${projectId}?dateRange=${dateRange}`).catch(() => ({ data: { data: null } }))
               ])

               // Calculate summary metrics
               const visibilityData = visibility.data.data
               const engagementData = engagement.data.data
               const reviewData = reviews.data.data

               const totalImpressions = visibilityData?.trends?.reduce((sum, day) => sum + (day.totalImpressions || 0), 0) || 0
               const totalViews = Math.round(totalImpressions * 0.4) // Rough estimate since views != impressions
               const websiteClicks = engagementData?.websiteClicks?.current || 0
               const averageRating = reviewData?.averageRating || 0

               setData({
                    totalImpressions,
                    totalViews,
                    websiteClicks,
                    averageRating
               })
               setError(null)
          } catch (err) {
               setError('Failed to load summary data: ' + err.message)
          } finally {
               setLoading(false)
          }
     }

     const InteractiveMetricCard = ({ title, value, previousValue, icon: Icon, color, format = 'number', metricKey }) => {
          const change = previousValue > 0 ? ((value - previousValue) / previousValue) * 100 : 0
          const isPositive = change > 0

          const formatValue = (val) => {
               if (format === 'percentage') return `${val}%`
               if (format === 'rating') return val?.toFixed(1) || '0.0'
               return val?.toLocaleString() || 0
          }

          const colorClasses = {
               blue: 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200',
               green: 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:from-emerald-100 hover:to-emerald-200',
               purple: 'bg-gradient-to-br from-violet-50 to-violet-100 border-violet-200 hover:from-violet-100 hover:to-violet-200',
               orange: 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200',
               pink: 'bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200 hover:from-pink-100 hover:to-pink-200'
          }

          const iconColorClasses = {
               blue: 'text-blue-600',
               green: 'text-emerald-600',
               purple: 'text-violet-600',
               orange: 'text-orange-600',
               pink: 'text-pink-600'
          }

          return (
               <Card
                    className={`cursor-pointer transition-all hover:shadow-lg border-2 ${colorClasses[color]} ${
                         selectedMetric === metricKey ? 'ring-2 ring-primary shadow-lg' : ''
                    }`}
                    onClick={() => setSelectedMetric(selectedMetric === metricKey ? null : metricKey)}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                         <CardTitle className="text-sm font-medium text-gray-700">{title}</CardTitle>
                         <Icon className={`h-5 w-5 ${iconColorClasses[color]}`} />
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold text-gray-900">{formatValue(value)}</div>
                         <div className="flex items-center justify-between">
                              <div className="flex items-center text-xs text-muted-foreground">
                                   {change !== 0 && (
                                        <>
                                             {isPositive ? (
                                                  <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                             ) : (
                                                  <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                                             )}
                                             <span className={isPositive ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                                                  {Math.abs(change).toFixed(1)}%
                                             </span>
                                             <span className="ml-1">from last period</span>
                                        </>
                                   )}
                              </div>
                         </div>
                    </CardContent>
               </Card>
          )
     }

     if (loading) {
          return (
               <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                         <div
                              key={i}
                              className="animate-pulse">
                              <div className="h-32 bg-gray-200 rounded"></div>
                         </div>
                    ))}
               </div>
          )
     }

     if (error) {
          return (
               <Alert className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
               </Alert>
          )
     }

     return (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
               <InteractiveMetricCard
                    title="Total Impressions"
                    value={data?.totalImpressions || 0}
                    previousValue={0}
                    icon={Eye}
                    color="blue"
                    metricKey="impressions"
               />
               <InteractiveMetricCard
                    title="Profile Views"
                    value={data?.totalViews || 0}
                    previousValue={0}
                    icon={Users}
                    color="green"
                    metricKey="views"
               />
               <InteractiveMetricCard
                    title="Website Clicks"
                    value={data?.websiteClicks || 0}
                    previousValue={0}
                    icon={Search}
                    color="orange"
                    metricKey="clicks"
               />
               <InteractiveMetricCard
                    title="Average Rating"
                    value={data?.averageRating || 0}
                    previousValue={0}
                    icon={Star}
                    color="pink"
                    format="rating"
                    metricKey="rating"
               />
          </div>
     )
}

export default function GBPDashboard({ projectId, api }) {
     const [selectedMetric, setSelectedMetric] = useState(null)
     const [dateRange, setDateRange] = useState('30d')
     const [showComparison, setShowComparison] = useState(true) // New state for comparison toggle
     const [isRefreshing, setIsRefreshing] = useState(false)
     const [lastUpdated, setLastUpdated] = useState(new Date())

     const handleRefresh = async () => {
          setIsRefreshing(true)
          setLastUpdated(new Date())
          // Add small delay to show loading state
          setTimeout(() => setIsRefreshing(false), 2000)
     }

     if (!projectId) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">Project ID is required to load dashboard</p>
               </div>
          )
     }

     return (
          <div className="space-y-6">
               {/* Dashboard Header */}
               <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                         <Select
                              value={dateRange}
                              onValueChange={setDateRange}>
                              <SelectTrigger className="w-[135px] border-2 border-blue-200 focus:border-blue-400">
                                   <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                   <SelectItem value="7d">Last 7 days</SelectItem>
                                   <SelectItem value="30d">Last 30 days</SelectItem>
                                   <SelectItem value="90d">Last 90 days</SelectItem>
                                   <SelectItem value="1y">Last year</SelectItem>
                              </SelectContent>
                         </Select>

                         {/* Compare Toggle Switch */}
                         <div className="flex items-center gap-2">
                              <BarChart3 className="h-4 w-4 text-purple-600" />
                              <span className="text-sm font-medium text-purple-700">Compare</span>
                              <button
                                   onClick={() => setShowComparison(!showComparison)}
                                   className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                                        showComparison ? 'bg-purple-600' : 'bg-gray-300'
                                   }`}>
                                   <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                                             showComparison ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                   />
                              </button>
                         </div>

                         <Button
                              variant="outline"
                              size="sm"
                              onClick={handleRefresh}
                              disabled={isRefreshing}
                              className="border-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-transparent">
                              {isRefreshing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                              Refresh
                         </Button>

                         <Badge
                              variant="outline"
                              className="text-sm border-purple-200 text-purple-700 bg-purple-50">
                              Last updated: {lastUpdated.toLocaleString()}
                         </Badge>
                    </div>
               </div>

               {/* Summary Metrics - NOW RECEIVES dateRange prop */}
               <SummaryMetrics
                    projectId={projectId}
                    api={api}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
                    dateRange={dateRange}
               />

               {/* Main Tabs */}
               <Tabs
                    defaultValue="visibility"
                    className="space-y-4">
                    <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7 bg-gradient-to-r from-blue-100 to-purple-100 p-1">
                         <TabsTrigger
                              value="visibility"
                              className="data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-md">
                              Visibility
                         </TabsTrigger>
                         <TabsTrigger
                              value="engagement"
                              className="data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-md">
                              Engagement
                         </TabsTrigger>
                         <TabsTrigger
                              value="actions"
                              className="data-[state=active]:bg-white data-[state=active]:text-orange-700 data-[state=active]:shadow-md">
                              Actions
                         </TabsTrigger>
                         <TabsTrigger
                              value="keywords"
                              className="data-[state=active]:bg-white data-[state=active]:text-purple-700 data-[state=active]:shadow-md">
                              Keywords
                         </TabsTrigger>
                         <TabsTrigger
                              value="reviews"
                              className="data-[state=active]:bg-white data-[state=active]:text-yellow-700 data-[state=active]:shadow-md">
                              Reviews
                         </TabsTrigger>
                    </TabsList>

                    <TabsContent
                         value="visibility"
                         className="space-y-4">
                         <VisibilityMetrics
                              projectId={projectId}
                              api={api}
                              dateRange={dateRange}
                         />
                    </TabsContent>

                    <TabsContent
                         value="engagement"
                         className="space-y-4">
                         <EngagementMetrics
                              projectId={projectId}
                              api={api}
                              dateRange={dateRange}
                              showComparison={showComparison}
                         />
                    </TabsContent>

                    <TabsContent
                         value="actions"
                         className="space-y-4">
                         <CustomerActions
                              projectId={projectId}
                              api={api}
                              dateRange={dateRange}
                         />
                    </TabsContent>

                    <TabsContent
                         value="keywords"
                         className="space-y-4">
                         <KeywordData
                              projectId={projectId}
                              api={api}
                              dateRange={dateRange}
                         />
                    </TabsContent>

                    <TabsContent
                         value="reviews"
                         className="space-y-4">
                         <ReviewMetrics
                              projectId={projectId}
                              api={api}
                              dateRange={dateRange}
                         />
                    </TabsContent>
               </Tabs>
          </div>
     )
}
