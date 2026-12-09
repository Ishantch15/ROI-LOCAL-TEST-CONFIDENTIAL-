// components/analytics/audience/DevicesAudience.jsx
// Change: Conditionally adjust bar.groupWidth for single series to make columns narrower.
'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import { Chart } from 'react-google-charts'

import { MetricsGrid } from '../shared/MetricsGrid'
import { GenericProgress } from '../shared/GenericProgress'
import { GenericPerformanceTable } from '../shared/GenericPerformanceTable'

import { metricConfig, deviceColors } from '../shared/constants'
import { formatMetricValue } from '../shared/utils'

const LoadingState = () => (
     <div className="space-y-6 animate-pulse">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
               {[...Array(8)].map((_, i) => (
                    <Card key={i}>
                         <CardHeader className="pb-2">
                              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                         </CardHeader>
                         <CardContent>
                              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-1" />
                              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                         </CardContent>
                    </Card>
               ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               <div className="lg:col-span-2">
                    <Card className="h-full">
                         <CardHeader>
                              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                         </CardHeader>
                         <CardContent className="pt-6">
                              <div className="h-[400px] bg-gray-200 dark:bg-gray-700 rounded" />
                         </CardContent>
                    </Card>
               </div>
               <div className="lg:col-span-1">
                    <Card className="h-full">
                         <CardHeader>
                              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                         </CardHeader>
                         <CardContent className="pt-6">
                              <div className="h-[400px] bg-gray-200 dark:bg-gray-700 rounded" />
                         </CardContent>
                    </Card>
               </div>
          </div>
     </div>
)

const NoDataState = () => (
     <Card>
          <CardContent className="pt-6 text-center text-gray-500 dark:text-gray-400">No device data available for the selected period.</CardContent>
     </Card>
)

const DeviceChart = ({ breakdown, selectedMetric, isCompareEnabled, comparisonPeriodLabel }) => {
     const metricKeyMap = {
          sessions: 'sessions',
          engagedSessions: 'engagedSessions',
          newUsers: 'newUsers',
          users: 'users',
          views: 'views',
          conversions: 'conversions'
     }
     const metricKey = metricKeyMap[selectedMetric] || 'sessions'

     const currentPeriodData = [['Device', metricConfig[selectedMetric]?.label || 'Sessions']]
     breakdown.forEach((item) => {
          const currentValue = Number.parseFloat(item[metricKey]?.value?.replace(/[^\d.-]/g, '')) || 0
          currentPeriodData.push([item.device, currentValue])
     })

     const chartData =
          isCompareEnabled && comparisonPeriodLabel
               ? [
                      ['Device', metricConfig[selectedMetric]?.label || 'Sessions', 'Previous Period'],
                      ...breakdown.map((item) => [
                           item.device,
                           Number.parseFloat(item[metricKey]?.value?.replace(/[^\d.-]/g, '')) || 0,
                           Number.parseFloat(item[metricKey]?.previousValue?.replace(/[^\d.-]/g, '')) || 0
                      ])
                 ]
               : currentPeriodData

     const options = {
          backgroundColor: 'transparent',
          chartArea: { width: '80%', height: '80%' },
          colors: isCompareEnabled && comparisonPeriodLabel ? ['#4F46E5', '#F59E0B'] : ['#4F46E5'],
          hAxis: {
               textStyle: { fontSize: 12 },
               title: ''
          },
          vAxis: {
               textStyle: { fontSize: 12 },
               title: metricConfig[selectedMetric]?.label || 'Sessions',
               minValue: 0
          },
          legend: {
               position: isCompareEnabled && comparisonPeriodLabel ? 'bottom' : 'none',
               textStyle: { fontSize: 12 }
          },
          // Conditionally set bar groupWidth
          bar: {
               groupWidth: isCompareEnabled && comparisonPeriodLabel ? '75%' : '35%' // Narrower for single series
          },
          tooltip: { textStyle: { color: '#000000' } }
     }

     return (
          <Card className="shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
               <CardHeader>
                    <CardTitle className="text-lg font-semibold">Device Distribution</CardTitle>
               </CardHeader>
               <CardContent>
                    {breakdown && breakdown.length > 0 ? (
                         <div className="h-[400px]">
                              <Chart
                                   chartType="ColumnChart"
                                   width="100%"
                                   height="100%"
                                   data={chartData}
                                   options={options}
                                   loader={<div className="flex items-center justify-center h-full">Loading Chart...</div>}
                              />
                         </div>
                    ) : (
                         <div className="text-center text-gray-500 dark:text-gray-400 py-4 h-[400px] flex items-center justify-center">
                              No device data available
                         </div>
                    )}
               </CardContent>
          </Card>
     )
}

export default function DevicesAudience({ projectId, dateRange, compareRange, isCompareEnabled = false, isRefreshing }) {
     const { api } = useAuth() || {}
     const [loading, setLoading] = useState(true)
     const [data, setData] = useState(null)
     const [selectedMetric, setSelectedMetric] = useState('sessions')

     useEffect(() => {
          const fetchDevicesData = async () => {
               if (!projectId || !dateRange || !api) {
                    setLoading(false)

                    return
               }
               try {
                    setLoading(true)
                    const params = {
                         startDate: dateRange.startDate,
                         endDate: dateRange.endDate,
                         selectedMetric: selectedMetric,
                         audienceType: 'devices'
                    }
                    if (isCompareEnabled && compareRange) {
                         params.compareStartDate = compareRange.startDate
                         params.compareEndDate = compareRange.endDate
                         params.enableComparison = true
                    }
                    const response = await api.get(`/api/v1/projects/${projectId}/google/analytics/audience`, { params })
                    if (response.status === 200) {
                         setData(response.data.data)
                    } else {
                         setData(null)
                         toast.error(`Error fetching data: Status ${response.status}`)
                    }
               } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to fetch devices data')
                    setData(null)
               } finally {
                    setLoading(false)
               }
          }
          fetchDevicesData()
     }, [projectId, dateRange, compareRange, selectedMetric, isCompareEnabled, isRefreshing, api])

     if (loading) {
          return <LoadingState />
     }
     if (!data) {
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

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                         <DeviceChart
                              breakdown={breakdown}
                              selectedMetric={selectedMetric}
                              // Pass the actual isCompareEnabled prop to DeviceChart
                              isCompareEnabled={isCompareEnabled && compareRange}
                              comparisonPeriodLabel={isCompareEnabled && compareRange ? 'Previous Period' : null}
                         />
                    </div>
                    <div className="lg:col-span-1">
                         <Card className="shadow-sm h-full border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
                              <CardHeader>
                                   <CardTitle className="text-lg font-semibold">Device Types</CardTitle>
                              </CardHeader>
                              <CardContent>
                                   {breakdown && breakdown.length > 0 ? (
                                        <GenericProgress
                                             data={breakdown}
                                             selectedMetric={selectedMetric}
                                             isCompareEnabled={isCompareEnabled && compareRange}
                                             nameKey="device"
                                        />
                                   ) : (
                                        <div className="text-center text-gray-500 dark:text-gray-400 py-4">No device data available</div>
                                   )}
                              </CardContent>
                         </Card>
                    </div>
               </div>

               <GenericPerformanceTable
                    data={breakdown}
                    formatMetricValue={formatMetricValue}
                    nameKey="device"
                    title="Device Performance"
                    colors={deviceColors}
               />
          </div>
     )
}
