import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Globe, Calendar, Gauge, Link, Users, BookOpen, Shield, ArrowUp, ArrowDown, Minus, Info } from 'lucide-react'

const WebsiteComparison = () => {
     const websites = [
          {
               url: 'searchengineland.com',
               backlinks: {
                    total: 7067355,
                    domainAuthority: 89,
                    uniqueDomains: 105086,
                    spamScore: 0
               },
               domainAge: {
                    created: '2006-07-26',
                    updated: '2024-08-02',
                    expiration: '2025-07-26'
               },
               pageSpeed: {
                    desktop: 71,
                    mobile: 52
               },
               technical: {
                    canonical: 'Not found',
                    robotsTxt: 'Not found'
               },
               traffic: {
                    organic: 271162410,
                    paid: 4397796,
                    paidCost: 8303507
               },
               readability: {
                    score: 53,
                    gradeLevel: '10th to 12th grade',
                    label: 'Fairly difficult to read'
               }
          },
          {
               url: 'competitor1.com',
               backlinks: {
                    total: 5067355,
                    domainAuthority: 85,
                    uniqueDomains: 95086,
                    spamScore: 2
               },
               domainAge: {
                    created: '2008-03-15',
                    updated: '2024-07-30',
                    expiration: '2025-03-15'
               },
               pageSpeed: {
                    desktop: 68,
                    mobile: 48
               },
               technical: {
                    canonical: 'Found',
                    robotsTxt: 'Found'
               },
               traffic: {
                    organic: 171162410,
                    paid: 3397796,
                    paidCost: 6303507
               },
               readability: {
                    score: 58,
                    gradeLevel: '9th to 10th grade',
                    label: 'Standard'
               }
          },
          {
               url: 'competitor2.com',
               backlinks: {
                    total: 5067355,
                    domainAuthority: 85,
                    uniqueDomains: 95086,
                    spamScore: 2
               },
               domainAge: {
                    created: '2008-03-15',
                    updated: '2024-07-30',
                    expiration: '2025-03-15'
               },
               pageSpeed: {
                    desktop: 68,
                    mobile: 48
               },
               technical: {
                    canonical: 'Found',
                    robotsTxt: 'Found'
               },
               traffic: {
                    organic: 171162410,
                    paid: 3397796,
                    paidCost: 6303507
               },
               readability: {
                    score: 58,
                    gradeLevel: '9th to 10th grade',
                    label: 'Standard'
               }
          }
     ]

     const formatNumber = (num) => {
          return new Intl.NumberFormat('en-US', {
               notation: 'compact',
               maximumFractionDigits: 1
          }).format(num)
     }

     const formatCurrency = (num) => {
          return new Intl.NumberFormat('en-US', {
               style: 'currency',
               currency: 'USD',
               notation: 'compact',
               maximumFractionDigits: 1
          }).format(num)
     }

     const getGridClass = (count) => {
          return count === 2 ? 'grid-cols-2' : 'grid-cols-3'
     }

     const getMetricValue = (website, path) => {
          return path.split('.').reduce((obj, key) => obj?.[key], website)
     }

     const MetricItem = ({ label, value, isClient, competitors, metric, higherIsBetter = true, tooltip }) => {
          const getComparison = () => {
               if (!isClient) return null

               // Handle status text values (Found/Not Found)
               if (typeof value === 'string' && (value.toLowerCase() === 'found' || value.toLowerCase() === 'not found')) {
                    const isFound = value.toLowerCase() === 'found'
                    return isFound ? 'better' : 'worse'
               }

               const clientValue = parseFloat(value.toString().replace(/[^0-9.]/g, ''))
               const competitorValues = competitors.map((c) => {
                    const val = getMetricValue(c, metric)
                    return parseFloat(val.toString().replace(/[^0-9.]/g, ''))
               })

               // Compare with each competitor individually
               const isBetter = competitorValues.every((competitorValue) => {
                    if (higherIsBetter) {
                         return clientValue >= competitorValue
                    }
                    return clientValue <= competitorValue
               })

               const isWorse = competitorValues.every((competitorValue) => {
                    if (higherIsBetter) {
                         return clientValue < competitorValue
                    }
                    return clientValue > competitorValue
               })

               if (isBetter) return 'better'
               if (isWorse) return 'worse'
               return 'mixed'
          }

          const getStatusColor = (val) => {
               if (typeof val !== 'string') return ''
               const status = val.toLowerCase()
               if (status === 'found') return 'bg-green-100 text-green-800'
               if (status === 'not found') return 'bg-red-100 text-red-800'
               return ''
          }

          const comparison = getComparison()

          const getComparisonElement = () => {
               if (!comparison || !isClient) return null

               const commonClasses = 'ml-2 h-4 w-4'

               switch (comparison) {
                    case 'better':
                         return <ArrowUp className={`${commonClasses} text-green-500`} />
                    case 'worse':
                         return <ArrowDown className={`${commonClasses} text-red-500`} />
                    case 'mixed':
                         return <Minus className={`${commonClasses} text-yellow-500`} />
                    default:
                         return null
               }
          }

          return (
               <div className="group mb-6 p-4 hover:bg-gray-50 rounded-lg transition-all">
                    <div className="flex justify-between items-start">
                         <div className="flex items-center gap-2">
                              <p className="text-sm text-gray-600 font-medium flex items-center">
                                   {label}
                                   {tooltip && (
                                        <span className="ml-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                             <Info className="h-4 w-4" />
                                        </span>
                                   )}
                              </p>
                         </div>
                         {comparison && (
                              <span
                                   className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        comparison === 'better'
                                             ? 'bg-green-100 text-green-800'
                                             : comparison === 'worse'
                                               ? 'bg-red-100 text-red-800'
                                               : 'bg-yellow-100 text-yellow-800'
                                   }`}>
                                   {comparison.charAt(0).toUpperCase() + comparison.slice(1)}
                              </span>
                         )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                         <p className={`text-2xl font-semibold ${getStatusColor(value)}`}>
                              {typeof value === 'number' && metric.includes('Score') ? `${value}/100` : value}
                         </p>
                         <div className="flex items-center">{getComparisonElement()}</div>
                    </div>

                    {typeof value === 'number' && metric.includes('Score') && (
                         <div className="mt-2">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                   <div
                                        className={`${comparison === 'better' ? 'bg-green-500' : comparison === 'worse' ? 'bg-red-500' : 'bg-yellow-500'} h-2 rounded-full`}
                                        style={{ width: `${value}%` }}
                                   />
                              </div>
                         </div>
                    )}
               </div>
          )
     }

     return (
          <div className="p-6 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen w-full">
               <h1 className="text-3xl font-bold mb-8 text-[#D2451A] drop-shadow-md">
                    Website Analytics Comparison
                    <span className="ml-3 text-lg text-gray-600 font-normal">Client vs Competitors</span>
               </h1>

               <div className={`grid ${getGridClass(websites.length)} gap-8`}>
                    {websites.map((website) => (
                         <div
                              key={website.name}
                              className={`space-y-6 transition-transform hover:scale-[1.01] `}>
                              <div className="text-xl font-semibold flex items-center gap-2 justify-center p-4 bg-white rounded-lg shadow-lg border-b-4 border-[#D2451A]">
                                   <Globe className="h-6 w-6 text-[#D2451A]" />
                                   <span className="text-gray-800">{website.url}</span>
                                   {website.name === 'Client Website' && (
                                        <span className="ml-2 bg-[#D2451A] text-white px-3 py-1 rounded-full text-sm">Your Site</span>
                                   )}
                              </div>

                              {/* Backlink Analysis Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <Link className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Backlink Analysis</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Total Backlinks"
                                             value={formatNumber(website.backlinks.total)}
                                             tooltip="Total number of backlinks pointing to the website"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="backlinks.total"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Domain Authority"
                                             value={website.backlinks.domainAuthority}
                                             tooltip="Domain Authority score (0-100)"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="backlinks.domainAuthority"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Unique Domains"
                                             value={formatNumber(website.backlinks.uniqueDomains)}
                                             tooltip="Number of unique domains linking to the website"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="backlinks.uniqueDomains"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Spam Score"
                                             value={website.backlinks.spamScore}
                                             tooltip="Spam score (lower is better)"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="backlinks.spamScore"
                                             higherIsBetter={false}
                                        />
                                   </CardContent>
                              </Card>

                              {/* Domain Information Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <Calendar className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Domain Information</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Created Date"
                                             value={website.domainAge.created}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="domainAge.created"
                                        />
                                        <MetricItem
                                             label="Last Updated"
                                             value={website.domainAge.updated}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="domainAge.updated"
                                        />
                                   </CardContent>
                              </Card>

                              {/* Page Speed Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <Gauge className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Page Speed</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Desktop Score"
                                             value={website.pageSpeed.desktop}
                                             tooltip="Google PageSpeed Insights score for desktop"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="pageSpeed.desktop"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Mobile Score"
                                             value={website.pageSpeed.mobile}
                                             tooltip="Google PageSpeed Insights score for mobile"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="pageSpeed.mobile"
                                             higherIsBetter={true}
                                        />
                                   </CardContent>
                              </Card>

                              {/* Technical Analysis Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <Shield className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Technical Analysis</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Canonical"
                                             value={website.technical.canonical}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="technical.canonical"
                                        />
                                        <MetricItem
                                             label="Robots.txt"
                                             value={website.technical.robotsTxt}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="technical.robotsTxt"
                                        />
                                   </CardContent>
                              </Card>

                              {/* Traffic Analytics Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <Users className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Traffic Analytics</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Organic Traffic"
                                             value={formatNumber(website.traffic.organic)}
                                             tooltip="Estimated monthly organic traffic"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="traffic.organic"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Paid Traffic"
                                             value={formatNumber(website.traffic.paid)}
                                             tooltip="Estimated monthly paid traffic"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="traffic.paid"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Paid Traffic Cost"
                                             value={formatCurrency(website.traffic.paidCost)}
                                             tooltip="Estimated monthly cost of paid traffic"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="traffic.paidCost"
                                             higherIsBetter={false}
                                        />
                                   </CardContent>
                              </Card>

                              {/* Content Readability Card */}
                              <Card className="shadow-lg border-0 bg-gradient-to-b from-white to-gray-50">
                                   <CardHeader className="pb-3 border-b border-gray-200">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                             <BookOpen className="h-5 w-5 text-[#D2451A]" />
                                             <span className="text-gray-800">Content Readability</span>
                                        </CardTitle>
                                   </CardHeader>
                                   <CardContent className="p-4">
                                        <MetricItem
                                             label="Readability Score"
                                             value={website.readability.score}
                                             tooltip="Flesch Reading Ease Score (higher = easier to read)"
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="readability.score"
                                             higherIsBetter={true}
                                        />
                                        <MetricItem
                                             label="Grade Level"
                                             value={website.readability.gradeLevel}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="readability.gradeLevel"
                                        />
                                        <MetricItem
                                             label="Label"
                                             value={website.readability.label}
                                             isClient={website.name === 'Client Website'}
                                             competitors={websites.filter((w) => w.name !== 'Client Website')}
                                             metric="readability.label"
                                        />
                                   </CardContent>
                              </Card>
                         </div>
                    ))}
               </div>
          </div>
     )
}

export default WebsiteComparison
