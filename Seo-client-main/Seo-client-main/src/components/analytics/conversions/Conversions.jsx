// components/analytics/conversions/Conversions.jsx
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

// Import modular components
import { TimeSeriesChart } from '../shared/TimeSeriesChart'
import { MetricsGrid } from '../shared/MetricsGrid'

// Import utilities and constants
import { metricConfig, goalColors } from '../shared/constants'
import { formatMetricValue, transformTimeSeriesData } from '../shared/utils'
import { GenericPerformanceTable } from '../shared/GenericPerformanceTable'

// Loading Component
const LoadingState = () => (
     <div className="space-y-6 animate-pulse">
          <div className="grid gap-4 md:grid-cols-2">
               {[...Array(2)].map((_, i) => (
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
          <CardContent className="pt-6 text-center text-muted-foreground">No conversions data available for the selected period.</CardContent>
     </Card>
)

// Main Component
export default function Conversions({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('conversions')

     // Filter for conversions view - only show conversions and goalValue
     const conversionsMetricsFilter = ['conversions', 'goalValue']

     useEffect(() => {
          const fetchConversionsData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    // Build params object with Google Analytics compatible format
                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         conversionType: 'conversions' // Specify conversions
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
                    toast.error(error.response?.data?.message || 'Failed to fetch conversions data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchConversionsData()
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

     return (
          <div className="space-y-6">
               {/* Conversions Metrics Grid - Using shared MetricsGrid with filter */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
                    metricsFilter={conversionsMetricsFilter}
               />

               {/* Time Series Chart */}
               {chartData && chartData.length > 0 && (
                    <TimeSeriesChart
                         chartData={chartData}
                         selectedMetricLabel={metricConfig[selectedMetric]?.label || 'Conversions'}
                         selectedMetric={selectedMetric}
                         currentPeriodLabel={currentPeriodLabel}
                         comparisonPeriodLabel={comparisonPeriodLabel}
                    />
               )}

               {/* Conversion Events Performance Table */}
               {breakdown && breakdown.length > 0 ? (
                    <GenericPerformanceTable
                         data={breakdown}
                         formatMetricValue={formatMetricValue}
                         nameKey="goal"
                         title="Conversion Events Performance"
                         colors={goalColors}
                    />
               ) : (
                    <Card className="shadow-sm">
                         <CardHeader>
                              <CardTitle className="text-lg font-semibold">Conversion Events Performance</CardTitle>
                         </CardHeader>
                         <CardContent>
                              <div className="text-center text-muted-foreground py-8">
                                   No conversion events data available for the selected period.
                              </div>
                         </CardContent>
                    </Card>
               )}
          </div>
     )
}
