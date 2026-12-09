import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle, ArrowRight, Copy, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { Skeleton } from '@/components/ui/skeleton'
import PaymentFailure from './PaymentFailure'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'

const PaymentSuccess = () => {
     const [searchParams] = useSearchParams()
     const navigate = useNavigate()
     const { api } = useAuth()
     const [paymentDetails, setPaymentDetails] = useState(null)
     const [isLoading, setIsLoading] = useState(true)
     const [error, setError] = useState(null)
     const [isCopied, setIsCopied] = useState(false)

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
                    setPaymentDetails(response.data.data)
               } catch (err) {
                    setError(err.response?.data?.message || 'Failed to fetch payment details')
                    // Redirect to failure page if payment wasn't successful
                    navigate('/subscription/failed', {
                         state: {
                              error: err.response?.data?.message,
                              transactionId: searchParams.get('session_id')
                         }
                    })
               } finally {
                    setIsLoading(false)
               }
          }

          fetchSessionDetails()
     }, [api, searchParams, navigate])

     const handleCopyTransactionId = async () => {
          try {
               await navigator.clipboard.writeText(paymentDetails.transactionId)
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
                              <Skeleton className="h-12 w-full" />
                         </div>
                         <Skeleton className="h-10 w-full" />
                    </div>
               </div>
          )
     }

     if (error) {
          return (
               <PaymentFailure
                    errorMessage={error}
                    transactionId={searchParams.get('session_id')}
               />
          )
     }

     return (
          <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
               <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                    <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">Payment Successful!</h1>
                    <p className="text-gray-600 mb-6">Your transaction has been completed successfully.</p>
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                         <div className="flex justify-between mb-2">
                              <span className="text-gray-600">Amount Paid</span>
                              <span className="font-semibold text-gray-800">
                                   {paymentDetails?.currency?.toUpperCase()} {paymentDetails?.amount?.toFixed(2)}
                              </span>
                         </div>
                         <div className="flex justify-between mb-2">
                              <span className="text-gray-600">Email</span>
                              <span className="font-semibold text-gray-800">{paymentDetails?.customerEmail}</span>
                         </div>
                         <div className="flex justify-between items-center">
                              <span className="text-gray-600">Transaction ID</span>
                              <div className="flex items-center gap-2">
                                   <span className="font-semibold text-gray-800 max-w-[180px] truncate">{paymentDetails.transactionId}</span>
                                   <TooltipProvider>
                                        <Tooltip>
                                             <TooltipTrigger asChild>
                                                  <Button
                                                       variant="ghost"
                                                       size="icon"
                                                       className="h-8 w-8"
                                                       onClick={handleCopyTransactionId}>
                                                       {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                                  </Button>
                                             </TooltipTrigger>
                                             <TooltipContent>
                                                  <p>{isCopied ? 'Copied!' : 'Copy Transaction ID'}</p>
                                             </TooltipContent>
                                        </Tooltip>
                                   </TooltipProvider>
                              </div>
                         </div>
                    </div>
                    <Button
                         asChild
                         className="w-full">
                         <Link to="/dashboard">
                              Back to Dashboard
                              <ArrowRight className="ml-2 h-4 w-4" />
                         </Link>
                    </Button>
               </div>
          </div>
     )
}

export default PaymentSuccess
