import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const AuthCallback = () => {
     const [searchParams] = useSearchParams()
     const { api } = useAuth()
     const codeSent = useRef(false)
     const [status, setStatus] = useState('loading') // loading, success, error
     const [message, setMessage] = useState('Authorizing...')
     const [authType, setAuthType] = useState('') // analytics, console, or business

     useEffect(() => {
          const code = searchParams.get('code')
          const state = searchParams.get('state')

          const sendCodeToBackend = async (authCode, authState) => {
               if (codeSent.current) {
                    return
               }
               codeSent.current = true

               try {
                    // Parse state to get type
                    let stateData = {}
                    try {
                         stateData = JSON.parse(decodeURIComponent(authState))
                         setAuthType(stateData.type || 'analytics')
                    } catch {
                         setAuthType('analytics')
                    }

                    // Update message based on type
                    const getServiceName = (type) => {
                         switch (type) {
                              case 'console':
                                   return 'Search Console'
                              case 'business':
                                   return 'My Business'
                              default:
                                   return 'Analytics'
                         }
                    }

                    setMessage(`Authorizing Google ${getServiceName(stateData.type)}...`)

                    const response = await api.get(`/api/v1/auth/google/callback?code=${authCode}&state=${encodeURIComponent(authState)}`)

                    // Extract the response message or use a default one
                    const successMessage = response.data?.message || `Google ${getServiceName(stateData.type)} connected successfully`

                    setStatus('success')
                    setMessage(successMessage)

                    // Send message to opener window with type
                    if (window.opener) {
                         window.opener.postMessage(
                              {
                                   type: 'oauth_success',
                                   authType: stateData.type,
                                   email: response.data?.data?.email
                              },
                              window.location.origin
                         )
                    }

                    // Close popup after 1.5 seconds
                    setTimeout(() => {
                         window.close()
                    }, 1500)
               } catch (error) {
                    const getServiceName = (type) => {
                         switch (type) {
                              case 'console':
                                   return 'Search Console'
                              case 'business':
                                   return 'My Business'
                              default:
                                   return 'Analytics'
                         }
                    }

                    // Extract error message from the response
                    const errorMessage = error.response?.data?.message || `Failed to connect Google ${getServiceName(authType)}`

                    setStatus('error')
                    setMessage(errorMessage)
                    toast.error(errorMessage)

                    // Send error message to opener
                    if (window.opener) {
                         window.opener.postMessage(
                              {
                                   type: 'oauth_error',
                                   authType: authType,
                                   error: errorMessage
                              },
                              window.location.origin
                         )
                    }

                    // Close popup after 3 seconds
                    setTimeout(() => {
                         window.close()
                    }, 3000)
               }
          }

          if (code && state) {
               sendCodeToBackend(code, state)
          } else {
               setStatus('error')
               setMessage('Authorization code or state is missing')

               // Close popup after 3 seconds
               setTimeout(() => {
                    window.close()
               }, 3000)
          }
     }, [searchParams, api, authType])

     const getTitle = () => {
          switch (authType) {
               case 'console':
                    return 'Google Search Console Authorization'
               case 'business':
                    return 'Google My Business Authorization'
               default:
                    return 'Google Analytics Authorization'
          }
     }

     return (
          <div className="flex items-center justify-center min-h-screen bg-gray-100">
               <Card className="w-[400px] max-w-[90vw]">
                    <CardHeader>
                         <CardTitle className="text-center">{getTitle()}</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {status === 'loading' && (
                              <div className="flex flex-col items-center justify-center py-4">
                                   <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
                                   <p className="text-center text-gray-600">{message}</p>
                              </div>
                         )}

                         {status === 'success' && (
                              <Alert className="bg-green-50 border-green-200">
                                   <CheckCircle2 className="h-4 w-4 text-green-600" />
                                   <AlertTitle className="text-green-800">Success</AlertTitle>
                                   <AlertDescription className="text-green-700">{message}</AlertDescription>
                              </Alert>
                         )}

                         {status === 'error' && (
                              <Alert variant="destructive">
                                   <AlertCircle className="h-4 w-4" />
                                   <AlertTitle>Error</AlertTitle>
                                   <AlertDescription>{message}</AlertDescription>
                              </Alert>
                         )}
                    </CardContent>
               </Card>
          </div>
     )
}

export default AuthCallback
