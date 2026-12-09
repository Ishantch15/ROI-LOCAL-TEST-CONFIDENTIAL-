// components/google-business/EngagementMetrics.jsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Search, Phone, MapPin, MessageSquare, TrendingUp } from 'lucide-react'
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

const MetricCard = ({ title, current, change, icon: Icon, color, trend, showComparison }) => {
     const isPositive = change > 0

     const colorClasses = {
          emerald: 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50',
          blue: 'border-blue-200 bg-gradient-to-br from-white to-blue-50',
          purple: 'border-purple-200 bg-gradient-to-br from-white to-purple-50',
          orange: 'border-orange-200 bg-gradient-to-br from-white to-orange-50'
     }

     const iconColorClasses = {
          emerald: 'text-emerald-600',
          blue: 'text-blue-600',
          purple: 'text-purple-600',
          orange: 'text-orange-600'
     }

     return (
          <Card className={`hover:shadow-lg transition-shadow border-2 ${colorClasses[color]}`}>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className={`text-sm font-medium text-${color}-800`}>{title}</CardTitle>
                    <Icon className={`h-4 w-4 ${iconColorClasses[color]}`} />
               </CardHeader>
               <CardContent>
                    <div className="text-2xl font-bold text-gray-900">{current?.toLocaleString() || 0}</div>

                    {/* Conditional comparison section */}
                    {showComparison && (
                         <div className="flex items-center justify-between">
                              <div className="flex items-center text-xs text-muted-foreground">
                                   <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                   <span className={`font-medium ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {Math.abs(change || 0).toFixed(1)}%
                                   </span>
                                   <span className="ml-1">vs previous</span>
                              </div>
                              {trend && trend.length > 0 && (
                                   <div className="w-16 h-8">
                                        <ResponsiveContainer
                                             width="100%"
                                             height="100%">
                                             <LineChart data={trend.map((val, idx) => ({ value: val, index: idx }))}>
                                                  <Line
                                                       type="monotone"
                                                       dataKey="value"
                                                       stroke="#10b981"
                                                       strokeWidth={2}
                                                       dot={false}
                                                  />
                                             </LineChart>
                                        </ResponsiveContainer>
                                   </div>
                              )}
                         </div>
                    )}
               </CardContent>
          </Card>
     )
}

export default function EngagementMetrics({ projectId, api, dateRange, showComparison = true }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)

     useEffect(() => {
          if (projectId) {
               fetchEngagementData()
          }
     }, [projectId, dateRange])

     const fetchEngagementData = async () => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/google/business/engagement/${projectId}?dateRange=${dateRange}`)
               setData(response.data.data)
               setError(null)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch engagement data')
          } finally {
               setLoading(false)
          }
     }

     if (loading) {
          return (
               <div className="space-y-4">
                    <div className="animate-pulse">
                         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
                              {[1, 2, 3, 4].map((i) => (
                                   <div
                                        key={i}
                                        className="h-32 bg-gray-200 rounded"></div>
                              ))}
                         </div>
                         <div className="h-64 bg-gray-200 rounded"></div>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-600 mb-4">Error loading engagement data: {error}</p>
                    <Button
                         onClick={fetchEngagementData}
                         variant="outline">
                         Try Again
                    </Button>
               </div>
          )
     }

     if (!data) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">No engagement data available</p>
               </div>
          )
     }

     const engagementMetrics = [
          {
               title: 'Website Clicks',
               current: data.websiteClicks?.current || 0,
               change: data.websiteClicks?.change || 0,
               icon: Search,
               color: 'emerald',
               trend: data.websiteClicks?.trend || []
          },
          {
               title: 'Call Clicks',
               current: data.callClicks?.current || 0,
               change: data.callClicks?.change || 0,
               icon: Phone,
               color: 'blue',
               trend: data.callClicks?.trend || []
          },
          {
               title: 'Direction Requests',
               current: data.directionRequests?.current || 0,
               change: data.directionRequests?.change || 0,
               icon: MapPin,
               color: 'purple',
               trend: data.directionRequests?.trend || []
          },
          {
               title: 'Messages',
               current: data.messages?.current || 0,
               change: data.messages?.change || 0,
               icon: MessageSquare,
               color: 'orange',
               trend: data.messages?.trend || []
          }
     ]

     return (
          <div className="space-y-4">
               {/* Metric Cards */}
               <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {engagementMetrics.map((metric) => (
                         <MetricCard
                              key={metric.title}
                              title={metric.title}
                              current={metric.current}
                              change={metric.change}
                              icon={metric.icon}
                              color={metric.color}
                              trend={metric.trend}
                              showComparison={showComparison}
                         />
                    ))}
               </div>

               {/* Weekly Breakdown Chart */}
               <Card className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
                    <CardHeader>
                         <CardTitle className="text-indigo-800">Weekly Engagement Breakdown</CardTitle>
                         <CardDescription className="text-indigo-600">Daily engagement patterns throughout the week</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ResponsiveContainer
                              width="100%"
                              height={300}>
                              <BarChart data={data.weeklyData || []}>
                                   <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e0e7ff"
                                   />
                                   <XAxis dataKey="day" />
                                   <YAxis />
                                   <Tooltip content={<CustomTooltip />} />
                                   <Legend />
                                   <Bar
                                        dataKey="websiteClicks"
                                        fill="#10b981"
                                        name="Website Clicks"
                                   />
                                   <Bar
                                        dataKey="callClicks"
                                        fill="#3b82f6"
                                        name="Call Clicks"
                                   />
                                   <Bar
                                        dataKey="directionRequests"
                                        fill="#8b5cf6"
                                        name="Direction Requests"
                                   />
                                   <Bar
                                        dataKey="messages"
                                        fill="#f59e0b"
                                        name="Messages"
                                   />
                              </BarChart>
                         </ResponsiveContainer>
                    </CardContent>
               </Card>
          </div>
     )
}
