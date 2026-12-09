'use client'

import { useRef, useState, useEffect } from 'react'
import { Plus, X, MapPin, Loader2 } from 'lucide-react'

const LocationsStep = ({ formData, addLocation, removeLocation, validationMessage }) => {
     const locationInputRef = useRef(null)
     const [locationSuggestions, setLocationSuggestions] = useState([])
     const [showSuggestions, setShowSuggestions] = useState(false)
     const [isLoading, setIsLoading] = useState(false)
     const [inputValue, setInputValue] = useState('')

     // Common Indian locations as fallback
     const commonLocations = [
          'Delhi, India',
          'Mumbai, India',
          'Bangalore, India',
          'Chennai, India',
          'Hyderabad, India',
          'Pune, India',
          'Kolkata, India',
          'Ahmedabad, India',
          'Jaipur, India',
          'Lucknow, India',
          'Kanpur, India',
          'Nagpur, India',
          'Indore, India',
          'Thane, India',
          'Bhopal, India',
          'Visakhapatnam, India',
          'Patna, India',
          'Vadodara, India',
          'Ghaziabad, India',
          'Ludhiana, India',
          'Agra, India',
          'Nashik, India',
          'Faridabad, India',
          'Meerut, India',
          'Rajkot, India',
          'Kalyan-Dombivali, India',
          'Vasai-Virar, India',
          'Varanasi, India',
          'New York, USA',
          'London, UK',
          'Paris, France',
          'Berlin, Germany',
          'Tokyo, Japan',
          'Sydney, Australia',
          'Toronto, Canada',
          'Dubai, UAE'
     ]

     // Debounce function for API calls
     const debounce = (func, delay) => {
          let timeoutId
          return (...args) => {
               clearTimeout(timeoutId)
               timeoutId = setTimeout(() => func(...args), delay)
          }
     }

     // FIXED: Proper MapBox token access for Vite
     const getMapBoxToken = () => {
          try {
               // In Vite, environment variables are accessed via import.meta.env
               const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

               // Debug console log (remove in production)

               return token || null
          } catch {
               return null
          }
     }

     // IMPROVED: Enhanced location search with better error handling
     const searchLocations = async (query) => {
          if (query.length < 2) {
               setLocationSuggestions([])
               setShowSuggestions(false)
               setIsLoading(false)
               return
          }

          setIsLoading(true)
          const token = getMapBoxToken()

          try {
               if (token) {
                    // MapBox Geocoding API call
                    const response = await fetch(
                         `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${token}&limit=8&types=place,locality,neighborhood,address&autocomplete=true`
                    )

                    if (response.ok) {
                         const data = await response.json()

                         // Format MapBox results
                         const formattedResults =
                              data.features?.map((feature) => ({
                                   text: feature.text,
                                   place_name: feature.place_name,
                                   properties: {
                                        full_address: feature.place_name,
                                        category: feature.properties?.category || 'location'
                                   },
                                   center: feature.center // [longitude, latitude]
                              })) || []

                         setLocationSuggestions(formattedResults)
                         setShowSuggestions(true)
                         setIsLoading(false)
                         return
                    } else {
                         throw new Error(`MapBox API error: ${response.status}`)
                    }
               } else {
                    throw new Error('No MapBox token available')
               }
          } catch {
               // Fallback to static suggestions with slight delay to simulate API call
               setTimeout(() => {
                    const filtered = commonLocations
                         .filter((location) => location.toLowerCase().includes(query.toLowerCase()))
                         .slice(0, 8)
                         .map((location) => ({
                              text: location.split(',')[0],
                              place_name: location,
                              properties: {
                                   full_address: location,
                                   category: 'fallback'
                              }
                         }))

                    setLocationSuggestions(filtered)
                    setShowSuggestions(true)
                    setIsLoading(false)
               }, 200)
          }
     }

     // Debounced search function
     const debouncedSearch = debounce(searchLocations, 300)

     const handleInputChange = (e) => {
          const value = e.target.value
          setInputValue(value)
          debouncedSearch(value)
     }

     const selectSuggestion = (suggestion, event) => {
          if (event) {
               event.preventDefault()
               event.stopPropagation()
          }

          const locationName = suggestion.place_name || suggestion.properties?.full_address || suggestion.text
          addLocation(locationName)
          setInputValue('')
          if (locationInputRef.current) {
               locationInputRef.current.value = ''
          }
          setShowSuggestions(false)
          setLocationSuggestions([])

          // Focus back to input after a small delay
          setTimeout(() => {
               if (locationInputRef.current) {
                    locationInputRef.current.focus()
               }
          }, 100)
     }

     const handleCommaInput = (e) => {
          if (e.key === ',' || e.key === 'Enter' || e.key === 'Tab') {
               e.preventDefault()
               const currentValue = e.target.value?.trim()

               if (currentValue) {
                    addLocation(currentValue)
                    setInputValue('')
                    e.target.value = ''
                    setShowSuggestions(false)
                    setLocationSuggestions([])
               }
          }

          // Handle Escape to close suggestions
          if (e.key === 'Escape') {
               setShowSuggestions(false)
               setLocationSuggestions([])
          }
     }

     const handleAddClick = () => {
          const input = locationInputRef.current
          if (input?.value) {
               addLocation(input.value)
               setInputValue('')
               input.value = ''
               input.focus()
               setShowSuggestions(false)
               setLocationSuggestions([])
          }
     }

     // Close suggestions when clicking outside
     useEffect(() => {
          const handleClickOutside = (event) => {
               // Check if click is outside the input container
               const inputContainer = locationInputRef.current?.parentElement
               if (inputContainer && !inputContainer.contains(event.target)) {
                    setShowSuggestions(false)
               }
          }

          // Use mousedown instead of click for better performance
          document.addEventListener('mousedown', handleClickOutside)
          return () => {
               document.removeEventListener('mousedown', handleClickOutside)
          }
     }, [])

     // Check token availability on component mount
     useEffect(() => {
          const token = getMapBoxToken()
          if (!token) {
               // console.warn("⚠️ MapBox token not found. Make sure VITE_MAPBOX_ACCESS_TOKEN is set in your .env file")
          }
     }, [])

     return (
          <div className="relative p-4 md:p-8 max-w-5xl mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl">
               {/* Decorative elements - hidden on mobile */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

               <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">Target Locations</h2>
               <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">Add locations where you want to target your customers</p>

               <div className="flex gap-2 mb-3 md:mb-4">
                    <div className="relative flex-1 min-w-0">
                         <input
                              type="text"
                              ref={locationInputRef}
                              placeholder="Add Location"
                              onChange={handleInputChange}
                              onKeyDown={handleCommaInput}
                              className="w-full bg-white border-2 border-gray-300 rounded-lg md:rounded-2xl px-3 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm placeholder-gray-400 pr-8"
                         />

                         {/* Loading indicator */}
                         {isLoading && (
                              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                   <Loader2 className="animate-spin h-4 w-4 text-orange-500" />
                              </div>
                         )}

                         {/* Location suggestions dropdown */}
                         {showSuggestions && locationSuggestions.length > 0 && (
                              <div className="absolute z-50 w-full bg-white border-2 border-orange-200 rounded-lg md:rounded-2xl mt-1 max-h-48 overflow-y-auto shadow-xl">
                                   {locationSuggestions.map((suggestion, index) => (
                                        <div
                                             key={index}
                                             onMouseDown={(e) => selectSuggestion(suggestion, e)}
                                             onClick={(e) => selectSuggestion(suggestion, e)}
                                             className="p-3 hover:bg-orange-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors select-none"
                                             style={{ userSelect: 'none' }}>
                                             <div className="flex items-center gap-2 pointer-events-none min-w-0">
                                                  <MapPin
                                                       size={14}
                                                       className="text-orange-500 flex-shrink-0"
                                                  />
                                                  <div className="min-w-0 flex-1">
                                                       <div className="font-medium text-sm text-gray-800 truncate">
                                                            {suggestion.text || suggestion.place_name}
                                                       </div>
                                                       <div className="text-xs text-gray-500 truncate">
                                                            {suggestion.place_name || suggestion.properties?.full_address}
                                                            {suggestion.properties?.category === 'fallback' && (
                                                                 <span className="ml-1 text-blue-500">(Offline)</span>
                                                            )}
                                                       </div>
                                                  </div>
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         )}

                         {/* No results message */}
                         {showSuggestions && locationSuggestions.length === 0 && !isLoading && inputValue.length >= 2 && (
                              <div className="absolute z-50 w-full bg-white border-2 border-orange-200 rounded-lg md:rounded-2xl mt-1 shadow-xl">
                                   <div className="p-3 text-center text-gray-500 text-sm">No locations found for &quot;{inputValue}&quot;</div>
                              </div>
                         )}
                    </div>

                    <button
                         onClick={handleAddClick}
                         className="flex-shrink-0 p-2 md:p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg md:rounded-xl hover:shadow-lg text-white transition-all duration-200 hover:from-orange-600 hover:to-orange-700">
                         <Plus
                              size={20}
                              className="md:hidden"
                         />
                         <Plus
                              size={24}
                              className="hidden md:block"
                         />
                    </button>
               </div>

               {/* Selected Locations Display - FIXED for Mobile Responsiveness */}
               <div className="flex flex-wrap gap-2 overflow-hidden">
                    {formData.targetLocations.map((location, index) => (
                         <div
                              key={index}
                              className="flex items-center bg-gradient-to-r from-orange-500 to-orange-600 text-white px-2 md:px-3 py-1 md:py-1.5 text-xs md:text-sm rounded-full shadow-sm min-w-0 max-w-full">
                              <span
                                   className="truncate block"
                                   style={{
                                        maxWidth: 'calc(100vw - 120px)', // Ensure it doesn't exceed screen width
                                        minWidth: '0'
                                   }}
                                   title={location} // Show full text on hover
                              >
                                   {location}
                              </span>
                              <button
                                   onClick={() => removeLocation(index)}
                                   className="ml-1 md:ml-2 bg-white bg-opacity-20 rounded-full h-4 w-4 md:h-5 md:w-5 flex items-center justify-center text-white hover:bg-opacity-30 transition-all duration-150 flex-shrink-0">
                                   <X
                                        size={10}
                                        className="md:hidden"
                                   />
                                   <X
                                        size={12}
                                        className="hidden md:block"
                                   />
                              </button>
                         </div>
                    ))}
               </div>

               {/* Validation Message */}
               {validationMessage && (
                    <div className="flex items-center mt-3 md:mt-4 text-red-500 font-medium text-sm md:text-base">
                         <div className="mr-2 flex-shrink-0">⚠️</div>
                         <p className="min-w-0 flex-1">{validationMessage}</p>
                    </div>
               )}
          </div>
     )
}

export default LocationsStep
