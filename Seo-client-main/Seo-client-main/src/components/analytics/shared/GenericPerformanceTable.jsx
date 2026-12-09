// components/analytics/shared/GenericPerformanceTable.jsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export const GenericPerformanceTable = ({
     data,
     formatMetricValue,
     nameKey = 'channel', // Default to 'channel', can be 'searchEngine', 'source', etc.
     title = 'Performance'
}) => {
     // Function to check if a metric has data
     const hasMetricData = (metricKey) => {
          if (!data || data.length === 0) return false

          return data.some((item) => {
               const value = item[metricKey]
               if (value === null || value === undefined) return false

               // If it's an object with a value property, check that
               if (typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, 'value')) {
                    return value.value !== null && value.value !== undefined && value.value !== ''
               }

               // Otherwise check the direct value
               return value !== '' && value !== 0 && value !== '0'
          })
     }

     // Determine which columns to show
     const visibleMetrics = {
          sessions: hasMetricData('sessions'),
          engagedSessions: hasMetricData('engagedSessions'),
          newUsers: hasMetricData('newUsers'),
          users: hasMetricData('users'),
          views: hasMetricData('views'),
          avgEngagementTime: hasMetricData('avgEngagementTime'),
          engagementRate: hasMetricData('engagementRate'),
          conversions: hasMetricData('conversions'),
          goalValue: (nameKey === 'goal' || nameKey === 'product') && hasMetricData('goalValue')
     }

     // Count visible columns (including the name column)
     const visibleColumnCount = 1 + Object.values(visibleMetrics).filter(Boolean).length

     const getHeaderLabel = () => {
          switch (nameKey) {
               case 'searchEngine':
                    return 'SEARCH ENGINE'
               case 'source':
                    return 'SOURCE'
               case 'page':
                    return 'PAGE'
               case 'device':
                    return 'DEVICE'
               case 'country':
                    return 'COUNTRY'
               case 'goal':
                    return 'GOAL'
               case 'product':
                    return 'PRODUCT'
               case 'channel':
               default:
                    return 'CHANNEL'
          }
     }

     return (
          <Card className="shadow-sm border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 ">
               <CardHeader>
                    <CardTitle className="text-lg font-semibold">{title}</CardTitle>
               </CardHeader>
               <CardContent>
                    <div className="overflow-x-auto">
                         <Table>
                              <TableHeader>
                                   <TableRow className="hover:bg-transparent">
                                        <TableHead className="font-semibold">{getHeaderLabel()}</TableHead>
                                        {visibleMetrics.sessions && <TableHead className="text-right font-semibold">SESSIONS</TableHead>}
                                        {visibleMetrics.engagedSessions && <TableHead className="text-right font-semibold">ENG. SESS.</TableHead>}
                                        {visibleMetrics.newUsers && <TableHead className="text-right font-semibold">NEW USERS</TableHead>}
                                        {visibleMetrics.users && <TableHead className="text-right font-semibold">USERS</TableHead>}
                                        {visibleMetrics.views && <TableHead className="text-right font-semibold">VIEWS</TableHead>}
                                        {visibleMetrics.avgEngagementTime && <TableHead className="text-right font-semibold">AVG. TIME</TableHead>}
                                        {visibleMetrics.engagementRate && <TableHead className="text-right font-semibold">ENG. RATE</TableHead>}
                                        {visibleMetrics.conversions && <TableHead className="text-right font-semibold">CONV.</TableHead>}
                                        {visibleMetrics.goalValue && <TableHead className="text-right font-semibold">GOAL VALUE</TableHead>}
                                   </TableRow>
                              </TableHeader>
                              <TableBody>
                                   {data && data.length > 0 ? (
                                        data.map((item, index) => {
                                             const itemName = item[nameKey]
                                             return (
                                                  <TableRow
                                                       key={index}
                                                       className="hover:bg-gray-50">
                                                       <TableCell className="font-medium">{itemName}</TableCell>
                                                       {visibleMetrics.sessions && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.sessions, 'sessions')}
                                                                      </div>
                                                                      {item.sessions?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.sessions.direction === 'up' ? 'text-green-600' : item.sessions.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.sessions.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.sessions.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.sessions.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.engagedSessions && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.engagedSessions, 'engagedSessions')}
                                                                      </div>
                                                                      {item.engagedSessions?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.engagedSessions.direction === 'up' ? 'text-green-600' : item.engagedSessions.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.engagedSessions.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.engagedSessions.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.engagedSessions.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.newUsers && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.newUsers, 'newUsers')}
                                                                      </div>
                                                                      {item.newUsers?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.newUsers.direction === 'up' ? 'text-green-600' : item.newUsers.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.newUsers.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.newUsers.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.newUsers.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.users && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">{formatMetricValue(item.users, 'users')}</div>
                                                                      {item.users?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.users.direction === 'up' ? 'text-green-600' : item.users.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.users.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.users.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.users.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.views && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">{formatMetricValue(item.views, 'views')}</div>
                                                                      {item.views?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.views.direction === 'up' ? 'text-green-600' : item.views.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.views.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.views.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.views.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.avgEngagementTime && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.avgEngagementTime, 'avgEngagementTime')}
                                                                      </div>
                                                                      {item.avgEngagementTime?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.avgEngagementTime.direction === 'up' ? 'text-green-600' : item.avgEngagementTime.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.avgEngagementTime.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.avgEngagementTime.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.avgEngagementTime.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.engagementRate && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.engagementRate, 'engagementRate')}
                                                                      </div>
                                                                      {item.engagementRate?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.engagementRate.direction === 'up' ? 'text-green-600' : item.engagementRate.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.engagementRate.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.engagementRate.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.engagementRate.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.conversions && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.conversions, 'conversions')}
                                                                      </div>
                                                                      {item.conversions?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.conversions.direction === 'up' ? 'text-green-600' : item.conversions.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.conversions.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.conversions.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.conversions.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                       {visibleMetrics.goalValue && (
                                                            <TableCell className="text-right">
                                                                 <div className="space-y-0.5">
                                                                      <div className="font-medium">
                                                                           {formatMetricValue(item.goalValue, 'goalValue')}
                                                                      </div>
                                                                      {item.goalValue?.change && (
                                                                           <div
                                                                                className={`text-xs ${item.goalValue.direction === 'up' ? 'text-green-600' : item.goalValue.direction === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                                                                                {item.goalValue.direction === 'up'
                                                                                     ? '↑'
                                                                                     : item.goalValue.direction === 'down'
                                                                                       ? '↓'
                                                                                       : '−'}{' '}
                                                                                {item.goalValue.change}%
                                                                           </div>
                                                                      )}
                                                                 </div>
                                                            </TableCell>
                                                       )}
                                                  </TableRow>
                                             )
                                        })
                                   ) : (
                                        <TableRow>
                                             <TableCell
                                                  colSpan={visibleColumnCount}
                                                  className="text-center text-muted-foreground py-4">
                                                  No performance data available
                                             </TableCell>
                                        </TableRow>
                                   )}
                              </TableBody>
                         </Table>
                    </div>
               </CardContent>
          </Card>
     )
}
