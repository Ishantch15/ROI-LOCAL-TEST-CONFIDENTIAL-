'use client'

// components/analytics/audience/GeographyAudience.jsx
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import { Chart } from 'react-google-charts'

// Import modular components
import { MetricsGrid } from '../shared/MetricsGrid'
import { GenericProgress } from '../shared/GenericProgress' // Corrected path

// Import utilities and constants
import { metricConfig } from '../shared/constants'
import { cn } from '@/lib/utils'

// Date formatting utility
const formatDateRange = (startDate, endDate) => {
     const start = new Date(startDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
     })
     const end = new Date(endDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
     })
     return `${start} - ${end}`
}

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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
          <CardContent className="pt-6 text-center text-muted-foreground">No geography data available for the selected period.</CardContent>
     </Card>
)

// Geographic Charts Component
const GeographicCharts = ({
     breakdown,
     selectedMetric,
     isCompareEnabled,
     comparisonPeriodLabel,
     dateRange,
     compareRange,
     className: propClassName
}) => {
     const metricKeyMap = {
          sessions: 'sessions',
          engagedSessions: 'engagedSessions',
          newUsers: 'newUsers',
          users: 'users',
          views: 'views',
          conversions: 'conversions'
     }

     const metricKey = metricKeyMap[selectedMetric] || 'sessions'

     const currentChartData = [
          ['Country', metricConfig[selectedMetric]?.label || 'Sessions'],
          ...breakdown.map((item) => [item.country, Number.parseFloat(item[metricKey]?.value?.replace(/[^\d.-]/g, '')) || 0])
     ]

     const previousChartData =
          isCompareEnabled && comparisonPeriodLabel
               ? [
                      ['Country', comparisonPeriodLabel],
                      ...breakdown.map((item) => [item.country, Number.parseFloat(item[metricKey]?.previousValue?.replace(/[^\d.-]/g, '')) || 0])
                 ]
               : null

     const baseChartOptions = {
          backgroundColor: 'transparent',
          datalessRegionColor: '#F5F5F5',
          defaultColor: '#F5F5F5',
          legend: {
               textStyle: { fontSize: 12 }
          },
          tooltip: {
               textStyle: { fontSize: 12 }
          }
     }

     const currentPeriodChartOptions = {
          ...baseChartOptions,
          colorAxis: { colors: ['#FFF7ED', '#4f46e5'] } // Light Orange to Medium Orange
     }

     const previousPeriodChartOptions = isCompareEnabled
          ? {
                 ...baseChartOptions,
                 colorAxis: { colors: ['#FFFBEB', '#ee9d1e'] } // Very Light Yellow/Amber to Dark Amber
            }
          : {}

     const singleChartOptions = {
          ...baseChartOptions,
          colorAxis: { colors: ['#FFF7ED', '#4f46e5'] } // Default orange theme for single map
     }

     const cardBaseClasses = 'shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50'

     if (isCompareEnabled && previousChartData) {
          return (
               <Card className={cn(cardBaseClasses, propClassName)}>
                    <CardHeader>
                         <CardTitle className="text-lg font-semibold">Geographic Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {breakdown && breakdown.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div>
                                        <h4 className="text-sm font-medium mb-2 text-center">Current Period</h4>
                                        <div className="h-[300px] w-full">
                                             <Chart
                                                  chartType="GeoChart"
                                                  width="100%"
                                                  height="100%"
                                                  data={currentChartData}
                                                  options={currentPeriodChartOptions}
                                                  loader={<div>Loading Chart...</div>}
                                             />
                                        </div>
                                        {/* Date label below current period map */}
                                        {dateRange && (
                                             <div className="text-base font-medium text-[#4f46e5] text-center mt-4 px-2">
                                                  {formatDateRange(dateRange.startDate, dateRange.endDate)}
                                             </div>
                                        )}
                                   </div>
                                   <div>
                                        <h4 className="text-sm font-medium mb-2 text-center">{comparisonPeriodLabel || 'Previous Period'}</h4>
                                        <div className="h-[300px] w-full">
                                             <Chart
                                                  chartType="GeoChart"
                                                  width="100%"
                                                  height="100%"
                                                  data={previousChartData}
                                                  options={previousPeriodChartOptions}
                                                  loader={<div>Loading Chart...</div>}
                                             />
                                        </div>
                                        {/* Date label below comparison period map */}
                                        {compareRange && (
                                             <div className="text-base font-medium text-[#e2a747] text-center mt-4 px-2">
                                                  {formatDateRange(compareRange.startDate, compareRange.endDate)}
                                             </div>
                                        )}
                                   </div>
                              </div>
                         ) : (
                              <div className="text-center text-muted-foreground py-4 h-[400px] flex items-center justify-center">
                                   No geographic data available
                              </div>
                         )}
                    </CardContent>
               </Card>
          )
     } else {
          return (
               <Card className={cn(cardBaseClasses, propClassName)}>
                    <CardHeader>
                         <CardTitle className="text-lg font-semibold">Geographic Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {breakdown && breakdown.length > 0 ? (
                              <div>
                                   <div className="h-[400px]">
                                        <Chart
                                             chartType="GeoChart"
                                             width="100%"
                                             height="100%"
                                             data={currentChartData}
                                             options={singleChartOptions}
                                             loader={<div>Loading Chart...</div>}
                                        />
                                   </div>
                                   {/* Date label below single map */}
                                   {dateRange && (
                                        <div className="text-base font-medium  text-[#4f46e5] text-center mt-4 px-2">
                                             {formatDateRange(dateRange.startDate, dateRange.endDate)}
                                        </div>
                                   )}
                              </div>
                         ) : (
                              <div className="text-center text-muted-foreground py-4 h-[400px] flex items-center justify-center">
                                   No geographic data available
                              </div>
                         )}
                    </CardContent>
               </Card>
          )
     }
}

// Main Component
export default function GeographyAudience({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth()
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     useEffect(() => {
          const fetchGeographyData = async () => {
               if (!projectId || !dateRange) return

               try {
                    setLoading(true)
                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         audienceType: 'geography'
                    }

                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true
                    }

                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/audience`, {
                         params
                    })

                    if (response.status === 200) {
                         setData(response.data.data)
                    } else {
                         toast.error(response.data?.message || 'Failed to fetch geography data')
                         setData(null)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || error.message || 'Failed to fetch geography data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }

          fetchGeographyData()
     }, [projectId, dateRange, compareRange, selectedMetric, isCompareEnabled, isRefreshing, api])

     if (loading) {
          return <LoadingState />
     }

     if (!data || !data.overview || !data.breakdown) {
          return <NoDataState />
     }

     const { overview, breakdown } = data

     return (
          <div className="space-y-6">
               <MetricsGrid
                    overview={overview}
                    selectedMetric={selectedMetric}
                    setSelectedMetric={setSelectedMetric}
               />
               {/* MODIFIED: Grid layout for maps and popular countries */}
               <div
                    className={cn(
                         'grid grid-cols-1 gap-6',
                         isCompareEnabled ? 'lg:grid-cols-4' : 'lg:grid-cols-2' // 4 columns if compare enabled
                    )}>
                    <GeographicCharts
                         breakdown={breakdown}
                         selectedMetric={selectedMetric}
                         isCompareEnabled={isCompareEnabled}
                         comparisonPeriodLabel={isCompareEnabled && compareRange ? 'Previous Period' : null}
                         dateRange={dateRange}
                         compareRange={compareRange}
                         className={isCompareEnabled ? 'lg:col-span-3' : ''} // Maps take 3 columns if compare enabled
                    />
                    <Card
                         className={cn(
                              'shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50',
                              isCompareEnabled ? 'lg:col-span-1' : '' // Popular countries take 1 column if compare enabled
                         )}>
                         <CardHeader>
                              <CardTitle className="text-lg font-semibold">Popular Countries</CardTitle>
                         </CardHeader>
                         <CardContent>
                              {breakdown && breakdown.length > 0 ? (
                                   <GenericProgress
                                        data={breakdown}
                                        selectedMetric={selectedMetric}
                                        isCompareEnabled={!!(isCompareEnabled && compareRange)}
                                        nameKey="country"
                                   />
                              ) : (
                                   <div className="text-center text-muted-foreground py-4">No country data available</div>
                              )}
                         </CardContent>
                    </Card>
               </div>
          </div>
     )
}
