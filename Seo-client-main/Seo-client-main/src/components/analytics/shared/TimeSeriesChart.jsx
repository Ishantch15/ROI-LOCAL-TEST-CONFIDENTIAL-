// components/analytics/shared/TimeSeriesChart.jsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { CustomTooltip } from './CustomTooltip'
import { CustomXAxisTick } from './CustomXAxisTick'

export const TimeSeriesChart = ({ chartData, selectedMetricLabel, selectedMetric, currentPeriodLabel, comparisonPeriodLabel }) => {
     return (
          <Card className="shadow-sm border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
               <CardHeader>
                    <CardTitle className="text-lg font-semibold">{selectedMetricLabel} Over Time</CardTitle>
               </CardHeader>
               <CardContent>
                    <ResponsiveContainer
                         width="100%"
                         height={400}>
                         <LineChart
                              data={chartData}
                              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                              <CartesianGrid
                                   strokeDasharray="3 3"
                                   stroke="#f0f0f0"
                              />
                              <XAxis
                                   dataKey="date"
                                   axisLine={false}
                                   tick={<CustomXAxisTick />}
                                   tickLine={false}
                                   height={60}
                              />
                              <YAxis
                                   axisLine={false}
                                   tick={{ fontSize: 12 }}
                                   tickLine={false}
                                   allowDecimals={false}
                              />
                              <Tooltip
                                   content={
                                        <CustomTooltip
                                             selectedMetric={selectedMetric}
                                             currentPeriodLabel={currentPeriodLabel}
                                             comparisonPeriodLabel={comparisonPeriodLabel}
                                        />
                                   }
                                   cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                              />
                              <Legend
                                   wrapperStyle={{ paddingTop: '20px' }}
                                   iconType="circle"
                              />
                              {/* Current period line */}
                              <Line
                                   type="monotone"
                                   dataKey="current"
                                   stroke="#4F46E5"
                                   strokeWidth={3}
                                   dot={{ fill: '#4F46E5', r: 4 }}
                                   name={currentPeriodLabel || 'Current Period'}
                                   activeDot={{ r: 6 }}
                              />
                              {/* Comparison period line (if available) */}
                              {comparisonPeriodLabel && (
                                   <Line
                                        type="monotone"
                                        dataKey="comparison"
                                        stroke="#F59E0B"
                                        strokeWidth={3}
                                        dot={{ fill: '#F59E0B', r: 4 }}
                                        name={comparisonPeriodLabel}
                                        activeDot={{ r: 6 }}
                                   />
                              )}
                         </LineChart>
                    </ResponsiveContainer>
               </CardContent>
          </Card>
     )
}
