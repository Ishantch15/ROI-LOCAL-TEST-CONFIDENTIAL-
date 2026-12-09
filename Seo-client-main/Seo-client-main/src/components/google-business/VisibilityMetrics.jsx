// components/google-business/VisibilityMetrics.jsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { PieChartIcon, Globe, Clock, BarChart3, Activity } from 'lucide-react'
import { useState, useEffect } from 'react'

const CustomTooltip = ({ active, payload, label }) => {
     if (active && payload && payload.length) {
          return (
               <div className="bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-lg p-3 shadow-xl">
                    <p className="font-semibold text-gray-800">{label}</p>
                    {payload.map((entry, index) => (
                         <p
                              key={index}
                              style={{ color: entry.color }}
                              className="text-sm font-medium">
                              {entry.name}: {entry.value?.toLocaleString()}
                         </p>
                    ))}
               </div>
          )
     }
     return null
}

export default function VisibilityMetrics({ projectId, api, dateRange }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [chartType, setChartType] = useState('bar')

     useEffect(() => {
          if (projectId) {
               fetchVisibilityData()
          }
     }, [projectId, dateRange]) // Now using dateRange prop

     const fetchVisibilityData = async () => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/google/business/visibility/${projectId}?dateRange=${dateRange}`)
               setData(response.data.data)
               setError(null)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch visibility data')
          } finally {
               setLoading(false)
          }
     }

     if (loading) {
          return (
               <div className="space-y-4">
                    <div className="animate-pulse">
                         <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                         <div className="h-64 bg-gray-200 rounded mb-4"></div>
                         <div className="grid gap-4 md:grid-cols-3">
                              <div className="h-48 bg-gray-200 rounded"></div>
                              <div className="h-48 bg-gray-200 rounded"></div>
                              <div className="h-48 bg-gray-200 rounded"></div>
                         </div>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-600 mb-4">Error loading visibility data: {error}</p>
                    <Button
                         onClick={fetchVisibilityData}
                         variant="outline">
                         Try Again
                    </Button>
               </div>
          )
     }

     if (!data) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">No visibility data available</p>
               </div>
          )
     }

     return (
          <div className="space-y-4">
               <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-800">Visibility Metrics</h3>
                    <div className="flex items-center gap-2">
                         <Button
                              variant={chartType === 'bar' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setChartType('bar')}
                              className={chartType === 'bar' ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-200 text-blue-700 hover:bg-blue-50'}>
                              <BarChart3 className="h-4 w-4" />
                         </Button>
                         <Button
                              variant={chartType === 'line' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setChartType('line')}
                              className={
                                   chartType === 'line'
                                        ? 'bg-emerald-600 hover:bg-emerald-700'
                                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }>
                              <Activity className="h-4 w-4" />
                         </Button>
                    </div>
               </div>

               <Card className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
                    <CardHeader>
                         <CardTitle className="text-blue-800">Visibility Trends</CardTitle>
                         <CardDescription className="text-blue-600">How often your listing appeared in Google Search and Maps</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ResponsiveContainer
                              width="100%"
                              height={300}>
                              {chartType === 'bar' ? (
                                   <BarChart data={data.trends || []}>
                                        <CartesianGrid
                                             strokeDasharray="3 3"
                                             stroke="#e0e7ff"
                                        />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Bar
                                             dataKey="desktopSearch"
                                             fill="#3b82f6"
                                             name="Desktop Search"
                                        />
                                        <Bar
                                             dataKey="mobileSearch"
                                             fill="#10b981"
                                             name="Mobile Search"
                                        />
                                        <Bar
                                             dataKey="desktopMaps"
                                             fill="#f59e0b"
                                             name="Desktop Maps"
                                        />
                                        <Bar
                                             dataKey="mobileMaps"
                                             fill="#ef4444"
                                             name="Mobile Maps"
                                        />
                                   </BarChart>
                              ) : (
                                   <LineChart data={data.trends || []}>
                                        <CartesianGrid
                                             strokeDasharray="3 3"
                                             stroke="#e0e7ff"
                                        />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Line
                                             type="monotone"
                                             dataKey="totalImpressions"
                                             stroke="#3b82f6"
                                             strokeWidth={3}
                                             name="Total Impressions"
                                        />
                                        <Line
                                             type="monotone"
                                             dataKey="searchImpressions"
                                             stroke="#10b981"
                                             strokeWidth={2}
                                             name="Search"
                                        />
                                        <Line
                                             type="monotone"
                                             dataKey="mapsImpressions"
                                             stroke="#f59e0b"
                                             strokeWidth={2}
                                             name="Maps"
                                        />
                                   </LineChart>
                              )}
                         </ResponsiveContainer>
                    </CardContent>
               </Card>

               <div className="grid gap-4 md:grid-cols-3">
                    {/* Platform Breakdown - Updated with clean pie */}
                    <Card className="border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50">
                         <CardHeader>
                              <CardTitle className="flex items-center gap-2 text-purple-800">
                                   <PieChartIcon className="h-5 w-5 text-purple-600" />
                                   Platform Breakdown
                              </CardTitle>
                         </CardHeader>
                         <CardContent>
                              <ResponsiveContainer
                                   width="100%"
                                   height={200}>
                                   <PieChart>
                                        <Pie
                                             data={data.platformBreakdown || []}
                                             cx="50%"
                                             cy="50%"
                                             outerRadius={80}
                                             fill="#8884d8"
                                             dataKey="percentage">
                                             {(data.platformBreakdown || []).map((entry, index) => (
                                                  <Cell
                                                       key={`cell-${index}`}
                                                       fill={index === 0 ? '#8b5cf6' : '#06b6d4'}
                                                  />
                                             ))}
                                        </Pie>
                                        <Tooltip
                                             formatter={(value, name, props) => [
                                                  `${value}% (${props.payload.impressions?.toLocaleString()} impressions)`,
                                                  props.payload.platform
                                             ]}
                                        />
                                   </PieChart>
                              </ResponsiveContainer>
                              <div className="mt-4 space-y-2">
                                   {(data.platformBreakdown || []).map((platform, index) => (
                                        <div
                                             key={platform.platform}
                                             className="flex justify-between text-sm">
                                             <div className="flex items-center gap-2">
                                                  <div
                                                       className="w-3 h-3 rounded-full"
                                                       style={{ backgroundColor: index === 0 ? '#8b5cf6' : '#06b6d4' }}
                                                  />
                                                  <span>{platform.platform}</span>
                                             </div>
                                             <span className="font-medium">
                                                  {platform.percentage}% ({platform.impressions?.toLocaleString()})
                                             </span>
                                        </div>
                                   ))}
                              </div>
                         </CardContent>
                    </Card>

                    {/* Device Breakdown - Updated with clean pie */}
                    <Card className="border-2 border-emerald-200 bg-gradient-to-br from-white to-emerald-50">
                         <CardHeader>
                              <CardTitle className="flex items-center gap-2 text-emerald-800">
                                   <Globe className="h-5 w-5 text-emerald-600" />
                                   Device Breakdown
                              </CardTitle>
                         </CardHeader>
                         <CardContent>
                              <ResponsiveContainer
                                   width="100%"
                                   height={200}>
                                   <PieChart>
                                        <Pie
                                             data={data.deviceBreakdown || []}
                                             cx="50%"
                                             cy="50%"
                                             outerRadius={80}
                                             fill="#8884d8"
                                             dataKey="percentage">
                                             {(data.deviceBreakdown || []).map((entry, index) => (
                                                  <Cell
                                                       key={`cell-${index}`}
                                                       fill={index === 0 ? '#10b981' : '#f59e0b'}
                                                  />
                                             ))}
                                        </Pie>
                                        <Tooltip
                                             formatter={(value, name, props) => [
                                                  `${value}% (${props.payload.impressions?.toLocaleString()} impressions)`,
                                                  props.payload.device
                                             ]}
                                        />
                                   </PieChart>
                              </ResponsiveContainer>
                              <div className="mt-4 space-y-2">
                                   {(data.deviceBreakdown || []).map((device, index) => (
                                        <div
                                             key={device.device}
                                             className="flex justify-between text-sm">
                                             <div className="flex items-center gap-2">
                                                  <div
                                                       className="w-3 h-3 rounded-full"
                                                       style={{ backgroundColor: index === 0 ? '#10b981' : '#f59e0b' }}
                                                  />
                                                  <span>{device.device}</span>
                                             </div>
                                             <span className="font-medium">
                                                  {device.percentage}% ({device.impressions?.toLocaleString()})
                                             </span>
                                        </div>
                                   ))}
                              </div>
                         </CardContent>
                    </Card>

                    {/* Peak Activity Hours */}
                    <Card className="border-2 border-orange-200 bg-gradient-to-br from-white to-orange-50">
                         <CardHeader>
                              <CardTitle className="flex items-center gap-2 text-orange-800">
                                   <Clock className="h-5 w-5 text-orange-600" />
                                   Peak Activity Hours
                              </CardTitle>
                              <CardDescription>Coming Soon</CardDescription>
                         </CardHeader>
                         <CardContent>
                              <div className="flex items-center justify-center h-48 text-gray-500">
                                   <div className="text-center">
                                        <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                        <p className="text-sm">Hourly data not available via API</p>
                                   </div>
                              </div>
                         </CardContent>
                    </Card>
               </div>
          </div>
     )
}
