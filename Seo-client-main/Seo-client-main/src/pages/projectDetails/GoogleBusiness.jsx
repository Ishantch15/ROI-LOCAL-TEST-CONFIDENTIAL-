// Updated GoogleBusiness.jsx - Replace your existing component with this

import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

import { Trash2, Store, AlertTriangle, Link2Off, CheckCircle2, MapPin, Phone, Globe, Search, ExternalLink, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import GoogleButton from 'react-google-button'
import toast from 'react-hot-toast'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

// Import the dashboard component
import GBPDashboard from '../../components/google-business/GBPDashboard'

export default function GoogleBusiness() {
     const { projectId } = useParams()
     const { api } = useAuth()
     const [businessProperty, setBusinessProperty] = useState(null)
     const [isConnected, setIsConnected] = useState(false)
     const [accounts, setAccounts] = useState([])
     const [selectedAccountId, setSelectedAccountId] = useState('')
     const [selectedLocationId, setSelectedLocationId] = useState('')
     const [selectedBusinessName, setSelectedBusinessName] = useState('')
     const [showModal, setShowModal] = useState(false)
     const [isConnecting, setIsConnecting] = useState(false)
     const [isLoading, setIsLoading] = useState(true)

     // New states for place search functionality
     const [places, setPlaces] = useState([])
     const [selectedPlaceId, setSelectedPlaceId] = useState('')
     const [isLoadingPlaces, setIsLoadingPlaces] = useState(false)
     const [showPlaceSelection, setShowPlaceSelection] = useState(false)

     // Token expiration handling states
     const [tokenExpired, setTokenExpired] = useState(false)
     const [showReconnectModal, setShowReconnectModal] = useState(false)
     const [expiredConnectionEmail, setExpiredConnectionEmail] = useState('')
     const [hasShownExpiredToast, setHasShownExpiredToast] = useState(false)
     const processingTokenExpiration = useRef(false)

     useEffect(() => {
          if (projectId) {
               checkConnectionStatus()
          }

          const messageListener = (event) => {
               if (event.origin === window.location.origin && event.data?.type === 'oauth_success' && event.data?.authType === 'business') {
                    setTokenExpired(false)
                    setShowReconnectModal(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    fetchBusinessProfiles()
               }
          }

          window.addEventListener('message', messageListener)
          return () => window.removeEventListener('message', messageListener)
     }, [projectId])

     // Helper function to check if error is token expiration
     const isTokenExpiredError = (error) => {
          const errorMessage = error.response?.data?.message?.toLowerCase() || ''
          return (
               error.response?.status === 401 &&
               (errorMessage.includes('connection_expired') ||
                    errorMessage.includes('connection has expired') ||
                    errorMessage.includes('reconnect') ||
                    errorMessage.includes('refresh token') ||
                    errorMessage.includes('token has expired') ||
                    errorMessage.includes('please reconnect your google account'))
          )
     }

     // Helper function to handle token expiration
     const handleTokenExpiration = () => {
          if (tokenExpired || processingTokenExpiration.current) {
               return
          }

          processingTokenExpiration.current = true
          setTokenExpired(true)
          setIsConnected(false)

          if (businessProperty?.email) {
               setExpiredConnectionEmail(businessProperty.email)
          }

          setShowReconnectModal(true)

          if (!hasShownExpiredToast) {
               setHasShownExpiredToast(true)
               toast.error('Your Google My Business connection has expired. Please reconnect your account.')
          }

          setTimeout(() => {
               processingTokenExpiration.current = false
          }, 1000)
     }

     // Check if project already has Business connected
     const checkConnectionStatus = async () => {
          try {
               setIsLoading(true)
               const response = await api.get(`/api/v1/projects/${projectId}`)

               if (response.data?.data?.googleBusinessProperty) {
                    setBusinessProperty(response.data.data.googleBusinessProperty)
                    setIsConnected(true)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
               } else {
                    setIsConnected(false)
                    setBusinessProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    if (error.response?.data?.data?.googleBusinessProperty) {
                         setBusinessProperty(error.response.data.data.googleBusinessProperty)
                    }
                    handleTokenExpiration()
               } else {
                    setIsConnected(false)
                    setBusinessProperty(null)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
               }
          } finally {
               setIsLoading(false)
          }
     }

     // Start OAuth flow for Business
     const handleAddBusiness = async () => {
          try {
               const response = await api.get(`/api/v1/auth/google/business?projectId=${projectId}`)

               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Could not connect to Google My Business')
               }
          }
     }

     // Handle reconnection flow
     const handleReconnect = async () => {
          try {
               setIsConnecting(true)
               const response = await api.get(`/api/v1/auth/google/business?projectId=${projectId}`)

               if (response.status === 200) {
                    const authUrl = response.data.data.authUrl
                    setShowReconnectModal(false)
                    window.open(authUrl, '_popup', 'width=600,height=600')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Could not start reconnection process')
          } finally {
               setIsConnecting(false)
          }
     }

     // Fetch Business profiles after OAuth success
     const fetchBusinessProfiles = async () => {
          try {
               const response = await api.get(`/api/v1/google/business/profiles?projectId=${projectId}`)

               if (response.status === 200) {
                    setAccounts(response.data.data.accounts || [])
                    setShowModal(true)

                    // Pre-select previous business if exists
                    if (response.data.data.accounts?.length > 0) {
                         const previousAccount = response.data.data.accounts.find((account) => account.accountId === businessProperty?.accountId)

                         if (previousAccount) {
                              setSelectedAccountId(previousAccount.accountId)
                              const previousLocation = previousAccount.locations.find((loc) => loc.locationId === businessProperty?.locationId)
                              if (previousLocation) {
                                   setSelectedLocationId(previousLocation.locationId)
                                   setSelectedBusinessName(previousLocation.businessName)
                                   // Automatically fetch places for previous business
                                   fetchPlaces(previousLocation.businessName)
                              }
                         } else {
                              // Select first account and location
                              setSelectedAccountId(response.data.data.accounts[0].accountId)
                              if (response.data.data.accounts[0].locations.length > 0) {
                                   setSelectedLocationId(response.data.data.accounts[0].locations[0].locationId)
                                   setSelectedBusinessName(response.data.data.accounts[0].locations[0].businessName)
                                   // Automatically fetch places for first business
                                   fetchPlaces(response.data.data.accounts[0].locations[0].businessName)
                              }
                         }
                    }
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to fetch business profiles')
               }
          }
     }

     // New function to fetch places based on business name
     const fetchPlaces = async (businessName) => {
          if (!businessName || businessName.trim() === '') {
               setPlaces([])
               setShowPlaceSelection(false)
               return
          }

          try {
               setIsLoadingPlaces(true)
               const response = await api.get(`/api/v1/google/business/places?query=${encodeURIComponent(businessName)}`)

               if (response.status === 200) {
                    const placesData = response.data.data.businesses || []
                    setPlaces(placesData)
                    setShowPlaceSelection(placesData.length > 0)

                    // Auto-select first place if available
                    if (placesData.length > 0) {
                         setSelectedPlaceId(placesData[0].place_id)
                    }
               }
               // eslint-disable-next-line no-unused-vars
          } catch (error) {
               toast.error('Failed to fetch business places. You can still continue without place selection.')
               setPlaces([])
               setShowPlaceSelection(false)
          } finally {
               setIsLoadingPlaces(false)
          }
     }

     // Save selected business profile to project
     const handleConnect = async () => {
          if (!selectedAccountId || !selectedLocationId) {
               toast.error('Please select an account and business location')
               return
          }

          setIsConnecting(true)
          try {
               const requestBody = {
                    projectId,
                    accountId: selectedAccountId,
                    locationId: selectedLocationId,
                    businessName: selectedBusinessName
               }

               // Include place_id if a place is selected
               if (selectedPlaceId) {
                    requestBody.place_id = selectedPlaceId
               }

               const response = await api.post('/api/v1/google/business/save', requestBody)

               if (response.status === 200) {
                    setBusinessProperty(response.data.data.profile)
                    setIsConnected(true)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    setShowModal(false)
                    setShowReconnectModal(false)

                    // Reset place selection states
                    setPlaces([])
                    setSelectedPlaceId('')
                    setShowPlaceSelection(false)

                    toast.success('Google My Business connected successfully!')
               }
          } catch (error) {
               if (isTokenExpiredError(error)) {
                    handleTokenExpiration()
               } else {
                    toast.error(error.response?.data?.message || 'Failed to save business profile')
               }
          } finally {
               setIsConnecting(false)
          }
     }

     // Remove Business connection
     const handleRemoveConnection = async () => {
          try {
               const response = await api.delete(`/api/v1/auth/google/business/${projectId}`)

               if (response.status === 200) {
                    setBusinessProperty(null)
                    setIsConnected(false)
                    setTokenExpired(false)
                    setHasShownExpiredToast(false)
                    processingTokenExpiration.current = false
                    setAccounts([])
                    setSelectedAccountId('')
                    setSelectedLocationId('')
                    setSelectedBusinessName('')
                    setExpiredConnectionEmail('')

                    // Reset place selection states
                    setPlaces([])
                    setSelectedPlaceId('')
                    setShowPlaceSelection(false)

                    toast.success('Google My Business connection removed successfully')
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to remove Google My Business connection')
          }
     }

     // Handle account selection change
     const handleAccountChange = (accountId) => {
          setSelectedAccountId(accountId)
          setSelectedLocationId('')
          setSelectedBusinessName('')
          setPlaces([])
          setSelectedPlaceId('')
          setShowPlaceSelection(false)

          const selectedAccount = accounts.find((account) => account.accountId === accountId)
          if (selectedAccount && selectedAccount.locations.length > 0) {
               setSelectedLocationId(selectedAccount.locations[0].locationId)
               setSelectedBusinessName(selectedAccount.locations[0].businessName)
               // Fetch places for the first location
               fetchPlaces(selectedAccount.locations[0].businessName)
          }
     }

     // Handle location selection change
     const handleLocationChange = (locationId) => {
          setSelectedLocationId(locationId)
          setPlaces([])
          setSelectedPlaceId('')
          setShowPlaceSelection(false)

          const selectedAccount = accounts.find((account) => account.accountId === selectedAccountId)
          if (selectedAccount) {
               const selectedLocation = selectedAccount.locations.find((loc) => loc.locationId === locationId)
               if (selectedLocation) {
                    setSelectedBusinessName(selectedLocation.businessName)
                    // Fetch places for the selected location
                    fetchPlaces(selectedLocation.businessName)
               }
          }
     }

     // Get selected location details
     const getSelectedLocationDetails = () => {
          const selectedAccount = accounts.find((account) => account.accountId === selectedAccountId)
          if (selectedAccount) {
               return selectedAccount.locations.find((loc) => loc.locationId === selectedLocationId)
          }
          return null
     }

     // Get selected place details
     const getSelectedPlace = () => {
          return places.find((place) => place.place_id === selectedPlaceId)
     }

     // Reconnection Modal Component
     const ReconnectModal = () => (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
                    <div className="p-6">
                         <div className="flex items-center justify-between mb-6">
                              <h2 className="text-xl font-semibold text-gray-900">Reconnect My Business</h2>
                              <button
                                   className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                   onClick={() => setShowReconnectModal(false)}>
                                   ✕
                              </button>
                         </div>

                         <div className="mb-6">
                              <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg mb-4">
                                   <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0" />
                                   <div className="text-sm text-orange-800">
                                        <p className="font-medium">Connection Expired</p>
                                        <p>Your Google My Business connection has expired and needs to be renewed.</p>
                                   </div>
                              </div>

                              {expiredConnectionEmail && (
                                   <div className="text-sm text-gray-600 mb-4">
                                        <span className="font-medium">Previous account:</span> {expiredConnectionEmail}
                                   </div>
                              )}

                              <p className="text-sm text-gray-600">
                                   Click below to reconnect your Google My Business account. You can use the same account or connect a different one.
                              </p>
                         </div>

                         <div className="flex gap-3 pt-2">
                              <Button
                                   variant="outline"
                                   onClick={() => setShowReconnectModal(false)}
                                   disabled={isConnecting}
                                   className="flex-1">
                                   Later
                              </Button>
                              <Button
                                   onClick={handleReconnect}
                                   disabled={isConnecting}
                                   className="flex-1">
                                   {isConnecting ? 'Connecting...' : 'Reconnect'}
                              </Button>
                         </div>
                    </div>
               </div>
          </div>
     )

     // Modal Component
     const ConnectModal = () => {
          const selectedLocation = getSelectedLocationDetails()
          const selectedPlace = getSelectedPlace()

          return (
               <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
                         <div className="p-6">
                              <div className="flex items-center justify-between mb-6">
                                   <h2 className="text-xl font-semibold text-gray-900">Connect Google My Business</h2>
                                   <button
                                        className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                        onClick={() => setShowModal(false)}>
                                        ✕
                                   </button>
                              </div>

                              <div className="space-y-6 mb-6">
                                   {/* Account Selection */}
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-3">Select Account:</label>
                                        <select
                                             className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                             value={selectedAccountId}
                                             onChange={(e) => handleAccountChange(e.target.value)}>
                                             <option value="">Select an account</option>
                                             {accounts.map((account) => (
                                                  <option
                                                       key={account.accountId}
                                                       value={account.accountId}>
                                                       {account.accountName} ({account.locations.length} locations)
                                                  </option>
                                             ))}
                                        </select>
                                   </div>

                                   {/* Location Selection */}
                                   {selectedAccountId && (
                                        <div>
                                             <label className="block text-sm font-medium text-gray-700 mb-3">Select Business Location:</label>
                                             <select
                                                  className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                  value={selectedLocationId}
                                                  onChange={(e) => handleLocationChange(e.target.value)}>
                                                  <option value="">Select a location</option>
                                                  {accounts
                                                       .find((acc) => acc.accountId === selectedAccountId)
                                                       ?.locations.map((location) => (
                                                            <option
                                                                 key={location.locationId}
                                                                 value={location.locationId}>
                                                                 {location.businessName}
                                                            </option>
                                                       ))}
                                             </select>
                                        </div>
                                   )}

                                   {/* Place Selection */}
                                   {selectedLocationId && showPlaceSelection && (
                                        <div>
                                             <div className="flex items-center gap-2 mb-3">
                                                  <Search className="h-4 w-4 text-gray-500" />
                                                  <label className="text-sm font-medium text-gray-700">Select Business Place:</label>
                                                  {isLoadingPlaces && <div className="text-xs text-blue-600">Searching places...</div>}
                                             </div>

                                             {places.length > 0 ? (
                                                  <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-2">
                                                       {places.map((place) => (
                                                            <div
                                                                 key={place.place_id}
                                                                 className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                                      selectedPlaceId === place.place_id
                                                                           ? 'border-blue-500 bg-blue-50'
                                                                           : 'border-gray-200 hover:border-gray-300'
                                                                 }`}
                                                                 onClick={() => setSelectedPlaceId(place.place_id)}>
                                                                 <div className="flex items-start justify-between">
                                                                      <div className="flex-1">
                                                                           <div className="flex items-center gap-2 mb-1">
                                                                                <Store className="h-4 w-4 text-gray-500" />
                                                                                <span className="font-medium text-gray-900">{place.name}</span>
                                                                                {place.rating && (
                                                                                     <div className="flex items-center gap-1">
                                                                                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                                                                          <span className="text-xs text-gray-600">
                                                                                               {place.rating}
                                                                                          </span>
                                                                                     </div>
                                                                                )}
                                                                           </div>
                                                                           <div className="flex items-start gap-1 text-sm text-gray-600 mb-1">
                                                                                <MapPin className="h-3 w-3 text-gray-400 mt-0.5 flex-shrink-0" />
                                                                                <span className="text-xs">{place.full_address}</span>
                                                                           </div>
                                                                           {place.phone_number && (
                                                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                                                     <Phone className="h-3 w-3" />
                                                                                     <span>{place.phone_number}</span>
                                                                                </div>
                                                                           )}
                                                                      </div>
                                                                      <div className="flex flex-col items-end gap-1 ml-2">
                                                                           {place.website && (
                                                                                <a
                                                                                     href={place.website}
                                                                                     target="_blank"
                                                                                     rel="noopener noreferrer"
                                                                                     className="text-blue-600 hover:text-blue-800"
                                                                                     onClick={(e) => e.stopPropagation()}>
                                                                                     <ExternalLink className="h-3 w-3" />
                                                                                </a>
                                                                           )}
                                                                           {place.business_status && (
                                                                                <span
                                                                                     className={`text-xs px-2 py-1 rounded-full ${
                                                                                          place.business_status === 'OPEN'
                                                                                               ? 'bg-green-100 text-green-800'
                                                                                               : 'bg-gray-100 text-gray-600'
                                                                                     }`}>
                                                                                     {place.business_status}
                                                                                </span>
                                                                           )}
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                       ))}
                                                  </div>
                                             ) : (
                                                  !isLoadingPlaces && (
                                                       <div className="text-sm text-gray-500 p-3 border border-gray-200 rounded-lg">
                                                            No places found for &quot;{selectedBusinessName}&quot;. You can still continue without
                                                            selecting a place.
                                                       </div>
                                                  )
                                             )}
                                        </div>
                                   )}

                                   {/* Location Preview */}
                                   {selectedLocation && (
                                        <div className="p-4 bg-gray-50 rounded-lg border">
                                             <h4 className="font-medium text-gray-900 mb-2">GMB Location Preview:</h4>
                                             <div className="space-y-2 text-sm">
                                                  <div className="flex items-center gap-2">
                                                       <Store className="h-4 w-4 text-gray-500" />
                                                       <span className="font-medium">{selectedLocation.businessName}</span>
                                                  </div>
                                                  {selectedLocation.address && (
                                                       <div className="flex items-start gap-2">
                                                            <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                                                            <span className="text-gray-600">{selectedLocation.address}</span>
                                                       </div>
                                                  )}
                                                  {selectedLocation.phoneNumber && (
                                                       <div className="flex items-center gap-2">
                                                            <Phone className="h-4 w-4 text-gray-500" />
                                                            <span className="text-gray-600">{selectedLocation.phoneNumber}</span>
                                                       </div>
                                                  )}
                                                  {selectedLocation.websiteUri && (
                                                       <div className="flex items-center gap-2">
                                                            <Globe className="h-4 w-4 text-gray-500" />
                                                            <span className="text-blue-600 hover:underline">
                                                                 <a
                                                                      href={selectedLocation.websiteUri}
                                                                      target="_blank"
                                                                      rel="noopener noreferrer">
                                                                      Website
                                                                 </a>
                                                            </span>
                                                       </div>
                                                  )}
                                             </div>
                                        </div>
                                   )}

                                   {/* Selected Place Preview */}
                                   {selectedPlace && (
                                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                             <h4 className="font-medium text-blue-900 mb-2">Selected Place:</h4>
                                             <div className="space-y-2 text-sm">
                                                  <div className="flex items-center gap-2">
                                                       <Store className="h-4 w-4 text-blue-600" />
                                                       <span className="font-medium text-blue-900">{selectedPlace.name}</span>
                                                       {selectedPlace.rating && (
                                                            <div className="flex items-center gap-1">
                                                                 <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                                                 <span className="text-blue-700">{selectedPlace.rating}</span>
                                                            </div>
                                                       )}
                                                  </div>
                                                  <div className="flex items-start gap-2">
                                                       <MapPin className="h-4 w-4 text-blue-600 mt-0.5" />
                                                       <span className="text-blue-800">{selectedPlace.full_address}</span>
                                                  </div>
                                                  {selectedPlace.phone_number && (
                                                       <div className="flex items-center gap-2">
                                                            <Phone className="h-4 w-4 text-blue-600" />
                                                            <span className="text-blue-800">{selectedPlace.phone_number}</span>
                                                       </div>
                                                  )}
                                             </div>
                                        </div>
                                   )}
                              </div>

                              <div className="flex gap-3 pt-2">
                                   <Button
                                        variant="outline"
                                        onClick={() => setShowModal(false)}
                                        disabled={isConnecting}
                                        className="flex-1">
                                        Cancel
                                   </Button>
                                   <Button
                                        onClick={handleConnect}
                                        disabled={!selectedAccountId || !selectedLocationId || isConnecting}
                                        className="flex-1">
                                        {isConnecting ? 'Connecting...' : 'Connect'}
                                   </Button>
                              </div>
                         </div>
                    </div>
               </div>
          )
     }

     if (isLoading) {
          return (
               <div className="min-h-screen bg-gray-50">
                    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                         <Skeleton className="h-8 w-48 mb-8" />
                         <Skeleton className="h-32 mb-6" />
                    </div>
               </div>
          )
     }

     return (
          <div className="min-h-screen bg-gray-50">
               <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-10">
                         <h1 className="text-3xl font-bold text-gray-900 mb-3">Google My Business</h1>
                         <p className="text-lg text-gray-600">
                              Connect your Google My Business profile to manage your business information and insights
                         </p>
                    </div>

                    {/* Token Expiration Warning */}
                    {tokenExpired && (
                         <Alert className="mb-6 bg-orange-50 border-orange-200">
                              <Link2Off className="h-4 w-4 text-orange-600" />
                              <AlertTitle className="text-orange-800">Connection Expired</AlertTitle>
                              <AlertDescription className="text-orange-700">
                                   Your Google My Business connection has expired. Please reconnect your account to continue accessing your business
                                   profile.
                                   <Button
                                        variant="link"
                                        className="p-0 h-auto ml-2 text-orange-600 hover:text-orange-800"
                                        onClick={() => setShowReconnectModal(true)}>
                                        Reconnect now
                                   </Button>
                              </AlertDescription>
                         </Alert>
                    )}

                    {/* Connection Card */}
                    <div className="bg-gradient-to-r from-amber-50 to-amber-50 rounded-xl shadow-sm border border-gray-200 mb-8">
                         <div className="px-6 py-5 border-b border-gray-100">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                   <div>
                                        <h2 className="text-xl font-semibold text-gray-900 mb-1">Connection Status</h2>
                                        <p className="text-gray-600">
                                             {isConnected && !tokenExpired
                                                  ? 'Your Google My Business is connected'
                                                  : 'Connect your Google My Business account'}
                                        </p>
                                   </div>
                                   {isConnected && !tokenExpired && businessProperty && (
                                        <div className="flex flex-wrap gap-3">
                                             <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                       <Button
                                                            variant="destructive"
                                                            size="sm">
                                                            <Trash2
                                                                 size={16}
                                                                 className="mr-2"
                                                            />
                                                            Disconnect
                                                       </Button>
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                       <AlertDialogHeader>
                                                            <AlertDialogTitle>Disconnect My Business?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                 This will remove the Google My Business connection from this project. You can
                                                                 reconnect anytime.
                                                            </AlertDialogDescription>
                                                       </AlertDialogHeader>
                                                       <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={handleRemoveConnection}>Disconnect</AlertDialogAction>
                                                       </AlertDialogFooter>
                                                  </AlertDialogContent>
                                             </AlertDialog>
                                        </div>
                                   )}
                                   {tokenExpired && (
                                        <div className="flex flex-wrap gap-3">
                                             <Button
                                                  variant="default"
                                                  size="sm"
                                                  onClick={() => setShowReconnectModal(true)}
                                                  className="bg-orange-600 hover:bg-orange-700">
                                                  <Link2Off className="h-4 w-4 mr-2" />
                                                  Reconnect
                                             </Button>
                                        </div>
                                   )}
                              </div>
                         </div>
                         <div className="px-6 py-5">
                              {!isConnected || tokenExpired ? (
                                   <div className="text-center py-8">
                                        <p className="text-gray-600 mb-6 text-base">
                                             {tokenExpired
                                                  ? 'Google My Business connection expired.'
                                                  : 'No Google My Business connected to this project.'}
                                        </p>
                                        <GoogleButton
                                             label={tokenExpired ? 'Reconnect My Business' : 'Connect My Business'}
                                             onClick={tokenExpired ? handleReconnect : handleAddBusiness}
                                        />
                                   </div>
                              ) : (
                                   <div className="flex flex-wrap items-center gap-4">
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                             <CheckCircle2 className="h-4 w-4" />
                                             Connected
                                        </div>
                                        <div className="text-sm text-gray-600 flex flex-wrap items-center gap-2">
                                             <span className="font-medium">{businessProperty?.businessName}</span>
                                             <span>•</span>
                                             <span>{businessProperty?.email}</span>
                                        </div>
                                   </div>
                              )}
                         </div>
                    </div>

                    {/* Dashboard - Show when connected and not expired */}
                    {isConnected && !tokenExpired && businessProperty && (
                         <GBPDashboard
                              businessProperty={businessProperty}
                              projectId={projectId}
                              api={api}
                         />
                    )}

                    {/* Modals */}
                    {showModal && <ConnectModal />}
                    {showReconnectModal && <ReconnectModal />}
               </div>
          </div>
     )
}
