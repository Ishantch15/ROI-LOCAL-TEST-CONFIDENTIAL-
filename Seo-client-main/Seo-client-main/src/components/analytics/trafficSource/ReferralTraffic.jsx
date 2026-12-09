// components/analytics/trafficSource/ReferralTraffic.jsx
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
          <CardContent className="pt-6 text-center text-muted-foreground">No referral traffic data available for the selected period.</CardContent>
     </Card>
)

// Referral Source Distribution Card Component
const ReferralSourceDistributionCard = ({ breakdown, breakdownType, selectedMetric, isCompareEnabled, comparisonPeriodLabel }) => (
     <Card className="shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
          <CardHeader>
               <CardTitle className="text-lg font-semibold">Referral Source Distribution</CardTitle>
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
                    <div className="text-center text-muted-foreground py-4">No referral traffic data available</div>
               )}
          </CardContent>
     </Card>
)

// Main ReferralTraffic Component
export default function ReferralTraffic({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     useEffect(() => {
          const fetchReferralTrafficData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)

                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         trafficType: 'referral' // Specify referral traffic
                    }

                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true
                    }

                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/traffic-sources`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch referral traffic data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchReferralTrafficData()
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
                    <h2 className="text-xl font-semibold text-gray-900">Referral Traffic</h2>
                    <div className="text-sm text-gray-500">Traffic from referring websites</div>
               </div>

               {/* Metrics Grid - Clickable Cards */}
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
               />

               {/* Chart and Referral Source Distribution Grid */}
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

                    {/* Referral Source Distribution - Takes 1 column */}
                    <div className="lg:col-span-1">
                         <ReferralSourceDistributionCard
                              breakdown={breakdown}
                              breakdownType={breakdownType}
                              selectedMetric={selectedMetric}
                              isCompareEnabled={isCompareEnabled}
                              comparisonPeriodLabel={comparisonPeriodLabel}
                         />
                    </div>
               </div>

               {/* Referral Source Performance Table - Full width */}
               <GenericPerformanceTable
                    data={breakdown}
                    formatMetricValue={formatMetricValue}
                    nameKey={breakdownType}
                    title="Referral Source Performance"
                    colors={{}}
               />
          </div>
     )
}
