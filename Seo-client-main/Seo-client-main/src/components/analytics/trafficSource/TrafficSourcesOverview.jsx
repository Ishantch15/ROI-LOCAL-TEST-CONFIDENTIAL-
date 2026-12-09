// components/analytics/TrafficSourcesOverview.jsx
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

// Import modular components
import { MetricsGrid } from '../shared/MetricsGrid'
import { TimeSeriesChart } from '../shared/TimeSeriesChart'
import { GenericProgress } from '../shared/GenericProgress'
import { GenericPerformanceTable } from '../shared/GenericPerformanceTable'

// Import utilities and constants
import { metricConfig, channelColors } from '../shared/constants'
import { formatMetricValue, transformTimeSeriesData } from '../shared/utils'

// Loading Component
const LoadingState = () => (
     <div className="space-y-6 animate-pulse">
          <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-8">
               {[...Array(8)].map((_, i) => (
                    <Card key={i}>
                         <CardHeader className="pb-2">
                              <div className="h-4 bg-gray-200 rounded w-3/4" />
                         </CardHeader>
                         <CardContent>
                              <div className="h-8 bg-gray-200 rounded w-1/2 mb-1" />
                              <div className="h-3 bg-gray-200 rounded w-1/4" />
                         </CardContent>
                    </Card>
               ))}
          </div>
          <Card>
               <CardContent className="pt-6">
                    <div className="h-[400px] bg-gray-200 rounded" />
               </CardContent>
          </Card>
     </div>
)

// No Data Component
const NoDataState = () => (
     <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">No traffic source data available for the selected period.</CardContent>
     </Card>
)

// Channel Distribution Card Component
const ChannelDistributionCard = ({ breakdown, breakdownType, selectedMetric, isCompareEnabled, comparisonPeriodLabel }) => (
     <Card className="shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
          <CardHeader>
               <CardTitle className="text-lg font-semibold">Channel Distribution</CardTitle>
          </CardHeader>
          <CardContent>
               {breakdown && breakdown.length > 0 ? (
                    <GenericProgress
                         data={breakdown}
                         selectedMetric={selectedMetric}
                         isCompareEnabled={isCompareEnabled && comparisonPeriodLabel}
                         nameKey={breakdownType}
                    />
               ) : (
                    <div className="text-center text-muted-foreground py-4">No channel data available</div>
               )}
          </CardContent>
     </Card>
)

// Main Component
export default function TrafficSourcesOverview({
     projectId,
     dateRange,
     compareRange,
     isCompareEnabled = false,
     isRefreshing,
     onTokenExpired // Add this prop to communicate back to parent
}) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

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

               const messageContainsExpired = expiredKeywords.some(
                    (keyword) => errorMessage.includes(keyword) || errorDescription.includes(keyword) || errorType.includes(keyword)
               )

               return messageContainsExpired
          }

          return false
     }

     useEffect(() => {
          const fetchTrafficSourcesData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    // Build params object with Google Analytics compatible format
                    const params = {
                         startDate: dateRange.startDate, // Already in YYYY-MM-DD format
                         endDate: dateRange.endDate, // Already in YYYY-MM-DD format
                         selectedMetric: selectedMetric,
                         trafficType: 'overview' // Specify overview (all channels)
                    }

                    // Only add comparison dates if compare is enabled and compareRange exists
                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true // Explicitly tell the API to enable comparison
                    }

                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/traffic-sources`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    }
               } catch (error) {
                    // Check for token expiration
                    if (isTokenExpiredError(error)) {
                         if (onTokenExpired) {
                              onTokenExpired()
                         }
                         return // Don't show other error messages
                    }

                    // Show other errors normally
                    toast.error(error.response?.data?.message || 'Failed to fetch traffic sources data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchTrafficSourcesData()
     }, [projectId, dateRange, compareRange, selectedMetric, isCompareEnabled, isRefreshing, api, onTokenExpired])

     // Loading state
     if (loading) {
          return <LoadingState />
     }

     // No data state
     if (!data) {
          return <NoDataState />
     }

     const { overview, timeSeries, breakdown, breakdownType } = data

     // Transform time series data for chart
     const { chartData, currentPeriodLabel, comparisonPeriodLabel } = transformTimeSeriesData(timeSeries)

     // Get the label for the selected metric
     const selectedMetricLabel = metricConfig[selectedMetric]?.label || 'Sessions'

     return (
          <div className="space-y-6">
               {/* Metrics Grid - Clickable Cards */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
               />

               {/* Chart and Channel Distribution Grid - Chart on left, Channels on right */}
               <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Time Series Chart - Takes 3 columns */}
                    <div className="lg:col-span-3">
                         <TimeSeriesChart
                              chartData={chartData}
                              selectedMetricLabel={selectedMetricLabel}
                              selectedMetric={selectedMetric}
                              currentPeriodLabel={currentPeriodLabel}
                              comparisonPeriodLabel={comparisonPeriodLabel}
                         />
                    </div>

                    {/* Channel Distribution - Takes 1 column */}
                    <div className="lg:col-span-1">
                         <ChannelDistributionCard
                              breakdown={breakdown}
                              breakdownType={breakdownType}
                              selectedMetric={selectedMetric}
                              isCompareEnabled={isCompareEnabled}
                              comparisonPeriodLabel={comparisonPeriodLabel}
                         />
                    </div>
               </div>

               {/* Channel Performance Table - Full width */}
               <GenericPerformanceTable
                    data={breakdown}
                    formatMetricValue={formatMetricValue}
                    nameKey={breakdownType}
                    title="Channel Performance"
                    colors={channelColors}
               />
          </div>
     )
}
