import { useState, useEffect } from 'react'
import { useSearchParams, Link, useLocation } from 'react-router-dom'
import { XCircle, RefreshCcw, ArrowRight, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
     AlertDialog,
     AlertDialogContent,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogAction
} from '@/components/ui/alert-dialog'

const PaymentFailure = () => {
     const [searchParams] = useSearchParams()
     const location = useLocation()
     const { api } = useAuth()
     const [isRedirecting, setIsRedirecting] = useState(false)
     const [sessionDetails, setSessionDetails] = useState(null)
     const [isLoading, setIsLoading] = useState(true)
     const [error, setError] = useState(null)
     const [isCopied, setIsCopied] = useState(false)
     const [showDialog, setShowDialog] = useState(true)

     useEffect(() => {
          const fetchSessionDetails = async () => {
               const sessionId = searchParams.get('session_id')

               if (!sessionId) {
                    setError('Invalid session ID')
                    setIsLoading(false)
                    return
               }

               try {
                    const response = await api.get(`/api/v1/checkout-session?session_id=${sessionId}`)
                    setSessionDetails(response.data.data)
               } catch {
                    setError('Failed to fetch payment details')
               } finally {
                    setIsLoading(false)
               }
          }

          fetchSessionDetails()
     }, [api, searchParams])

     const handleTryAgain = async () => {
          setIsRedirecting(true)
          const sessionId = searchParams.get('session_id')

          try {
               if (!sessionId) {
                    throw new Error('Session ID is missing')
               }

               if (!sessionDetails?.projectId) {
                    throw new Error('Project ID not found in session')
               }

               const checkoutResponse = await api.post(`/api/v1/create-checkout-session/${sessionDetails.projectId}`)
               const { url } = checkoutResponse.data.data

               if (url) {
                    window.location.href = url
               } else {
                    throw new Error('Checkout URL not found')
               }
          } catch (error) {
               setError(error.message || 'Failed to create checkout session')
               setIsRedirecting(false)
          }
     }

     const handleCopyTransactionId = async () => {
          const transactionId = searchParams.get('session_id')
          try {
               await navigator.clipboard.writeText(transactionId)
               setIsCopied(true)
               setTimeout(() => setIsCopied(false), 2000)
          } catch (err) {
               // console.error('Failed to copy transaction ID:', err)
               throw new Error(err)
          }
     }

     if (isLoading) {
          return (
               <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
                    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
                         <Skeleton className="w-20 h-20 rounded-full mx-auto mb-6" />
                         <Skeleton className="h-8 w-3/4 mx-auto mb-4" />
                         <Skeleton className="h-4 w-2/3 mx-auto mb-6" />
                         <div className="space-y-4 mb-6">
                              <Skeleton className="h-12 w-full" />
                              <Skeleton className="h-12 w-full" />
                         </div>
                         <div className="space-y-4">
                              <Skeleton className="h-10 w-full" />
                              <Skeleton className="h-10 w-full" />
                         </div>
                    </div>
               </div>
          )
     }

     const errorMessage = location.state?.error || error || 'An unknown error occurred'
     const transactionId = searchParams.get('session_id')

     return (
          <>
               <AlertDialog
                    open={showDialog}
                    onOpenChange={setShowDialog}>
                    <AlertDialogContent>
                         <AlertDialogHeader>
                              <AlertDialogTitle>Project Created Successfully</AlertDialogTitle>
                              <AlertDialogDescription>
                                   Although the payment was not successful, your project has been created. You can track its status through your
                                   dashboard.
                              </AlertDialogDescription>
                         </AlertDialogHeader>
                         <AlertDialogFooter>
                              <AlertDialogAction asChild>
                                   <Link>Ok</Link>
                              </AlertDialogAction>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>

               <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
                    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                         <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
                         <h1 className="text-2xl font-bold text-gray-800 mb-4">Payment Failed</h1>
                         <p className="text-gray-600 mb-6">We are sorry, but your transaction could not be completed.</p>
                         <div className="bg-gray-50 rounded-lg p-4 mb-6">
                              <div className="flex justify-between mb-2">
                                   <span className="text-gray-600">Error</span>
                                   <span className="font-semibold text-red-600">{errorMessage}</span>
                              </div>
                              {transactionId && (
                                   <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Transaction ID</span>
                                        <div className="flex items-center gap-2">
                                             <span className="font-semibold text-gray-800 max-w-[180px] truncate">{transactionId}</span>
                                             <TooltipProvider>
                                                  <Tooltip>
                                                       <TooltipTrigger asChild>
                                                            <Button
                                                                 variant="ghost"
                                                                 size="icon"
                                                                 className="h-8 w-8"
                                                                 onClick={handleCopyTransactionId}>
                                                                 {isCopied ? (
                                                                      <Check className="h-4 w-4 text-green-500" />
                                                                 ) : (
                                                                      <Copy className="h-4 w-4" />
                                                                 )}
                                                            </Button>
                                                       </TooltipTrigger>
                                                       <TooltipContent>
                                                            <p>{isCopied ? 'Copied!' : 'Copy Transaction ID'}</p>
                                                       </TooltipContent>
                                                  </Tooltip>
                                             </TooltipProvider>
                                        </div>
                                   </div>
                              )}
                         </div>
                         <div className="space-y-4">
                              <Button
                                   className="w-full"
                                   onClick={handleTryAgain}
                                   disabled={isRedirecting || !sessionDetails?.projectId}>
                                   <RefreshCcw className={`mr-2 h-4 w-4 ${isRedirecting ? 'animate-spin' : ''}`} />
                                   {isRedirecting ? 'Redirecting...' : 'Try Again'}
                              </Button>
                              <Button
                                   asChild
                                   variant="outline"
                                   className="w-full">
                                   <Link to="/dashboard">
                                        Back to Dashboard
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                   </Link>
                              </Button>
                         </div>
                    </div>
               </div>
          </>
     )
}

export default PaymentFailure
