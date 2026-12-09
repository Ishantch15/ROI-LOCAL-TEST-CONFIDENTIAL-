// components/analytics/shared/generic-progress.jsx
// No changes needed in this file for the current request.

export const GenericProgress = ({ data, selectedMetric, isCompareEnabled, nameKey = 'channel' }) => {
     const metricKeyMap = {
          sessions: 'sessions',
          engagedSessions: 'engagedSessions',
          newUsers: 'newUsers',
          users: 'users',
          views: 'views',
          conversions: 'conversions'
     }

     const metricKey = metricKeyMap[selectedMetric] || 'sessions'
     const safeData = Array.isArray(data) ? data : []

     return (
          <div className="space-y-4">
               {safeData.slice(0, 6).map((item, index) => {
                    const currentPeriodMetricData = item[metricKey]
                    const currentPercentage = currentPeriodMetricData?.percentage || '0%'
                    const numericCurrentPercentage = Number.parseFloat(currentPercentage.replace('%', '')) || 0
                    const itemName = item[nameKey]

                    let numericComparisonPercentage = 0
                    if (isCompareEnabled && currentPeriodMetricData?.previousValue) {
                         const currentValue = Number.parseFloat(currentPeriodMetricData.value?.replace(/[^\d.-]/g, '')) || 0
                         const previousValue = Number.parseFloat(currentPeriodMetricData.previousValue?.replace(/[^\d.-]/g, '')) || 0

                         if (previousValue !== 0) {
                              if (numericCurrentPercentage !== 0 && currentValue !== 0) {
                                   numericComparisonPercentage = (previousValue / currentValue) * numericCurrentPercentage
                              } else if (currentValue === 0 && previousValue > 0) {
                                   numericComparisonPercentage = 5
                              }
                         }
                    }
                    const displayCurrentPercentage = Math.min(numericCurrentPercentage, 100)
                    const displayComparisonPercentage = Math.min(numericComparisonPercentage, 100)

                    return (
                         <div
                              key={index}
                              className="space-y-1">
                              <div className="flex items-center justify-between">
                                   <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{itemName}</span>
                                   </div>
                                   <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{currentPercentage}</span>
                              </div>
                              <div className="relative w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                   {isCompareEnabled && displayComparisonPercentage > 0 ? (
                                        <>
                                             {displayCurrentPercentage >= displayComparisonPercentage ? (
                                                  <>
                                                       <div
                                                            className="absolute top-0 left-0 h-2.5 rounded-full transition-all duration-500 z-10"
                                                            style={{
                                                                 width: `${displayCurrentPercentage}%`,
                                                                 backgroundColor: 'var(--theme-primary, #4F46E5)'
                                                            }}
                                                       />
                                                       <div
                                                            className="absolute top-0 left-0 h-2.5 rounded-full transition-all duration-500 z-20"
                                                            style={{
                                                                 width: `${displayComparisonPercentage}%`,
                                                                 backgroundColor: 'var(--theme-secondary, #F59E0B)'
                                                            }}
                                                       />
                                                  </>
                                             ) : (
                                                  <>
                                                       <div
                                                            className="absolute top-0 left-0 h-2.5 rounded-full transition-all duration-500 z-10"
                                                            style={{
                                                                 width: `${displayComparisonPercentage}%`,
                                                                 backgroundColor: 'var(--theme-secondary, #F59E0B)'
                                                            }}
                                                       />
                                                       <div
                                                            className="absolute top-0 left-0 h-2.5 rounded-full transition-all duration-500 z-20"
                                                            style={{
                                                                 width: `${displayCurrentPercentage}%`,
                                                                 backgroundColor: 'var(--theme-primary, #4F46E5)'
                                                            }}
                                                       />
                                                  </>
                                             )}
                                        </>
                                   ) : (
                                        <div
                                             className="h-2.5 rounded-full transition-all duration-500"
                                             style={{
                                                  width: `${displayCurrentPercentage}%`,
                                                  backgroundColor: 'var(--theme-primary, #4F46E5)'
                                             }}
                                        />
                                   )}
                              </div>
                         </div>
                    )
               })}
          </div>
     )
}
