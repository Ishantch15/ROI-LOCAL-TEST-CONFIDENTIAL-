// components/analytics/trafficSource/OrganicTraffic.jsx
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
import { metricConfig } from '../shared/constants'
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
          <CardContent className="pt-6 text-center text-muted-foreground">No organic traffic data available for the selected period.</CardContent>
     </Card>
)

// Search Engine Distribution Card Component
const SearchEngineDistributionCard = ({ breakdown, breakdownType, selectedMetric, isCompareEnabled, comparisonPeriodLabel }) => (
     <Card className="shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
          <CardHeader>
               <CardTitle className="text-lg font-semibold">Search Engine Distribution</CardTitle>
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
                    <div className="text-center text-muted-foreground py-4">No search engine data available</div>
               )}
          </CardContent>
     </Card>
)

// Main OrganicTraffic Component
export default function OrganicTraffic({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     useEffect(() => {
          const fetchOrganicTrafficData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    // Build params object with Google Analytics compatible format
                    const params = {
                         startDate: dateRange.startDate, // Already in YYYY-MM-DD format
                         endDate: dateRange.endDate, // Already in YYYY-MM-DD format
                         selectedMetric: selectedMetric,
                         trafficType: 'organic' // Specify organic traffic
                    }

                    // Only add comparison dates if compare is enabled and compareRange exists
                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true // Explicitly tell the API to enable comparison
                    }

                    // Call unified traffic endpoint with trafficType parameter
                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/traffic-sources`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch organic traffic data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchOrganicTrafficData()
     }, [projectId, dateRange, compareRange, selectedMetric, isCompareEnabled, isRefreshing, api])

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
               {/* Header */}
               <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-semibold text-gray-900">Organic Traffic</h2>
                    <div className="text-sm text-gray-500">Traffic from search engines</div>
               </div>

               {/* Metrics Grid - Clickable Cards */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
               />

               {/* Chart and Search Engine Distribution Grid */}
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

                    {/* Search Engine Distribution - Takes 1 column */}
                    <div className="lg:col-span-1">
                         <SearchEngineDistributionCard
                              breakdown={breakdown}
                              breakdownType={breakdownType}
                              selectedMetric={selectedMetric}
                              isCompareEnabled={isCompareEnabled}
                              comparisonPeriodLabel={comparisonPeriodLabel}
                         />
                    </div>
               </div>

               {/* Search Engine Performance Table - Full width */}
               <GenericPerformanceTable
                    data={breakdown}
                    formatMetricValue={formatMetricValue}
                    nameKey={breakdownType}
                    title="Search Engine Performance"
                    colors={{}} // Default search engine colors will be used
               />
          </div>
     )
}
