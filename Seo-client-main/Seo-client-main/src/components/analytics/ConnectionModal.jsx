// components/analytics/ConnectionModal.jsx
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function ConnectionModal({ projectId, onClose, onSuccess }) {
     const { api } = useAuth()
     const [gaAccounts, setGaAccounts] = useState([])
     const [selectedGaAccount, setSelectedGaAccount] = useState(null)
     const [properties, setProperties] = useState([])
     const [selectedProperty, setSelectedProperty] = useState(null)
     const [isConnecting, setIsConnecting] = useState(false)
     const [isLoading, setIsLoading] = useState(true)

     useEffect(() => {
          fetchAnalyticsAccounts()
     }, [])

     const fetchAnalyticsAccounts = async () => {
          try {
               setIsLoading(true)
               const response = await api.get(`/api/v1/google/analytics/accounts?projectId=${projectId}`)

               if (response.status === 200) {
                    setGaAccounts(response.data.data.accounts || [])

                    // Auto-select first account and property
                    if (response.data.data.accounts?.length > 0) {
                         const firstAccount = response.data.data.accounts[0]
                         setSelectedGaAccount(firstAccount.accountId)

                         if (firstAccount.properties?.length > 0) {
                              setProperties(firstAccount.properties)
                              setSelectedProperty(firstAccount.properties[0].propertyId)
                         }
                    }
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to fetch Analytics accounts')
               onClose()
          } finally {
               setIsLoading(false)
          }
     }

     const handleGaAccountChange = (accountId) => {
          setSelectedGaAccount(accountId)

          const selectedAccount = gaAccounts.find((acc) => acc.accountId === accountId)
          if (selectedAccount?.properties) {
               setProperties(selectedAccount.properties)
               // Auto-select first property
               if (selectedAccount.properties.length > 0) {
                    setSelectedProperty(selectedAccount.properties[0].propertyId)
               } else {
                    setSelectedProperty(null)
               }
          } else {
               setProperties([])
               setSelectedProperty(null)
          }
     }

     const handleConnect = async () => {
          if (!selectedGaAccount || !selectedProperty) {
               toast.error('Please select both a Google Analytics Account and a Property')
               return
          }

          setIsConnecting(true)
          try {
               const selectedProp = properties.find((prop) => prop.propertyId === selectedProperty)

               const response = await api.post('/api/v1/google/analytics/save', {
                    projectId,
                    accountId: selectedGaAccount,
                    propertyId: selectedProperty,
                    propertyName: selectedProp.propertyName
               })

               if (response.status === 200) {
                    onSuccess(response.data.data.property)
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to save Analytics property')
          } finally {
               setIsConnecting(false)
          }
     }

     return (
          <Dialog
               open={true}
               onOpenChange={onClose}>
               <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                         <DialogTitle>Connect Google Analytics</DialogTitle>
                         <DialogDescription>Select a Google Analytics account and property to connect to this project.</DialogDescription>
                    </DialogHeader>

                    {isLoading ? (
                         <div className="py-8 text-center">
                              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
                              <p className="mt-2 text-sm text-muted-foreground">Loading accounts...</p>
                         </div>
                    ) : (
                         <div className="grid gap-4 py-4">
                              <div className="grid gap-2">
                                   <label
                                        htmlFor="account"
                                        className="text-sm font-medium">
                                        Google Analytics Account
                                   </label>
                                   <Select
                                        value={selectedGaAccount}
                                        onValueChange={handleGaAccountChange}>
                                        <SelectTrigger id="account">
                                             <SelectValue placeholder="Select an account" />
                                        </SelectTrigger>
                                        <SelectContent>
                                             {gaAccounts.map((account) => (
                                                  <SelectItem
                                                       key={account.accountId}
                                                       value={account.accountId}>
                                                       {account.accountName}
                                                  </SelectItem>
                                             ))}
                                        </SelectContent>
                                   </Select>
                              </div>

                              <div className="grid gap-2">
                                   <label
                                        htmlFor="property"
                                        className="text-sm font-medium">
                                        Property
                                   </label>
                                   <Select
                                        value={selectedProperty}
                                        onValueChange={setSelectedProperty}
                                        disabled={!selectedGaAccount}>
                                        <SelectTrigger id="property">
                                             <SelectValue placeholder="Select a property" />
                                        </SelectTrigger>
                                        <SelectContent>
                                             {properties.map((property) => (
                                                  <SelectItem
                                                       key={property.propertyId}
                                                       value={property.propertyId}>
                                                       {property.propertyName}
                                                  </SelectItem>
                                             ))}
                                        </SelectContent>
                                   </Select>
                              </div>
                         </div>
                    )}

                    <DialogFooter>
                         <Button
                              variant="outline"
                              onClick={onClose}
                              disabled={isConnecting}>
                              Cancel
                         </Button>
                         <Button
                              onClick={handleConnect}
                              disabled={!selectedGaAccount || !selectedProperty || isConnecting || isLoading}>
                              {isConnecting ? 'Connecting...' : 'Connect'}
                         </Button>
                    </DialogFooter>
               </DialogContent>
          </Dialog>
     )
}
