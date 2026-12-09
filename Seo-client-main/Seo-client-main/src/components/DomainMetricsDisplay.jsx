import { ArrowRight } from 'lucide-react'

const DomainMetricsDisplay = ({ domainMetrics }) => {
     // Helper function to format numbers
     const formatNumber = (num) => {
          if (num === null || num === undefined) return 'N/A'
          const number = parseFloat(num)

          if (isNaN(number)) return 'N/A'

          if (number >= 1000000000) {
               return Math.round(number / 1000000000) + 'B'
          } else if (number >= 1000000) {
               return Math.round(number / 1000000) + 'M'
          } else if (number >= 1000) {
               return Math.round(number / 1000) + 'K'
          }

          return Math.round(number).toLocaleString()
     }

     // Helper function to format currency
     const formatCurrency = (amount) => {
          if (amount === null || amount === undefined) return '$0'
          const number = parseFloat(amount)

          if (isNaN(number)) return '$0'

          if (number >= 1000000000) {
               return `$${(number / 1000000000).toFixed(0)}B`
          } else if (number >= 1000000) {
               return `$${(number / 1000000).toFixed(0)}M`
          } else if (number >= 1000) {
               return `$${(number / 1000).toFixed(0)}K`
          }

          return `$${number.toFixed(2)}`
     }

     // Internal validation: Check if domainMetrics exists
     if (!domainMetrics) {
          return null
     }

     const gradientStyle = {
          background:
               'linear-gradient(to top left, transparent, white, rgba(255, 228, 196, 0.3)), ' +
               'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937' // text-gray-800
     }
     // Internal validation: Check if at least one inner value exists
     const hasValidData =
          (domainMetrics.trafficValue !== null && domainMetrics.trafficValue !== undefined) ||
          (domainMetrics.organicKeywords !== null && domainMetrics.organicKeywords !== undefined) ||
          (domainMetrics.backlinks !== null && domainMetrics.backlinks !== undefined) ||
          (domainMetrics.traffic !== null && domainMetrics.traffic !== undefined) ||
          (domainMetrics.domainAuthority !== null && domainMetrics.domainAuthority !== undefined)

     // Don't render if no valid data
     if (!hasValidData) {
          return null
     }

     return (
          <div
               style={gradientStyle}
               id="domain"
               className="w-full mx-auto px-4 sm:px-6 lg:px-2 py-8">
               {/* Header with logo */}
               <div className="w-full px-4 sm:px-8 py-4 sm:py-10 flex justify-between items-center relative z-10">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">Current Website Performance</h2>
                    </div>
               </div>
               <div className="bg-white max-w-7xl mx-auto rounded-lg p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
                         {/* Traffic Value */}
                         <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 md:p-6 rounded-lg border border-blue-200 transform transition-transform duration-300 hover:scale-105">
                              <div className="text-2xl md:text-3xl font-bold text-blue-700 truncate">
                                   {formatCurrency(domainMetrics.trafficValue)}
                              </div>
                              <div className="text-sm md:text-base text-blue-600 font-medium mt-2">Traffic Value</div>
                         </div>

                         {/* Organic Keywords */}
                         <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 md:p-6 rounded-lg border border-green-200 transform transition-transform duration-300 hover:scale-105">
                              <div className="text-2xl md:text-3xl font-bold text-green-700 truncate">
                                   {formatNumber(domainMetrics.organicKeywords)}
                              </div>
                              <div className="text-sm md:text-base text-green-600 font-medium mt-2">Organic Keywords</div>
                         </div>

                         {/* Backlinks */}
                         <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 md:p-6 rounded-lg border border-purple-200 transform transition-transform duration-300 hover:scale-105">
                              <div className="text-2xl md:text-3xl font-bold text-purple-700 truncate">{formatNumber(domainMetrics.backlinks)}</div>
                              <div className="text-sm md:text-base text-purple-600 font-medium mt-2">Backlinks</div>
                         </div>

                         {/* Monthly Traffic */}
                         <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 md:p-6 rounded-lg border border-orange-200 transform transition-transform duration-300 hover:scale-105">
                              <div className="text-2xl md:text-3xl font-bold text-orange-700 truncate">{formatNumber(domainMetrics.traffic)}</div>
                              <div className="text-sm md:text-base text-orange-600 font-medium mt-2">Monthly Traffic</div>
                         </div>

                         {/* Domain Authority */}
                         <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 md:p-6 rounded-lg border border-red-200 transform transition-transform duration-300 hover:scale-105">
                              <div className="text-2xl md:text-3xl font-bold text-red-700 truncate">
                                   {domainMetrics.domainAuthority !== null && domainMetrics.domainAuthority !== undefined
                                        ? domainMetrics.domainAuthority
                                        : 'N/A'}
                              </div>
                              <div className="text-sm md:text-base text-red-600 font-medium mt-2">Domain Authority</div>
                         </div>
                    </div>
               </div>
          </div>
     )
}

export default DomainMetricsDisplay
