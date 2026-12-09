// // components/google-business/InsightsData.jsx
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { MapPin, Clock } from 'lucide-react'
// import { useState, useEffect } from 'react'

// export function InsightsData({ projectId, api }) {
//      const [data, setData] = useState(null)
//      const [loading, setLoading] = useState(true)

//      useEffect(() => {
//           if (projectId) {
//                fetchInsightsData()
//           }
//      }, [projectId])

//      const fetchInsightsData = async () => {
//           try {
//                setLoading(true)
//                const response = await api.get(`/api/v1/google/business/insights/${projectId}`)
//                setData(response.data.data)
//           } catch (err) {
//                console.error('Insights data error:', err)
//           } finally {
//                setLoading(false)
//           }
//      }

//      if (loading) {
//           return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>
//      }

//      return (
//           <div className="grid gap-4 md:grid-cols-2">
//                <Card className="border-2 border-fuchsia-200 bg-gradient-to-br from-white to-fuchsia-50">
//                     <CardHeader>
//                          <CardTitle className="flex items-center gap-2 text-fuchsia-800">
//                               <MapPin className="h-5 w-5 text-fuchsia-600" />
//                               Geographic Insights
//                          </CardTitle>
//                          <CardDescription className="text-fuchsia-600">
//                               <Badge
//                                    variant="secondary"
//                                    className="mr-2">
//                                    Coming Soon
//                               </Badge>
//                               Where your customers are coming from
//                          </CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                          <div className="flex items-center justify-center h-48 text-gray-500">
//                               <div className="text-center">
//                                    <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
//                                    <p className="text-sm">Geographic data not available via API</p>
//                                    <p className="text-xs mt-1">This feature has been deprecated</p>
//                               </div>
//                          </div>
//                     </CardContent>
//                </Card>

//                <Card className="border-2 border-sky-200 bg-gradient-to-br from-white to-sky-50">
//                     <CardHeader>
//                          <CardTitle className="flex items-center gap-2 text-sky-800">
//                               <Clock className="h-5 w-5 text-sky-600" />
//                               Peak Activity Times
//                          </CardTitle>
//                          <CardDescription className="text-sky-600">
//                               <Badge
//                                    variant="secondary"
//                                    className="mr-2">
//                                    Coming Soon
//                               </Badge>
//                               When customers interact most with your profile
//                          </CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                          <div className="flex items-center justify-center h-48 text-gray-500">
//                               <div className="text-center">
//                                    <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
//                                    <p className="text-sm">Hourly activity data not available via API</p>
//                                    <p className="text-xs mt-1">Daily aggregated data only</p>
//                               </div>
//                          </div>
//                     </CardContent>
//                </Card>
//           </div>
//      )
// }
