// components/google-business/KeywordData.jsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Search, TrendingUp, TrendingDown } from 'lucide-react'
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

// Helper component to display impression count with threshold indicator
const ImpressionDisplay = ({ impressions, isThreshold, className = '' }) => {
     if (isThreshold) {
          return (
               <span className={`inline-flex items-center gap-1 ${className}`}>
                    <span className="text-orange-600 font-medium">&lt; {impressions?.toLocaleString() || 0}</span>
                    <span
                         className="text-orange-500 text-xs px-1.5 py-0.5 bg-orange-50 border border-orange-200 rounded-full"
                         title="Actual value is below this threshold for privacy protection">
                         est
                    </span>
               </span>
          )
     }

     return <span className={className}>{impressions?.toLocaleString() || 0}</span>
}

export default function KeywordData({ projectId, api, dateRange }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [searchTerm, setSearchTerm] = useState('')

     useEffect(() => {
          if (projectId) {
               fetchKeywordData()
          }
     }, [projectId, dateRange]) // Now using dateRange prop

     const fetchKeywordData = async () => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/google/business/keywords/${projectId}?dateRange=${dateRange}`)
               setData(response.data.data)
               setError(null)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch keyword data')
          } finally {
               setLoading(false)
          }
     }

     if (loading) {
          return (
               <div className="space-y-4">
                    <div className="animate-pulse">
                         <div className="flex items-center gap-4 mb-4">
                              <div className="h-10 bg-gray-200 rounded flex-1 max-w-sm"></div>
                              <div className="h-6 w-20 bg-gray-200 rounded"></div>
                         </div>
                         <div className="grid gap-4 md:grid-cols-2">
                              <div className="h-80 bg-gray-200 rounded"></div>
                              <div className="h-80 bg-gray-200 rounded"></div>
                         </div>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-600 mb-4">Error loading keyword data: {error}</p>
                    <Button
                         onClick={fetchKeywordData}
                         variant="outline">
                         Try Again
                    </Button>
               </div>
          )
     }

     if (!data) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">No keyword data available</p>
               </div>
          )
     }

     const keywords = data.keywords || []
     const filteredKeywords = keywords.filter((keyword) => keyword.query?.toLowerCase().includes(searchTerm.toLowerCase()))

     // Process keywords for trend chart
     const trendData = filteredKeywords.slice(0, 5).map((k) => ({
          name: k.query?.split(' ')[0] || 'Unknown',
          impressions: k.impressions || 0
     }))

     return (
          <div className="space-y-4">
               <div className="flex items-center gap-4">
                    <div className="flex-1">
                         <Input
                              placeholder="Search keywords..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="max-w-sm"
                              icon={<Search className="h-4 w-4" />}
                         />
                    </div>
                    <Badge variant="secondary">{filteredKeywords.length} keywords</Badge>
               </div>

               <div className="grid gap-4 md:grid-cols-2">
                    {/* Top Search Keywords */}
                    <Card className="border-2 border-yellow-200 bg-gradient-to-br from-white to-yellow-50">
                         <CardHeader>
                              <CardTitle className="text-yellow-800">Top Search Keywords</CardTitle>
                              <CardDescription className="text-yellow-600">Keywords people used to find your profile</CardDescription>
                         </CardHeader>
                         <CardContent>
                              {filteredKeywords.length > 0 ? (
                                   <div className="space-y-4">
                                        {filteredKeywords.slice(0, 10).map((keyword, index) => (
                                             <div
                                                  key={keyword.query || index}
                                                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border border-gray-100">
                                                  <div className="flex items-center space-x-3">
                                                       <Badge
                                                            variant="outline"
                                                            className="text-xs">
                                                            {index + 1}
                                                       </Badge>
                                                       <div>
                                                            <span className="font-medium text-gray-900">{keyword.query || 'Unknown Query'}</span>
                                                            <div className="text-sm text-muted-foreground">
                                                                 <ImpressionDisplay
                                                                      impressions={keyword.impressions}
                                                                      isThreshold={keyword.isThreshold}
                                                                 />{' '}
                                                                 impressions
                                                            </div>
                                                       </div>
                                                  </div>
                                                  <div className="flex items-center space-x-2">
                                                       <div className="text-right">
                                                            <div className="font-medium text-gray-900">
                                                                 <ImpressionDisplay
                                                                      impressions={keyword.impressions}
                                                                      isThreshold={keyword.isThreshold}
                                                                 />
                                                            </div>
                                                       </div>
                                                       {keyword.change !== undefined && (
                                                            <div className="flex items-center">
                                                                 {keyword.change > 0 ? (
                                                                      <TrendingUp className="h-3 w-3 text-green-500" />
                                                                 ) : keyword.change < 0 ? (
                                                                      <TrendingDown className="h-3 w-3 text-red-500" />
                                                                 ) : null}
                                                                 {keyword.change !== 0 && (
                                                                      <span
                                                                           className={`text-xs ml-1 ${
                                                                                keyword.change > 0 ? 'text-green-500' : 'text-red-500'
                                                                           }`}>
                                                                           {Math.abs(keyword.change).toFixed(1)}%
                                                                      </span>
                                                                 )}
                                                            </div>
                                                       )}
                                                  </div>
                                             </div>
                                        ))}

                                        {/* Info about keyword data */}
                                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                             <div className="text-sm text-yellow-800">
                                                  <p className="font-medium mb-1">About Keyword Data:</p>
                                                  <ul className="text-xs space-y-1 text-yellow-700">
                                                       <li>• Keywords show search terms that led users to your profile</li>
                                                       <li>• Data is aggregated monthly for privacy</li>
                                                       <li>
                                                            • Values with <span className="text-orange-600 font-medium">&lt;</span> and{' '}
                                                            <span className="text-orange-500 bg-orange-50 px-1 rounded text-xs">est</span> indicate
                                                            threshold values (actual is lower)
                                                       </li>
                                                       <li>• Only keywords with sufficient impressions are shown</li>
                                                       <li>• Updates monthly, may take 5 days to appear</li>
                                                  </ul>
                                             </div>
                                        </div>
                                   </div>
                              ) : (
                                   <div className="flex items-center justify-center h-64 text-gray-500">
                                        <div className="text-center">
                                             <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                             <p className="text-sm">No keyword data available</p>
                                             <p className="text-xs mt-1">
                                                  {searchTerm ? 'No keywords match your search' : 'Data appears when people search for your business'}
                                             </p>
                                        </div>
                                   </div>
                              )}
                         </CardContent>
                    </Card>

                    {/* Keyword Performance Trends */}
                    <Card className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
                         <CardHeader>
                              <CardTitle className="text-indigo-800">Keyword Performance Overview</CardTitle>
                              <CardDescription className="text-indigo-600">Top performing keywords by impressions</CardDescription>
                         </CardHeader>
                         <CardContent>
                              {trendData.length > 0 ? (
                                   <ResponsiveContainer
                                        width="100%"
                                        height={300}>
                                        <LineChart data={trendData}>
                                             <CartesianGrid strokeDasharray="3 3" />
                                             <XAxis dataKey="name" />
                                             <YAxis />
                                             <Tooltip content={<CustomTooltip />} />
                                             <Line
                                                  type="monotone"
                                                  dataKey="impressions"
                                                  stroke="#6366f1"
                                                  strokeWidth={3}
                                                  name="Impressions"
                                             />
                                        </LineChart>
                                   </ResponsiveContainer>
                              ) : (
                                   <div className="flex items-center justify-center h-64 text-gray-500">
                                        <div className="text-center">
                                             <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                             <p className="text-sm">No trend data available</p>
                                             <p className="text-xs mt-1">Chart appears when keyword data is available</p>
                                        </div>
                                   </div>
                              )}

                              {/* Summary Statistics */}
                              {keywords.length > 0 && (
                                   <div className="mt-6 grid grid-cols-2 gap-4 pt-4 border-t">
                                        <div className="text-center">
                                             <div className="text-2xl font-bold text-indigo-700">{keywords.length}</div>
                                             <div className="text-sm text-gray-600">Total Keywords</div>
                                        </div>
                                        <div className="text-center">
                                             <div className="text-2xl font-bold text-indigo-700">
                                                  {keywords.reduce((sum, k) => sum + (k.impressions || 0), 0).toLocaleString()}
                                             </div>
                                             <div className="text-sm text-gray-600">Total Impressions*</div>
                                             <div className="text-xs text-gray-500 mt-1">*May include threshold estimates</div>
                                        </div>
                                   </div>
                              )}
                         </CardContent>
                    </Card>
               </div>
          </div>
     )
}
