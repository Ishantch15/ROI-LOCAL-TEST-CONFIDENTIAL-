import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { MapPin } from 'lucide-react'
import { useState, useEffect } from 'react'

// Cache for country data to avoid repeated API calls
const countryCache = new Map()

export default function CountriesTab({ countries }) {
     const [enrichedCountries, setEnrichedCountries] = useState([])
     const [isLoading, setIsLoading] = useState(false)

     // Function to fetch country data from REST Countries API
     const fetchCountryData = async (countryCode) => {
          if (countryCache.has(countryCode)) {
               return countryCache.get(countryCode)
          }

          try {
               const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}?fields=name,flags`)
               if (response.ok) {
                    const data = await response.json()
                    const countryInfo = {
                         name: data.name?.common || countryCode,
                         flag: data.flags?.png || data.flags?.svg || null
                    }
                    countryCache.set(countryCode, countryInfo)
                    return countryInfo
               }
          } catch (error) {
               throw new Error(`Failed to fetch country data for ${countryCode}: ${error.message}`)
          }

          // Fallback if API fails
          const fallbackInfo = { name: countryCode, flag: null }
          countryCache.set(countryCode, fallbackInfo)
          return fallbackInfo
     }

     // Enrich countries with flag and proper names
     useEffect(() => {
          if (!countries || countries.length === 0) {
               setEnrichedCountries([])
               return
          }

          const enrichCountries = async () => {
               setIsLoading(true)
               try {
                    const enrichedData = await Promise.all(
                         countries.slice(0, 20).map(async (country) => {
                              const countryCode = country.country?.toUpperCase()
                              let countryInfo = { name: country.country || 'Unknown', flag: null }

                              if (countryCode && countryCode !== 'UNKNOWN' && countryCode.length === 3) {
                                   countryInfo = await fetchCountryData(countryCode)
                              }

                              return {
                                   ...country,
                                   displayName: countryInfo.name,
                                   flag: countryInfo.flag
                              }
                         })
                    )
                    setEnrichedCountries(enrichedData)
               } catch (error) {
                    setEnrichedCountries(
                         countries.slice(0, 20).map((country) => ({
                              ...country,
                              displayName: country.country || 'Unknown',
                              flag: null
                         }))
                    )
                    throw new Error(`Failed to enrich country data: ${error.message}`)
               } finally {
                    setIsLoading(false)
               }
          }

          enrichCountries()
     }, [countries])

     return (
          <div className="mt-0">
               <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance by Country</h3>
                    <p className="text-gray-600">Geographic distribution of your search traffic</p>
               </div>

               {countries && countries.length > 0 ? (
                    <div className="overflow-x-auto rounded-lg border-2 border-yellow-100 bg-gradient-to-br from-white to-yellow-50 shadow-sm">
                         <Table>
                              <TableHeader>
                                   <TableRow className="bg-slate-50/80 hover:bg-slate-50 border-b border-slate-200">
                                        <TableHead className="font-bold text-slate-700 py-4 px-6 text-sm tracking-wide">Country</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">Clicks</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">
                                             Impressions
                                        </TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">CTR</TableHead>
                                        <TableHead className="text-right font-bold text-slate-700 py-4 px-4 text-sm tracking-wide">
                                             Position
                                        </TableHead>
                                   </TableRow>
                              </TableHeader>
                              <TableBody>
                                   {(isLoading ? countries.slice(0, 20) : enrichedCountries).map((country, index) => (
                                        <TableRow
                                             key={index}
                                             className="hover:bg-blue-50/50 transition-colors duration-200 border-b border-slate-100 group">
                                             <TableCell className="py-4 px-6">
                                                  <div className="flex items-center gap-3">
                                                       {isLoading ? (
                                                            // Shimmer effect for flag/icon
                                                            <div className="h-4 w-6 bg-gradient-to-r from-gray-200  to-gray-200 rounded-sm animate-pulse bg-[length:200%_100%]  via-white "></div>
                                                       ) : country.flag ? (
                                                            <img
                                                                 src={country.flag}
                                                                 alt={`${country.displayName} flag`}
                                                                 className="h-4 w-6 object-cover rounded-sm border border-gray-200"
                                                                 onError={(e) => {
                                                                      e.target.style.display = 'none'
                                                                      e.target.nextSibling.style.display = 'block'
                                                                 }}
                                                            />
                                                       ) : (
                                                            <MapPin className="h-4 w-4 text-green-500" />
                                                       )}

                                                       {/* Fallback MapPin icon (hidden by default, shown on image error) */}
                                                       {!isLoading && country.flag && (
                                                            <MapPin
                                                                 className="h-4 w-4 text-green-500"
                                                                 style={{ display: 'none' }}
                                                            />
                                                       )}

                                                       {isLoading ? (
                                                            // Shimmer effect for country name
                                                            <div className="h-4 w-24 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse"></div>
                                                       ) : (
                                                            <span className="font-semibold text-slate-800 text-sm">
                                                                 {country.displayName || country.country || 'Unknown'}
                                                            </span>
                                                       )}
                                                  </div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{country.clicks.toLocaleString()}</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{country.impressions.toLocaleString()}</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{(country.ctr * 100).toFixed(2)}%</div>
                                             </TableCell>
                                             <TableCell className="text-right py-4 px-4">
                                                  <div className="font-bold text-slate-800 text-sm">{country.position.toFixed(1)}</div>
                                             </TableCell>
                                        </TableRow>
                                   ))}
                              </TableBody>
                         </Table>
                    </div>
               ) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                         <MapPin className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                         <p>No country data available</p>
                    </div>
               )}
          </div>
     )
}
