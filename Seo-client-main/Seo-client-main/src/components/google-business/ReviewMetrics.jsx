// components/google-business/ReviewMetrics.jsx - Updated with dateRange prop
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Star, MessageSquare, Calendar, ThumbsUp } from 'lucide-react'
import { useState, useEffect } from 'react'

const MetricCard = ({ title, value, icon: Icon, format = 'number' }) => {
     const formatValue = (val) => {
          if (format === 'rating') return val?.toFixed(1) || '0.0'
          if (format === 'percentage') return `${val}%`
          return val?.toLocaleString() || 0
     }

     return (
          <Card className="hover:shadow-lg transition-shadow">
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700">{title}</CardTitle>
                    <Icon className="h-5 w-5 text-blue-600" />
               </CardHeader>
               <CardContent>
                    <div className="text-2xl font-bold text-gray-900">{formatValue(value)}</div>
               </CardContent>
          </Card>
     )
}

const ReviewCard = ({ review }) => {
     const formatDate = (dateString) => {
          if (!dateString) return 'Unknown date'
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'short',
               day: 'numeric'
          })
     }

     const renderStars = (rating) => {
          return Array.from({ length: 5 }, (_, i) => (
               <Star
                    key={i}
                    className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
               />
          ))
     }

     return (
          <Card className="p-4">
               <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                         <div className="font-medium text-sm">{review.reviewer}</div>
                         <div className="flex items-center">{renderStars(review.rating)}</div>
                         {review.source && (
                              <Badge
                                   variant="outline"
                                   className="text-xs">
                                   {review.source}
                              </Badge>
                         )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center">
                         <Calendar className="h-3 w-3 mr-1" />
                         {formatDate(review.createTime)}
                    </div>
               </div>

               {review.comment && <p className="text-sm text-gray-700 mb-3 line-clamp-3">{review.comment}</p>}

               {review.likeCount > 0 && (
                    <div className="flex items-center text-xs text-gray-500 mb-2">
                         <ThumbsUp className="h-3 w-3 mr-1" />
                         {review.likeCount} helpful
                    </div>
               )}

               {review.reply && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                         <div className="flex items-center mb-1">
                              <MessageSquare className="h-3 w-3 mr-1 text-blue-600" />
                              <span className="text-xs font-medium text-blue-800">Business Response</span>
                              {review.replyTime && <span className="text-xs text-blue-600 ml-2">{formatDate(review.replyTime)}</span>}
                         </div>
                         <p className="text-sm text-blue-800">{review.reply}</p>
                    </div>
               )}
          </Card>
     )
}

export function ReviewMetrics({ projectId, api, dateRange }) {
     const [data, setData] = useState(null)
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)

     useEffect(() => {
          if (projectId) {
               fetchReviewData()
          }
     }, [projectId, dateRange]) // Now using dateRange prop

     const fetchReviewData = async () => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/google/business/reviews/${projectId}?dateRange=${dateRange}`)
               setData(response.data.data)
               setError(null)
          } catch (err) {
               setError(err.response?.data?.message || 'Failed to fetch review data')
          } finally {
               setLoading(false)
          }
     }

     if (loading) {
          return (
               <div className="space-y-4 animate-pulse">
                    <div className="grid gap-4 md:grid-cols-4">
                         {[1, 2, 3, 4].map((i) => (
                              <div
                                   key={i}
                                   className="h-32 bg-gray-200 rounded"></div>
                         ))}
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                         <div className="h-64 bg-gray-200 rounded"></div>
                         <div className="h-64 bg-gray-200 rounded"></div>
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <div className="text-center py-8">
                    <p className="text-red-600 mb-4">Error loading review data: {error}</p>
                    <Button
                         onClick={fetchReviewData}
                         variant="outline">
                         Try Again
                    </Button>
               </div>
          )
     }

     if (!data) {
          return (
               <div className="text-center py-8">
                    <p className="text-gray-600">No review data available</p>
               </div>
          )
     }

     // Handle case when no place_id is available
     if (data.totalReviews === 0 && data.averageRating === 0) {
          return (
               <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Review Data Available</h3>
                    <p className="text-gray-600 mb-4">
                         To display review data, please ensure a place is selected when connecting your Google My Business account.
                    </p>
                    <Button
                         onClick={fetchReviewData}
                         variant="outline">
                         Refresh Data
                    </Button>
               </div>
          )
     }

     const ratingDistribution = [
          { rating: 5, percentage: data.ratingDistribution?.five || 0, count: data.ratingDistribution?.fiveCount || 0 },
          { rating: 4, percentage: data.ratingDistribution?.four || 0, count: data.ratingDistribution?.fourCount || 0 },
          { rating: 3, percentage: data.ratingDistribution?.three || 0, count: data.ratingDistribution?.threeCount || 0 },
          { rating: 2, percentage: data.ratingDistribution?.two || 0, count: data.ratingDistribution?.twoCount || 0 },
          { rating: 1, percentage: data.ratingDistribution?.one || 0, count: data.ratingDistribution?.oneCount || 0 }
     ]

     return (
          <div className="space-y-6">
               {/* Metric Cards */}
               <div className="grid gap-4 md:grid-cols-4">
                    <MetricCard
                         title="Total Reviews"
                         value={data.totalReviews || 0}
                         icon={Star}
                    />
                    <MetricCard
                         title="Average Rating"
                         value={data.averageRating || 0}
                         icon={Star}
                         format="rating"
                    />
                    <MetricCard
                         title="Response Rate"
                         value={data.responseRate || 0}
                         icon={MessageSquare}
                         format="percentage"
                    />
                    <MetricCard
                         title="Date Range"
                         value={dateRange}
                         icon={Calendar}
                    />
               </div>

               {/* Charts */}
               <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                         <CardHeader>
                              <CardTitle>Rating Distribution</CardTitle>
                              <CardDescription>Breakdown of review ratings</CardDescription>
                         </CardHeader>
                         <CardContent>
                              <div className="space-y-3">
                                   {ratingDistribution.map((item) => (
                                        <div
                                             key={item.rating}
                                             className="flex items-center space-x-3">
                                             <span className="w-8 text-sm font-medium">{item.rating}★</span>
                                             <div className="flex-1 bg-muted rounded-full h-2">
                                                  <div
                                                       className="bg-primary h-2 rounded-full transition-all"
                                                       style={{ width: `${item.percentage}%` }}
                                                  />
                                             </div>
                                             <span className="text-sm text-muted-foreground w-12">{item.percentage}%</span>
                                             <span className="text-sm text-muted-foreground w-16">({item.count})</span>
                                        </div>
                                   ))}
                              </div>
                         </CardContent>
                    </Card>

                    <Card>
                         <CardHeader>
                              <CardTitle>Review Trends</CardTitle>
                              <CardDescription>Monthly review volume and ratings over time</CardDescription>
                         </CardHeader>
                         <CardContent>
                              {data.monthlyTrends && data.monthlyTrends.length > 0 ? (
                                   <ResponsiveContainer
                                        width="100%"
                                        height={250}>
                                        <BarChart data={data.monthlyTrends}>
                                             <CartesianGrid strokeDasharray="3 3" />
                                             <XAxis
                                                  dataKey="month"
                                                  fontSize={12}
                                                  tickFormatter={(value) => value.slice(5)} // Show MM only
                                             />
                                             <YAxis yAxisId="left" />
                                             <YAxis
                                                  yAxisId="right"
                                                  orientation="right"
                                                  domain={[0, 5]}
                                             />
                                             <Tooltip
                                                  formatter={(value, name) => [
                                                       name === 'reviews' ? value : value.toFixed(1),
                                                       name === 'reviews' ? 'Reviews' : 'Avg Rating'
                                                  ]}
                                                  labelFormatter={(label) => `Month: ${label}`}
                                             />
                                             <Bar
                                                  yAxisId="left"
                                                  dataKey="reviews"
                                                  fill="#3b82f6"
                                                  name="reviews"
                                                  radius={[4, 4, 0, 0]}
                                             />
                                             <Line
                                                  yAxisId="right"
                                                  type="monotone"
                                                  dataKey="averageRating"
                                                  stroke="#10b981"
                                                  strokeWidth={3}
                                                  name="averageRating"
                                             />
                                        </BarChart>
                                   </ResponsiveContainer>
                              ) : (
                                   <div className="flex items-center justify-center h-64 text-gray-500">
                                        <p>No trend data available</p>
                                   </div>
                              )}
                         </CardContent>
                    </Card>
               </div>

               {/* Recent Reviews */}
               {data.recentReviews && data.recentReviews.length > 0 && (
                    <Card>
                         <CardHeader>
                              <CardTitle>Recent Reviews</CardTitle>
                              <CardDescription>Latest customer feedback from various platforms</CardDescription>
                         </CardHeader>
                         <CardContent>
                              <div className="space-y-4 max-h-96 overflow-y-auto">
                                   {data.recentReviews.map((review, index) => (
                                        <ReviewCard
                                             key={review.reviewId || index}
                                             review={review}
                                        />
                                   ))}
                              </div>
                         </CardContent>
                    </Card>
               )}
          </div>
     )
}
