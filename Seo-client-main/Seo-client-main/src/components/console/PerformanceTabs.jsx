import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Search } from 'lucide-react'

const PerformanceTab = ({ performanceData, isCompareEnabled, compareRange }) => {
     // Color palette for rotating metric cards (same as Activities.jsx)
     const cardColorPalette = [
          {
               gradient: 'from-orange-50 to-orange-100',
               text: 'text-orange-900',
               progress: 'bg-orange-500',
               border: 'border-orange-200',
               badge: 'bg-orange-100 text-orange-800 border-orange-200'
          },
          {
               gradient: 'from-teal-50 to-teal-100',
               text: 'text-teal-900',
               progress: 'bg-teal-500',
               border: 'border-teal-200',
               badge: 'bg-teal-100 text-teal-800 border-teal-200'
          },
          {
               gradient: 'from-rose-50 to-rose-100',
               text: 'text-rose-900',
               progress: 'bg-rose-500',
               border: 'border-rose-200',
               badge: 'bg-rose-100 text-rose-800 border-rose-200'
          },
          {
               gradient: 'from-blue-50 to-blue-100',
               text: 'text-blue-900',
               progress: 'bg-blue-500',
               border: 'border-blue-200',
               badge: 'bg-blue-100 text-blue-800 border-blue-200'
          },
          {
               gradient: 'from-violet-50 to-violet-100',
               text: 'text-violet-900',
               progress: 'bg-violet-500',
               border: 'border-violet-200',
               badge: 'bg-violet-100 text-violet-800 border-violet-200'
          },
          {
               gradient: 'from-emerald-50 to-emerald-100',
               text: 'text-emerald-900',
               progress: 'bg-emerald-500',
               border: 'border-emerald-200',
               badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
          }
     ]

     // Process data for charts including comparison data
     const processChartData = () => {
          if (!performanceData?.dailyPerformance) return { dailyData: [] }

          const primaryData = performanceData.dailyPerformance
               .map((row) => ({
                    date: row.keys?.[0] || '',
                    clicks: row.clicks || 0,
                    impressions: row.impressions || 0,
                    ctr: (row.ctr || 0) * 100,
                    position: row.position || 0
               }))
               .sort((a, b) => a.date.localeCompare(b.date))

          // If comparison is enabled and data is available, merge the data
          if (isCompareEnabled && performanceData?.comparisonData?.dailyPerformance) {
               const comparisonData = performanceData.comparisonData.dailyPerformance
                    .map((row) => ({
                         date: row.keys?.[0] || '',
                         clicks: row.clicks || 0,
                         impressions: row.impressions || 0,
                         ctr: (row.ctr || 0) * 100,
                         position: row.position || 0
                    }))
                    .sort((a, b) => a.date.localeCompare(b.date))

               // Create combined data structure for easier chart rendering
               const combinedData = primaryData.map((primaryItem, index) => {
                    const comparisonItem = comparisonData[index] || {}
                    return {
                         date: primaryItem.date,
                         clicks: primaryItem.clicks,
                         impressions: primaryItem.impressions,
                         ctr: primaryItem.ctr,
                         position: primaryItem.position,
                         // Comparison data with different names for the chart
                         clicksComparison: comparisonItem.clicks || 0,
                         impressionsComparison: comparisonItem.impressions || 0,
                         ctrComparison: comparisonItem.ctr || 0,
                         positionComparison: comparisonItem.position || 0
                    }
               })

               return { dailyData: combinedData, hasComparison: true }
          }

          return { dailyData: primaryData, hasComparison: false }
     }

     const { dailyData, hasComparison } = processChartData()

     // Custom tooltip for comparison data
     const CustomTooltip = ({ active, payload, label }) => {
          if (active && payload && payload.length) {
               const date = new Date(label).toLocaleDateString()

               return (
                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                         <p className="font-medium text-gray-900 mb-2">{date}</p>
                         <div className="space-y-1">
                              {payload.map((entry, index) => {
                                   const isComparison = entry.dataKey.includes('Comparison')
                                   const label = entry.dataKey.replace('Comparison', '')
                                   const value = entry.value
                                   const formattedValue =
                                        label === 'ctr' || label === 'ctrComparison'
                                             ? `${value.toFixed(2)}%`
                                             : label === 'position' || label === 'positionComparison'
                                               ? value.toFixed(1)
                                               : value.toLocaleString()

                                   return (
                                        <div
                                             key={index}
                                             className="flex items-center gap-2">
                                             <div
                                                  className="w-3 h-3 rounded"
                                                  style={{ backgroundColor: entry.color }}
                                             />
                                             <span className="text-sm">
                                                  {isComparison ? `${label} (Previous)` : label}: {formattedValue}
                                             </span>
                                        </div>
                                   )
                              })}
                         </div>
                    </div>
               )
          }
          return null
     }

     return (
          <div className="mt-0">
               <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance Over Time</h3>
                    <p className="text-gray-600">
                         Track your search metrics{' '}
                         {hasComparison && compareRange ? (
                              <span>
                                   with comparison to previous period ({compareRange.startDate} to {compareRange.endDate})
                              </span>
                         ) : (
                              'over the selected date range'
                         )}
                    </p>
               </div>
               {performanceData?.dailyPerformance?.length > 0 ? (
                    <div className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50 rounded-lg p-6 shadow-sm">
                         <div className="h-80">
                              <ResponsiveContainer
                                   width="100%"
                                   height="100%">
                                   <LineChart data={dailyData}>
                                        <CartesianGrid
                                             strokeDasharray="3 3"
                                             stroke="#f0f0f0"
                                        />
                                        <XAxis
                                             dataKey="date"
                                             tickFormatter={(value) =>
                                                  new Date(value).toLocaleDateString('en-US', {
                                                       month: 'short',
                                                       day: 'numeric'
                                                  })
                                             }
                                             stroke="#6b7280"
                                             fontSize={12}
                                        />
                                        <YAxis
                                             yAxisId="left"
                                             stroke="#6b7280"
                                             fontSize={12}
                                        />
                                        <YAxis
                                             yAxisId="right"
                                             orientation="right"
                                             stroke="#6b7280"
                                             fontSize={12}
                                        />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />

                                        {/* Primary data lines */}
                                        <Line
                                             yAxisId="left"
                                             type="monotone"
                                             dataKey="clicks"
                                             stroke="#3b82f6"
                                             strokeWidth={2}
                                             name="Clicks"
                                             dot={{ r: 3 }}
                                        />
                                        <Line
                                             yAxisId="left"
                                             type="monotone"
                                             dataKey="impressions"
                                             stroke="#10b981"
                                             strokeWidth={2}
                                             name="Impressions"
                                             dot={{ r: 3 }}
                                        />
                                        <Line
                                             yAxisId="right"
                                             type="monotone"
                                             dataKey="position"
                                             stroke="#f59e0b"
                                             strokeWidth={2}
                                             name="Avg Position"
                                             dot={{ r: 3 }}
                                        />

                                        {/* Comparison data lines (if enabled) */}
                                        {hasComparison && (
                                             <>
                                                  <Line
                                                       yAxisId="left"
                                                       type="monotone"
                                                       dataKey="clicksComparison"
                                                       stroke="#3b82f6"
                                                       strokeWidth={1}
                                                       strokeDasharray="5 5"
                                                       name="Clicks (Previous)"
                                                       dot={{ r: 2 }}
                                                       opacity={0.7}
                                                  />
                                                  <Line
                                                       yAxisId="left"
                                                       type="monotone"
                                                       dataKey="impressionsComparison"
                                                       stroke="#10b981"
                                                       strokeWidth={1}
                                                       strokeDasharray="5 5"
                                                       name="Impressions (Previous)"
                                                       dot={{ r: 2 }}
                                                       opacity={0.7}
                                                  />
                                                  <Line
                                                       yAxisId="right"
                                                       type="monotone"
                                                       dataKey="positionComparison"
                                                       stroke="#f59e0b"
                                                       strokeWidth={1}
                                                       strokeDasharray="5 5"
                                                       name="Avg Position (Previous)"
                                                       dot={{ r: 2 }}
                                                       opacity={0.7}
                                                  />
                                             </>
                                        )}
                                   </LineChart>
                              </ResponsiveContainer>
                         </div>
                    </div>
               ) : (
                    <div className="flex items-center justify-center h-64 text-gray-500 bg-gray-50 rounded-lg">
                         <div className="text-center">
                              <Search className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                              <p>No performance data available</p>
                         </div>
                    </div>
               )}

               {/* Summary comparison table */}
               {hasComparison && performanceData?.summary && performanceData?.comparisonData?.summary && (
                    <div className="mt-8 bg-gray-50 rounded-lg p-6">
                         <h4 className="text-md font-semibold text-gray-900 mb-4">Performance Comparison</h4>
                         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              {[
                                   {
                                        key: 'totalClicks',
                                        label: 'Total Clicks',
                                        current: performanceData.summary.totalClicks,
                                        previous: performanceData.comparisonData.summary.totalClicks
                                   },
                                   {
                                        key: 'totalImpressions',
                                        label: 'Total Impressions',
                                        current: performanceData.summary.totalImpressions,
                                        previous: performanceData.comparisonData.summary.totalImpressions
                                   },
                                   {
                                        key: 'averageCtr',
                                        label: 'Average CTR',
                                        current: performanceData.summary.averageCtr * 100,
                                        previous: performanceData.comparisonData.summary.averageCtr * 100,
                                        isPercentage: true
                                   },
                                   {
                                        key: 'averagePosition',
                                        label: 'Average Position',
                                        current: performanceData.summary.averagePosition,
                                        previous: performanceData.comparisonData.summary.averagePosition,
                                        isPosition: true
                                   }
                              ].map((metric, index) => {
                                   const percentageChange =
                                        metric.previous === 0
                                             ? metric.current > 0
                                                  ? 100
                                                  : 0
                                             : ((metric.current - metric.previous) / metric.previous) * 100

                                   const isPositive = metric.isPosition ? percentageChange <= 0 : percentageChange >= 0

                                   // Get rotating color based on index
                                   const cardColor = cardColorPalette[index % cardColorPalette.length]

                                   return (
                                        <div
                                             key={metric.key}
                                             className={`bg-gradient-to-br ${cardColor.gradient} rounded-lg p-4 border ${cardColor.border}`}>
                                             <div className={`text-sm font-medium ${cardColor.text} opacity-75 mb-1`}>{metric.label}</div>
                                             <div className="flex items-baseline justify-between">
                                                  <div className={`text-lg font-bold ${cardColor.text}`}>
                                                       {metric.isPercentage
                                                            ? `${metric.current.toFixed(2)}%`
                                                            : metric.isPosition
                                                              ? metric.current.toFixed(1)
                                                              : metric.current.toLocaleString()}
                                                  </div>
                                                  <div className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                                       {isPositive ? '+' : ''}
                                                       {percentageChange.toFixed(1)}%
                                                  </div>
                                             </div>
                                             <div className={`text-xs ${cardColor.text} opacity-60 mt-1`}>
                                                  Previous:{' '}
                                                  {metric.isPercentage
                                                       ? `${metric.previous.toFixed(2)}%`
                                                       : metric.isPosition
                                                         ? metric.previous.toFixed(1)
                                                         : metric.previous.toLocaleString()}
                                             </div>
                                        </div>
                                   )
                              })}
                         </div>
                    </div>
               )}
          </div>
     )
}

export default PerformanceTab
