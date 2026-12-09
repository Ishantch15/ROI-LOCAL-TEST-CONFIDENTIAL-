'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'

const WebsiteUrlStep = ({ protocol, domainName, handleProtocolChange, handleDomainChange, validationMessage, syncFormData }) => {
     const { api } = useAuth()
     const protocolSelectRef = useRef(null)
     const domainInputRef = useRef(null)

     // State for domain metrics
     const [domainMetrics, setDomainMetrics] = useState(null)
     const [isLoadingMetrics, setIsLoadingMetrics] = useState(false)
     const [metricsError, setMetricsError] = useState(null)

     // Debounce timer ref
     const debounceTimer = useRef(null)

     // Function to fetch domain metrics
     const fetchDomainMetrics = useCallback(
          async (domain) => {
               if (!domain || domain.length < 3) {
                    setDomainMetrics(null)
                    return
               }

               try {
                    setIsLoadingMetrics(true)
                    setMetricsError(null)

                    const response = await api.post(
                         '/api/v1/domain-metrics',
                         {
                              domain: domain
                         },
                         {
                              skipAuthQueue: true
                         }
                    )

                    if (response.data.success && response.data.data) {
                         const metricsData = response.data.data
                         setDomainMetrics(metricsData)

                         // ✅ SAVE TO FORMDATA using syncFormData
                         if (syncFormData) {
                              const formattedMetrics = {
                                   trafficValue: metricsData.ahrefsTrafficValue || 0,
                                   organicKeywords: metricsData.ahrefsOrganicKeywords || 0,
                                   backlinks: metricsData.ahrefsBacklinks || 0,
                                   traffic: metricsData.ahrefsTraffic || 0,
                                   domainAuthority: metricsData.ahrefsDR || 0
                              }

                              syncFormData({ domainMetrics: formattedMetrics })
                         }
                    } else {
                         setDomainMetrics(null)
                         setMetricsError('Unable to fetch domain metrics')

                         // Clear domainMetrics if API fails
                         if (syncFormData) {
                              syncFormData({ domainMetrics: null })
                         }
                    }
               } catch (error) {
                    setDomainMetrics(null)
                    setMetricsError(error.response?.data?.message || 'Failed to fetch domain metrics')

                    // Clear domainMetrics on error
                    if (syncFormData) {
                         syncFormData({ domainMetrics: null })
                    }
               } finally {
                    setIsLoadingMetrics(false)
               }
          },
          [api, syncFormData]
     )

     // Debounced API call
     const debouncedFetchMetrics = useCallback(
          (domain) => {
               // Clear existing timer
               if (debounceTimer.current) {
                    clearTimeout(debounceTimer.current)
               }

               // Set new timer
               debounceTimer.current = setTimeout(() => {
                    fetchDomainMetrics(domain)
               }, 1000) // 1 second delay
          },
          [fetchDomainMetrics]
     )

     // Effect to trigger API call when domain changes
     useEffect(() => {
          if (domainName && domainName.length >= 3) {
               debouncedFetchMetrics(domainName)
          } else {
               setDomainMetrics(null)
               setMetricsError(null)

               // Clear domainMetrics when domain is cleared
               if (syncFormData) {
                    syncFormData({ domainMetrics: null })
               }
          }

          // Cleanup timer on unmount
          return () => {
               if (debounceTimer.current) {
                    clearTimeout(debounceTimer.current)
               }
          }
     }, [domainName, debouncedFetchMetrics, syncFormData])

     const handleDomainChangeWithProtocolStripping = (e) => {
          let value = e.target.value
          // Strip any protocol prefix (http:// or https://) from pasted URLs
          value = value.replace(/^(https?:\/\/)/i, '')
          // Strip any trailing slashes and paths (everything after the domain)
          value = value.split('/')[0]
          // Pass the cleaned value to the original handler
          handleDomainChange({
               ...e,
               target: {
                    ...e.target,
                    value
               }
          })
     }

     const formatNumber = (num) => {
          if (!num) return '0'
          const number = parseFloat(num)

          if (number >= 1000000000) {
               return Math.round(number / 1000000000) + 'B'
          } else if (number >= 1000000) {
               return Math.round(number / 1000000) + 'M'
          } else if (number >= 1000) {
               return Math.round(number / 1000) + 'K'
          }

          return Math.round(number).toLocaleString()
     }

     // Format currency
     const formatCurrency = (amount) => {
          if (!amount) return '$0'
          const number = parseFloat(amount)

          if (number >= 1000000000) {
               return `$${(number / 1000000000).toFixed(0)}B`
          } else if (number >= 1000000) {
               return `$${(number / 1000000).toFixed(0)}M`
          } else if (number >= 1000) {
               return `$${(number / 1000).toFixed(0)}K`
          }

          return `$${number.toFixed(2)}`
     }

     return (
          <div className="relative p-4 md:p-8 max-w-5xl mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] shadow-none md:shadow-2xl border-2 border-gray-300 md:border-gray-300">
               {/* Decorative elements - hidden on mobile */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

               <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">Website URL</h2>
               <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">Enter your website URL so we can analyze it</p>

               <div className="flex mb-3 md:mb-5">
                    <select
                         ref={protocolSelectRef}
                         value={protocol}
                         onChange={handleProtocolChange}
                         className="w-24 md:w-32 bg-white border-2 border-gray-300 rounded-l-lg md:rounded-l-2xl px-2 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 font-normal focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm">
                         <option
                              value="http://"
                              className="font-normal">
                              HTTP
                         </option>
                         <option
                              value="https://"
                              className="font-normal">
                              HTTPS
                         </option>
                    </select>
                    <input
                         type="text"
                         ref={domainInputRef}
                         value={domainName}
                         onChange={handleDomainChangeWithProtocolStripping}
                         placeholder="Enter domain (e.g., example.com)"
                         className="w-full bg-white border-2 border-gray-300 border-l-0 rounded-r-lg md:rounded-r-2xl px-3 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm placeholder-gray-400"
                    />
               </div>

               {validationMessage && (
                    <div className="flex items-center mt-2 md:mt-3 text-red-500 font-medium text-sm md:text-base">
                         <div className="mr-2 flex-shrink-0">⚠️</div>
                         <p>{validationMessage}</p>
                    </div>
               )}

               {/* Domain Metrics Section */}
               {domainName && domainName.length >= 3 && (
                    <div className="mt-6 p-4 bg-white rounded-lg border-2 border-gray-200">
                         <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                              📊 Domain Metrics
                              {isLoadingMetrics && (
                                   <div className="ml-2 w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                              )}
                         </h3>

                         {isLoadingMetrics && (
                              <div className="flex items-center justify-center py-8">
                                   <div className="text-gray-600">Analyzing domain...</div>
                              </div>
                         )}

                         {metricsError && (
                              <div className="flex items-center py-4 text-red-500">
                                   <div className="mr-2">⚠️</div>
                                   <span>{metricsError}</span>
                              </div>
                         )}

                         {domainMetrics && !isLoadingMetrics && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
                                   <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 md:p-4 rounded-lg border border-blue-200">
                                        <div className="text-lg md:text-xl font-bold text-blue-700 truncate">
                                             {formatCurrency(domainMetrics.ahrefsTrafficValue)}
                                        </div>
                                        <div className="text-xs md:text-sm text-blue-600 font-medium">Traffic Value</div>
                                   </div>

                                   <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 md:p-4 rounded-lg border border-green-200">
                                        <div className="text-lg md:text-xl font-bold text-green-700 truncate">
                                             {formatNumber(domainMetrics.ahrefsOrganicKeywords)}
                                        </div>
                                        <div className="text-xs md:text-sm text-green-600 font-medium">Organic Keywords</div>
                                   </div>

                                   <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 md:p-4 rounded-lg border border-purple-200">
                                        <div className="text-lg md:text-xl font-bold text-purple-700 truncate">
                                             {formatNumber(domainMetrics.ahrefsBacklinks)}
                                        </div>
                                        <div className="text-xs md:text-sm text-purple-600 font-medium">Backlinks</div>
                                   </div>

                                   <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 md:p-4 rounded-lg border border-orange-200">
                                        <div className="text-lg md:text-xl font-bold text-orange-700 truncate">
                                             {formatNumber(domainMetrics.ahrefsTraffic)}
                                        </div>
                                        <div className="text-xs md:text-sm text-orange-600 font-medium">Monthly Traffic</div>
                                   </div>

                                   <div className="bg-gradient-to-br from-red-50 to-red-100 p-3 md:p-4 rounded-lg border border-red-200">
                                        <div className="text-lg md:text-xl font-bold text-red-700 truncate">{domainMetrics.ahrefsDR || 'N/A'}</div>
                                        <div className="text-xs md:text-sm text-red-600 font-medium">Domain Authority</div>
                                   </div>
                              </div>
                         )}
                    </div>
               )}
          </div>
     )
}

export default WebsiteUrlStep
