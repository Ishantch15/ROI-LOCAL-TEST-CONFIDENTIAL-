// components/analytics/conversions/AdsCampaigns.jsx
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

// Import modular components
import { TimeSeriesChart } from '../shared/TimeSeriesChart'
import { GenericPerformanceTable } from '../shared/GenericPerformanceTable'
import { MetricsGrid } from '../shared/MetricsGrid'

// Import utilities and constants
import { metricConfig, goalColors } from '../shared/constants'
import { formatMetricValue, transformTimeSeriesData } from '../shared/utils'

// Loading Component
const LoadingState = () => (
     <div className="space-y-6 animate-pulse">
          <div className="grid gap-4 md:grid-cols-3">
               {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                         <CardContent className="p-4">
                              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                              <div className="h-8 bg-gray-200 rounded w-1/2 mb-1" />
                              <div className="h-3 bg-gray-200 rounded w-1/4" />
                         </CardContent>
                    </Card>
               ))}
          </div>
          <div className="grid grid-cols-1 gap-6">
               <Card>
                    <CardContent className="pt-6">
                         <div className="h-[400px] bg-gray-200 rounded" />
                    </CardContent>
               </Card>
               <Card>
                    <CardContent className="pt-6">
                         <div className="h-[400px] bg-gray-200 rounded" />
                    </CardContent>
               </Card>
          </div>
     </div>
)

// No Data Component
const NoDataState = () => (
     <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">No ads campaigns data available for the selected period.</CardContent>
     </Card>
)

// Main Component
export default function AdsCampaigns({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     // Filter for ads campaigns view - show specific metrics
     const adsCampaignsMetricsFilter = ['sessions', 'engagedSessions', 'newUsers', 'conversions', 'goalValue']

     // Function to filter breakdown data to only include specified metrics
     const filterBreakdownData = (breakdownData, allowedMetrics, nameKey) => {
          if (!breakdownData || !Array.isArray(breakdownData)) return []

          return breakdownData.map((item) => {
               const filteredItem = {
                    [nameKey]: item[nameKey] // Always include the nameKey (product)
               }

               // Only include allowed metrics
               allowedMetrics.forEach((metric) => {
                    if (Object.prototype.hasOwnProperty.call(item, metric)) {
                         filteredItem[metric] = item[metric]
                    }
               })

               return filteredItem
          })
     }

     useEffect(() => {
          const fetchAdsCampaignsData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    // Build params object with Google Analytics compatible format
                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         conversionType: 'ads-campaigns' // Specify ads campaigns
                    }

                    // Only add comparison dates if compare is enabled and compareRange exists
                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true
                    }

                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/conversions`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch ads campaigns data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchAdsCampaignsData()
     }, [projectId, dateRange, compareRange, selectedMetric, isCompareEnabled, isRefreshing, api])

     // Loading state
     if (loading) {
          return <LoadingState />
     }

     // No data state
     if (!data) {
          return <NoDataState />
     }

     const { overview, timeSeries, breakdown } = data

     // Transform time series data
     const { chartData, currentPeriodLabel, comparisonPeriodLabel } = transformTimeSeriesData(timeSeries)

     // Filter breakdown data to only include specified metrics
     const filteredBreakdownData = filterBreakdownData(breakdown, adsCampaignsMetricsFilter, 'product')

     return (
          <div className="space-y-6">
               {/* Ads Campaigns Metrics Grid - Using shared MetricsGrid with filter */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
                    metricsFilter={adsCampaignsMetricsFilter}
               />

               {/* Time Series Chart */}
               {chartData && chartData.length > 0 && (
                    <TimeSeriesChart
                         chartData={chartData}
                         selectedMetricLabel={metricConfig[selectedMetric]?.label || 'Sessions'}
                         selectedMetric={selectedMetric}
                         currentPeriodLabel={currentPeriodLabel}
                         comparisonPeriodLabel={comparisonPeriodLabel}
                    />
               )}

               {/* Products/Campaigns Performance Table */}
               {filteredBreakdownData && filteredBreakdownData.length > 0 && (
                    <GenericPerformanceTable
                         data={filteredBreakdownData}
                         formatMetricValue={formatMetricValue}
                         nameKey="product"
                         title="Channel Performance (Filtered Metrics)"
                         colors={goalColors}
                    />
               )}
          </div>
     )
}
