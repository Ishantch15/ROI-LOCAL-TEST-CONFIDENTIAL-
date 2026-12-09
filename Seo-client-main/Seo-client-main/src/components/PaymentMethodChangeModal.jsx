import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, Calendar, CreditCard, DollarSign } from 'lucide-react'

const PaymentMethodChangeModal = ({ open, onClose, billing, onConfirm, isLoading }) => {
     const [acknowledged, setAcknowledged] = useState(false)

     const formatDate = (dateString) => {
          if (!dateString) return '-'
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'long',
               day: 'numeric'
          })
     }

     const handleConfirm = () => {
          if (acknowledged) {
               onConfirm(billing)
          }
     }

     const handleClose = () => {
          setAcknowledged(false)
          onClose()
     }

     return (
          <Dialog
               open={open}
               onOpenChange={handleClose}>
               <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
                    <DialogHeader className="flex-shrink-0">
                         <DialogTitle className="flex items-center gap-2">
                              <CreditCard className="h-5 w-5" />
                              Switch to Card Payment
                         </DialogTitle>
                         <DialogDescription>Change your payment method from bank transfer to card payment</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4 overflow-y-auto flex-1">
                         {/* Warning Alert */}
                         <Alert className="border-amber-500 bg-amber-50">
                              <AlertTriangle className="h-4 w-4 text-amber-600" />
                              <AlertDescription className="text-amber-800">
                                   <strong>Important:</strong> This is a permanent change. Once you switch to card payment, you won&apos;t be able to
                                   revert back to bank transfer.
                              </AlertDescription>
                         </Alert>

                         {/* Billing Information */}
                         <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                              <h4 className="font-semibold text-sm text-gray-700">Current Billing Information</h4>

                              <div className="space-y-2">
                                   <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600 flex items-center gap-2">
                                             <Calendar className="h-4 w-4" />
                                             Billing Cycle
                                        </span>
                                        <span className="font-medium">{billing?.billingCycle || '-'}</span>
                                   </div>

                                   <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">Current Period</span>
                                        <span className="font-medium text-right">
                                             {formatDate(billing?.currentPeriodStart)}
                                             <br />
                                             to {formatDate(billing?.currentPeriodEnd)}
                                        </span>
                                   </div>

                                   <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600 flex items-center gap-2">
                                             <Calendar className="h-4 w-4" />
                                             Next Billing Date
                                        </span>
                                        <span className="font-medium">{formatDate(billing?.nextBillingDate)}</span>
                                   </div>

                                   <div className="flex items-center justify-between text-sm pt-2 border-t">
                                        <span className="text-gray-600 flex items-center gap-2">
                                             <DollarSign className="h-4 w-4" />
                                             Amount
                                        </span>
                                        <span className="font-semibold text-green-600">${billing?.amount || '0'}</span>
                                   </div>
                              </div>
                         </div>

                         {/* What will happen */}
                         <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                              <h4 className="font-semibold text-sm text-blue-900">What will happen next:</h4>
                              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                                   <li>You&apos;ll be redirected to Stripe to add your card</li>
                                   <li>Your current billing period will continue unchanged</li>
                                   <li>
                                        <strong>No immediate charge</strong> - your current period is already paid
                                   </li>
                                   <li>
                                        Starting from <strong>{formatDate(billing?.nextBillingDate)}</strong>, payments will be automatic
                                   </li>
                                   <li>Future billing will be charged to your card automatically</li>
                              </ul>
                         </div>

                         {/* Acknowledgment Checkbox */}
                         <div className="flex items-start space-x-3 pt-2">
                              <Checkbox
                                   id="acknowledge"
                                   checked={acknowledged}
                                   onCheckedChange={setAcknowledged}
                              />
                              <label
                                   htmlFor="acknowledge"
                                   className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                                   I understand that this change is permanent and I cannot switch back to bank transfer payment
                              </label>
                         </div>
                    </div>

                    <DialogFooter className="flex-shrink-0">
                         <Button
                              variant="outline"
                              onClick={handleClose}
                              disabled={isLoading}>
                              Cancel
                         </Button>
                         <Button
                              onClick={handleConfirm}
                              disabled={!acknowledged || isLoading}>
                              {isLoading ? (
                                   <>
                                        <span className="animate-spin mr-2">⏳</span>
                                        Processing...
                                   </>
                              ) : (
                                   'Continue to Payment'
                              )}
                         </Button>
                    </DialogFooter>
               </DialogContent>
          </Dialog>
     )
}

export default PaymentMethodChangeModal
