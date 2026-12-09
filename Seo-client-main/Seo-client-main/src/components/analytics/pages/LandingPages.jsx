// components/analytics/pages/LandingPages.jsx
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

// Import modular components
import { MetricsGrid } from '../shared/MetricsGrid'
import { TimeSeriesChart } from '../shared/TimeSeriesChart'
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
          <CardContent className="pt-6 text-center text-muted-foreground">No landing pages data available for the selected period.</CardContent>
     </Card>
)

// Main Component
export default function LandingPages({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     useEffect(() => {
          const fetchLandingPagesData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    // Build params object with Google Analytics compatible format
                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         pageType: 'landing-pages' // Specify landing pages
                    }

                    // Only add comparison dates if compare is enabled and compareRange exists
                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true
                    }

                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/pages`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch landing pages data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchLandingPagesData()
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

     // Helper function to format chart data for time series
     const { chartData, currentPeriodLabel, comparisonPeriodLabel } = transformTimeSeriesData(timeSeries)

     return (
          <div className="space-y-6">
               {/* Metrics Grid - Clickable Cards */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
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

               {/* Landing Pages Performance Table */}
               <GenericPerformanceTable
                    data={breakdown}
                    formatMetricValue={formatMetricValue}
                    nameKey="page"
                    title="Landing Pages Performance"
               />
          </div>
     )
}
