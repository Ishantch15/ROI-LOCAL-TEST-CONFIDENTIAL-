// components/analytics/shared/CustomTooltip.jsx
import { metricConfig } from './constants'

export const CustomTooltip = ({ active, payload, label, selectedMetric, currentPeriodLabel, comparisonPeriodLabel }) => {
     if (!active || !payload || !payload.length) return null

     // Extract dates from the label (which contains both current and comparison dates)
     const dates = label.split('\n')
     const currentDate = dates[0]
     const comparisonDate = dates[1]

     // Get metric label
     const metricLabel = metricConfig[selectedMetric]?.label || 'Sessions'

     // Format values based on metric type
     const formatValue = (value, metric) => {
          if (!value && value !== 0) return 'N/A'

          if (metric === 'avgEngagementTime') {
               return value // Already formatted as time string
          }

          if (metric === 'engagementRate' || metric === 'newUsers') {
               return value // Already formatted as percentage
          }

          // For numeric values, add commas
          return typeof value === 'number' ? value.toLocaleString() : value
     }

     return (
          <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
               <div className="space-y-2">
                    {/* Current period data */}
                    {payload.find((p) => p.dataKey === 'current') && (
                         <div className="flex items-center gap-2">
                              <div
                                   className="w-3 h-3 rounded-full"
                                   style={{ backgroundColor: '#4F46E5' }}
                              />
                              <div className="text-sm">
                                   <div className="font-medium text-gray-900">{currentPeriodLabel || 'Current Period'}</div>
                                   <div className="text-gray-600">{currentDate}</div>
                                   <div className="font-semibold text-gray-900">
                                        {metricLabel}: {formatValue(payload.find((p) => p.dataKey === 'current')?.value, selectedMetric)}
                                   </div>
                              </div>
                         </div>
                    )}

                    {/* Comparison period data */}
                    {payload.find((p) => p.dataKey === 'comparison') && comparisonDate && (
                         <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                              <div
                                   className="w-3 h-3 rounded-full"
                                   style={{ backgroundColor: '#F59E0B' }}
                              />
                              <div className="text-sm">
                                   <div className="font-medium text-gray-900">{comparisonPeriodLabel || 'Comparison Period'}</div>
                                   <div className="text-gray-600">{comparisonDate}</div>
                                   <div className="font-semibold text-gray-900">
                                        {metricLabel}: {formatValue(payload.find((p) => p.dataKey === 'comparison')?.value, selectedMetric)}
                                   </div>
                              </div>
                         </div>
                    )}

                    {/* Show difference if both values are available */}
                    {payload.find((p) => p.dataKey === 'current') &&
                         payload.find((p) => p.dataKey === 'comparison') &&
                         (() => {
                              const currentValue = payload.find((p) => p.dataKey === 'current')?.value
                              const comparisonValue = payload.find((p) => p.dataKey === 'comparison')?.value

                              if (
                                   currentValue != null &&
                                   comparisonValue != null &&
                                   typeof currentValue === 'number' &&
                                   typeof comparisonValue === 'number'
                              ) {
                                   const difference = currentValue - comparisonValue
                                   const percentChange = comparisonValue !== 0 ? (difference / comparisonValue) * 100 : 0
                                   const isPositive = difference > 0
                                   const isNegative = difference < 0

                                   return (
                                        <div className="mt-3 pt-3 border-t border-gray-100">
                                             <div className="text-sm">
                                                  <div className="font-medium text-gray-700">Difference</div>
                                                  <div
                                                       className={`font-semibold ${isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'}`}>
                                                       {isPositive ? '+' : ''}
                                                       {difference.toLocaleString()}({isPositive ? '+' : ''}
                                                       {percentChange.toFixed(1)}%)
                                                  </div>
                                             </div>
                                        </div>
                                   )
                              }
                              return null
                         })()}
               </div>
          </div>
     )
}
