import { useState, useEffect } from 'react'
import { usePrice } from '@/context/PriceContext'
import { Card, CardContent } from '@/components/ui/card'

const SEOProgressEstimator = () => {
     const { currentServiceData, activities, currentService } = usePrice()
     const [progress, setProgress] = useState(0)
     const [projectedMetrics, setProjectedMetrics] = useState({
          backlinks: 0,
          referringDomains: 0
     })
     const [activeTab, setActiveTab] = useState('backlinks')
     const [isOpen, setIsOpen] = useState(false)

     // Mock client and competitor data
     const clientMetrics = {
          totalBacklinks: 1000,
          referringDomains: 150
     }

     const competitorMetrics = {
          totalBacklinks: 2500,
          referringDomains: 300
     }

     const calculateMetricsImpact = () => {
          if (!currentServiceData?.activityCategory) return { newBacklinks: 0, newDomains: 0 }

          let totalNewBacklinks = 0
          let totalNewDomains = 0

          currentServiceData.activityCategory.forEach((category) => {
               category.subCategory?.forEach((subCategory) => {
                    subCategory.services?.forEach((service) => {
                         const quantity = (activities[currentService] || {})[service._id]?.quantity || 0
                         const backlinkPerItem = service.backlinkPerItem || 0
                         const newBacklinks = quantity * backlinkPerItem
                         totalNewBacklinks += newBacklinks
                         totalNewDomains += Math.ceil(newBacklinks / 3)
                    })
               })
          })

          return { newBacklinks: totalNewBacklinks, newDomains: totalNewDomains }
     }

     useEffect(() => {
          const { newBacklinks, newDomains } = calculateMetricsImpact(activities)

          const projected = {
               backlinks: clientMetrics.totalBacklinks + newBacklinks,
               referringDomains: clientMetrics.referringDomains + newDomains
          }

          setProjectedMetrics(projected)

          const backlinkProgress = (projected.backlinks / competitorMetrics.totalBacklinks) * 100
          const domainProgress = (projected.referringDomains / competitorMetrics.referringDomains) * 100
          const overallProgress = Math.min((backlinkProgress + domainProgress) / 2, 100)

          setProgress(Math.round(overallProgress))
     }, [activities, currentService, currentServiceData])

     // Calculate circle dimensions
     const size = 65
     const strokeWidth = 4
     const radius = (size - strokeWidth) / 2
     const circumference = radius * 2 * Math.PI

     const handleClick = () => {
          setIsOpen(!isOpen)
     }

     const metrics =
          activeTab === 'backlinks'
               ? {
                      title: 'Your Backlinks',
                      value: projectedMetrics.backlinks,
                      competitor: competitorMetrics.totalBacklinks,
                      increase: projectedMetrics.backlinks - clientMetrics.totalBacklinks
                 }
               : {
                      title: 'Your Domains',
                      value: projectedMetrics.referringDomains,
                      competitor: competitorMetrics.referringDomains,
                      increase: projectedMetrics.referringDomains - clientMetrics.referringDomains
                 }

     return (
          <div className="fixed bottom-4 left-4 z-50">
               <div className="relative">
                    {/* Progress Circle */}
                    <button
                         onClick={handleClick}
                         className="relative bg-white rounded-full shadow-sm hover:shadow-md transition-shadow duration-200 flex items-center justify-center w-[65px] h-[65px]">
                         <div className="relative w-[65px] h-[65px] flex items-center justify-center">
                              <svg className="rotate-[-90deg] w-full h-full bg-transparent">
                                   {/* Background circle */}
                                   <circle
                                        cx={size / 2}
                                        cy={size / 2}
                                        r={radius}
                                        className="stroke-gray-100"
                                        strokeWidth={strokeWidth}
                                        fill="white"
                                   />
                                   {/* Progress circle */}
                                   <circle
                                        cx={size / 2}
                                        cy={size / 2}
                                        r={radius}
                                        className="stroke-orange-500 transition-all duration-300"
                                        strokeWidth={strokeWidth}
                                        strokeDasharray={`${(circumference * progress) / 100} ${circumference}`}
                                        fill="transparent"
                                   />
                              </svg>
                              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center bg-[#334155] rounded-full w-[60px] h-[60px] flex-col">
                                   <span className="text-base font-bold text-orange-500">{progress}%</span>
                                   <span className="text-[8px] text-orange-500 mt-[-2px]">Progress</span>
                              </div>
                         </div>
                    </button>

                    {/* Metrics Popup */}
                    {isOpen && (
                         <Card className="absolute bottom-0 left-20 sm:w-[300px] w-[250px] bg-[#334155] shadow-lg border border-gray-200">
                              <CardContent className="p-4">
                                   {/* Header */}
                                   <div className="mb-4">
                                        <h3 className="text-lg font-semibold mb-1 text-white">SEO Progress Estimator</h3>
                                        <p className="text-sm text-white">
                                             Estimated progress based on selected activities. These projections are tentative and not a guaranteed
                                             commitment.
                                        </p>
                                   </div>

                                   {/* Tabs */}
                                   <div className="flex space-x-1 mb-4">
                                        <button
                                             onClick={() => setActiveTab('backlinks')}
                                             className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
                                                  activeTab === 'backlinks'
                                                       ? 'bg-primary-color text-white'
                                                       : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                             }`}>
                                             Backlinks
                                        </button>
                                        <button
                                             onClick={() => setActiveTab('domains')}
                                             className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
                                                  activeTab === 'domains'
                                                       ? 'bg-primary-color text-white'
                                                       : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                             }`}>
                                             Referring Domains
                                        </button>
                                   </div>

                                   {/* Metrics */}
                                   <div className="flex justify-between items-start mb-4">
                                        <div>
                                             <p className="text-sm text-white">{metrics.title}</p>
                                             <p className="text-lg font-semibold text-slate-300">
                                                  {metrics.value.toLocaleString()}
                                                  <span className="text-xs text-green-400 ml-1">(+{metrics.increase.toLocaleString()})</span>
                                             </p>
                                        </div>
                                        <div className="text-right">
                                             <p className="text-sm text-white">Competitor</p>
                                             <p className="text-lg font-semibold text-slate-300">{metrics.competitor.toLocaleString()}</p>
                                        </div>
                                   </div>

                                   {/* Info Box */}
                                   <div className="bg-blue-50 p-3 rounded-md">
                                        <p className="text-sm text-gray-600 mb-1">Projected Growth (Tentative):</p>
                                        <p className="text-sm text-gray-600">
                                             • Estimated {(projectedMetrics.backlinks - clientMetrics.totalBacklinks).toLocaleString()} new backlinks
                                             <br />• Approximately{' '}
                                             {(projectedMetrics.referringDomains - clientMetrics.referringDomains).toLocaleString()} new referring
                                             domains
                                        </p>
                                        <p className="text-xs text-gray-500 mt-2 italic">
                                             Note: These are estimated figures and actual results may vary based on various factors.
                                        </p>
                                   </div>
                              </CardContent>
                         </Card>
                    )}
               </div>
          </div>
     )
}

export default SEOProgressEstimator
