// components/google-business/CustomerActions.jsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, UtensilsCrossed, Menu, Navigation } from 'lucide-react'
import { useState, useEffect } from 'react'

// Helper function to safely extract numeric values
const safeNumber = (value) => {
     if (typeof value === 'number') return value
     if (typeof value === 'string') return parseInt(value) || 0
     if (typeof value === 'object' && value !== null && value.current !== undefined) {
          return parseInt(value.current) || 0
     }
     return 0
}

// Helper function to safely render any value
const safeRender = (value) => {
     if (value === null || value === undefined) return ''
     if (typeof value === 'string' || typeof value === 'number') return String(value)
     if (typeof value === 'object') return JSON.stringify(value)
     return String(value)
}

// const CustomTooltip = ({ active, payload, label }) => {
//      if (active && payload && payload.length) {
//           return (
//                <div className="bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-lg p-3 shadow-xl">
//                     <p className="font-semibold text-gray-800">{safeRender(label)}</p>
//                     {payload.map((entry, index) => (
//                          <p
//                               key={index}
//                               style={{ color: entry.color }}
//                               className="text-sm font-medium">
//                               {safeRender(entry.name)}: {safeNumber(entry.value).toLocaleString()}
//                          </p>
//                     ))}
//                </div>
//           )
//      }
//      return null
// }

export default function CustomerActions({ projectId, api, dateRange }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)

     useEffect(() => {
          if (projectId) {
               fetchCustomerActionsData()
          }
     }, [projectId, dateRange]) // Now using dateRange prop

     const fetchCustomerActionsData = async () => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/google/business/actions/${projectId}?dateRange=${dateRange}`)
               setData(response.data.data)
               setError(null)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch customer actions data')
          } finally {
               setLoading(false)
          }
     }

     if (loading) {
          return (
               <div className="space-y-4">
                    <div className="animate-pulse">
                         <div className="grid gap-4 md:grid-cols-2 mb-6">
                              <div className="h-64 bg-gray-200 rounded"></div>
                              <div className="h-64 bg-gray-200 rounded"></div>
                         </div>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-600 mb-4">Error loading customer actions data: {safeRender(error)}</p>
                    <Button
                         onClick={fetchCustomerActionsData}
                         variant="outline">
                         Try Again
                    </Button>
               </div>
          )
     }

     if (!data) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">No customer actions data available</p>
               </div>
          )
     }

     // Safely extract data from response
     const interactions = data.interactions || {}
     const businessActions = data.business_actions || {}

     // Process actions data for charts with safe extraction
     const actionsData = [
          {
               action: 'Direction Requests',
               value: safeNumber(interactions.directionRequests?.current),
               color: '#10b981',
               change: safeNumber(interactions.directionRequests?.change),
               icon: Navigation,
               available: true
          },
          {
               action: 'Bookings',
               value: safeNumber(businessActions.bookings?.current),
               color: '#ec4899',
               change: safeNumber(businessActions.bookings?.change),
               icon: Calendar,
               available: true
          },
          {
               action: 'Food Orders',
               value: safeNumber(businessActions.foodOrders?.current),
               color: '#8b5cf6',
               change: safeNumber(businessActions.foodOrders?.change),
               icon: UtensilsCrossed,
               available: true
          },
          {
               action: 'Menu Clicks',
               value: safeNumber(businessActions.menuClicks?.current),
               color: '#06b6d4',
               change: safeNumber(businessActions.menuClicks?.change),
               icon: Menu,
               available: true
          }
     ]

     const availableActions = actionsData.filter((action) => action.available && action.value > 0)
     const hasData = availableActions.length > 0

     // Calculate total actions safely
     const totalActions = actionsData.reduce((sum, action) => sum + (action.value || 0), 0)

     // Find top action safely
     const topAction = availableActions.length > 0 ? availableActions.reduce((max, action) => (action.value > max.value ? action : max)) : null

     return (
          <div className="space-y-4">
               {/* Summary Stats */}
               {hasData && (
                    <div className="grid gap-4 md:grid-cols-4 mb-4">
                         <Card className="border border-green-200 bg-gradient-to-br from-white to-green-50">
                              <CardContent className="p-4">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-sm text-green-600 font-medium">Total Actions</p>
                                             <p className="text-2xl font-bold text-green-800">{totalActions.toLocaleString()}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                             <TrendingUp className="h-6 w-6 text-green-600" />
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>

                         <Card className="border border-blue-200 bg-gradient-to-br from-white to-blue-50">
                              <CardContent className="p-4">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-sm text-blue-600 font-medium">Active Metrics</p>
                                             <p className="text-2xl font-bold text-blue-800">{availableActions.length}/4</p>
                                        </div>
                                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                             <Menu className="h-6 w-6 text-blue-600" />
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>

                         <Card className="border border-purple-200 bg-gradient-to-br from-white to-purple-50">
                              <CardContent className="p-4">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-sm text-purple-600 font-medium">Date Range</p>
                                             <p className="text-lg font-bold text-purple-800">{safeRender(dateRange)}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                             <Calendar className="h-6 w-6 text-purple-600" />
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>

                         <Card className="border border-orange-200 bg-gradient-to-br from-white to-orange-50">
                              <CardContent className="p-4">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-sm text-orange-600 font-medium">Top Action</p>
                                             <p className="text-lg font-bold text-orange-800">{topAction ? safeRender(topAction.action) : 'None'}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                                             <TrendingUp className="h-6 w-6 text-orange-600" />
                                        </div>
                                   </div>
                              </CardContent>
                         </Card>
                    </div>
               )}

               <div className="grid gap-4 md:grid-cols-2">
                    {/* Actions Distribution - Updated with clean pie */}
                    <Card className="border-2 border-pink-200 bg-gradient-to-br from-white to-pink-50">
                         <CardHeader>
                              <CardTitle className="text-pink-800">Customer Actions Distribution</CardTitle>
                              <CardDescription className="text-pink-600">Breakdown of intent-based interactions</CardDescription>
                         </CardHeader>
                         <CardContent>
                              {hasData ? (
                                   <div>
                                        <ResponsiveContainer
                                             width="100%"
                                             height={240}>
                                             <PieChart>
                                                  <Pie
                                                       data={availableActions}
                                                       cx="50%"
                                                       cy="50%"
                                                       outerRadius={100}
                                                       fill="#8884d8"
                                                       dataKey="value">
                                                       {availableActions.map((entry, index) => (
                                                            <Cell
                                                                 key={`cell-${index}`}
                                                                 fill={entry.color}
                                                            />
                                                       ))}
                                                  </Pie>
                                                  <Tooltip
                                                       formatter={(value, name, props) => [`${value.toLocaleString()} actions`, props.payload.action]}
                                                  />
                                             </PieChart>
                                        </ResponsiveContainer>

                                        {/* Custom Legend */}
                                        <div className="mt-4 space-y-2">
                                             {availableActions.map((action) => (
                                                  <div
                                                       key={action.action}
                                                       className="flex justify-between items-center text-sm">
                                                       <div className="flex items-center gap-2">
                                                            <div
                                                                 className="w-3 h-3 rounded-full"
                                                                 style={{ backgroundColor: action.color }}
                                                            />
                                                            <span className="font-medium">{action.action}</span>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            <span className="font-bold">{action.value.toLocaleString()}</span>
                                                            <span className="text-gray-500">
                                                                 ({((action.value / totalActions) * 100).toFixed(1)}%)
                                                            </span>
                                                       </div>
                                                  </div>
                                             ))}
                                        </div>
                                   </div>
                              ) : (
                                   <div className="flex items-center justify-center h-64 text-gray-500">
                                        <div className="text-center">
                                             <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                             <p className="text-sm">No customer actions data available</p>
                                             <p className="text-xs mt-1">Data appears when customers take actions on your profile</p>
                                        </div>
                                   </div>
                              )}
                         </CardContent>
                    </Card>

                    {/* Action Performance */}
                    <Card className="border-2 border-cyan-200 bg-gradient-to-br from-white to-cyan-50">
                         <CardHeader>
                              <CardTitle className="text-cyan-800">Action Performance</CardTitle>
                              <CardDescription className="text-cyan-600">Individual metric breakdown</CardDescription>
                         </CardHeader>
                         <CardContent>
                              <div className="space-y-4">
                                   {actionsData.map((action, index) => {
                                        const bgColors = ['bg-green-100', 'bg-pink-100', 'bg-purple-100', 'bg-cyan-100']
                                        const Icon = action.icon

                                        return (
                                             <div
                                                  key={action.action}
                                                  className={`flex items-center justify-between p-3 rounded-lg ${bgColors[index]} border border-opacity-20`}>
                                                  <div className="flex items-center gap-3">
                                                       <div
                                                            className="w-4 h-4 rounded-full"
                                                            style={{ backgroundColor: action.color }}
                                                       />
                                                       <Icon className="h-4 w-4 text-gray-600" />
                                                       <span className="font-medium text-gray-800">{safeRender(action.action)}</span>
                                                       {action.value > 0 && (
                                                            <Badge
                                                                 variant="secondary"
                                                                 className="text-xs bg-green-100 text-green-800">
                                                                 Active
                                                            </Badge>
                                                       )}
                                                  </div>
                                                  <div className="flex items-center gap-4">
                                                       <span className="text-2xl font-bold text-gray-900">{action.value.toLocaleString()}</span>
                                                       {action.value > 0 && (
                                                            <div className="flex items-center">
                                                                 {action.change > 0 ? (
                                                                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                                                                 ) : action.change < 0 ? (
                                                                      <TrendingDown className="h-4 w-4 text-red-500" />
                                                                 ) : null}
                                                                 {action.change !== 0 && (
                                                                      <span
                                                                           className={`text-sm ml-1 font-medium ${
                                                                                action.change > 0 ? 'text-emerald-600' : 'text-red-600'
                                                                           }`}>
                                                                           {Math.abs(action.change).toFixed(1)}%
                                                                      </span>
                                                                 )}
                                                            </div>
                                                       )}
                                                  </div>
                                             </div>
                                        )
                                   })}
                              </div>

                              {/* Info about metrics */}
                              <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                   <div className="text-sm text-blue-800">
                                        <p className="font-medium mb-1">About Customer Actions:</p>
                                        <ul className="text-xs space-y-1 text-blue-700">
                                             <li>
                                                  • <strong>Direction Requests:</strong> Times customers requested directions to your location
                                             </li>
                                             <li>
                                                  • <strong>Bookings:</strong> Reservations made via Reserve with Google
                                             </li>
                                             <li>
                                                  • <strong>Food Orders:</strong> Orders placed through integrated delivery partners
                                             </li>
                                             <li>
                                                  • <strong>Menu Clicks:</strong> Interactions with your menu content
                                             </li>
                                        </ul>
                                   </div>
                              </div>
                         </CardContent>
                    </Card>
               </div>
          </div>
     )
}
