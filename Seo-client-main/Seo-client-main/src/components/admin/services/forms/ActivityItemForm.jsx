import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function ActivityItemForm({ open, onClose, onSubmit, initialData }) {
     const [form, setForm] = useState({
          name: '',
          description: '',
          price: '',
          priceInInr: '',
          maxLimit: '0', // Default to 0 (unlimited)
          backlinkPerItem: '1' // Default to 1
     })
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [error, setError] = useState(null)

     // Reset form and error when dialog opens/closes
     useEffect(() => {
          if (!open) {
               setForm({
                    name: '',
                    description: '',
                    price: '',
                    priceInInr: '',
                    maxLimit: '0', // Reset to default 0
                    backlinkPerItem: '1' // Reset to default 1
               })
               setError(null)
          }
     }, [open])

     // Initialize form with initialData when in edit mode
     useEffect(() => {
          if (initialData) {
               setForm({
                    name: initialData.name,
                    description: initialData.description,
                    price: initialData.price ? initialData.price.toString() : '',
                    priceInInr: initialData.priceInInr ? initialData.priceInInr.toString() : '',
                    maxLimit: initialData.maxLimit !== undefined ? initialData.maxLimit.toString() : '0',
                    backlinkPerItem: initialData.backlinkPerItem ? initialData.backlinkPerItem.toString() : '1'
               })
          }
     }, [initialData])

     // Handle form field changes
     const handleChange = (field, value) => {
          setError(null) // Clear error when user makes changes
          if (['price', 'maxLimit', 'backlinkPerItem'].includes(field)) {
               if (field === 'price') {
                    // Allow valid number input including decimals for price
                    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
                         setForm((prev) => ({ ...prev, [field]: value }))
                    }
               } else {
                    // For maxLimit and backlinkPerItem, allow non-negative integers
                    if (/^\d*$/.test(value)) {
                         setForm((prev) => ({ ...prev, [field]: value }))
                    }
               }
          } else {
               setForm((prev) => ({ ...prev, [field]: value }))
          }
     }

     const handleSubmit = async (e) => {
          e.preventDefault()
          setError(null)

          // Validate price
          const priceNum = parseFloat(form.price)
          if (isNaN(priceNum) || priceNum < 0) {
               setError('Please enter a valid price')
               return
          }

          const priceInInrNum = parseFloat(form.priceInInr)
          if (isNaN(priceInInrNum) || priceInInrNum < 0) {
               setError('Please enter a valid price')
               return
          }

          // Validate maxLimit
          const maxLimitNum = parseInt(form.maxLimit)
          if (isNaN(maxLimitNum) || maxLimitNum < 0) {
               setError('Max Limit must be 0 or a positive integer')
               return
          }

          // Validate backlinkPerItem (required)
          if (!form.backlinkPerItem || !Number.isInteger(Number(form.backlinkPerItem)) || Number(form.backlinkPerItem) < 1) {
               setError('Backlink Per Item must be a positive integer and is required')
               return
          }

          setIsSubmitting(true)
          try {
               // Convert numeric fields
               const payload = {
                    ...form,
                    price: priceNum,
                    priceInInr: priceInInrNum,
                    maxLimit: maxLimitNum,
                    backlinkPerItem: parseInt(form.backlinkPerItem)
               }
               await onSubmit(payload)

               onClose()
          } catch (err) {
               setError(err.message || 'An error occurred while saving the activity item')
          } finally {
               setIsSubmitting(false)
          }
     }

     return (
          <Dialog
               open={open}
               onOpenChange={(isOpen) => {
                    if (!isOpen) {
                         setError(null)
                         onClose()
                    }
               }}>
               <DialogContent>
                    <DialogHeader>
                         <DialogTitle>{initialData ? 'Edit Activity Service Item' : 'Create Activity Service Item'}</DialogTitle>
                    </DialogHeader>
                    <form
                         onSubmit={handleSubmit}
                         autoComplete="off">
                         <div className="space-y-4">
                              <div>
                                   <label className="text-sm font-medium">Name</label>
                                   <Input
                                        name="name"
                                        value={form.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="Enter item name"
                                        required
                                        autoComplete="off"
                                   />
                              </div>
                              <div>
                                   <label className="text-sm font-medium">Description</label>
                                   <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={(e) => handleChange('description', e.target.value)}
                                        placeholder="Enter item description"
                                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2"
                                        rows={3}
                                        required
                                        autoComplete="off"
                                   />
                              </div>
                              <div>
                                   <label className="text-sm font-medium">Price ($)</label>
                                   <Input
                                        name="price"
                                        value={form.price}
                                        onChange={(e) => handleChange('price', e.target.value)}
                                        type="text"
                                        placeholder="Enter price in ($)"
                                        required
                                        className="font-mono"
                                   />
                              </div>

                              <div>
                                   <label className="text-sm font-medium">Price (₹)</label>
                                   <Input
                                        name="priceInInr"
                                        value={form.priceInInr}
                                        onChange={(e) => handleChange('priceInInr', e.target.value)}
                                        type="text"
                                        placeholder="Enter price in (₹)"
                                        required
                                        className="font-mono"
                                   />
                              </div>

                              <div>
                                   <label className="text-sm font-medium">Max Limit (0 for unlimited)</label>
                                   <Input
                                        name="maxLimit"
                                        value={form.maxLimit}
                                        onChange={(e) => handleChange('maxLimit', e.target.value)}
                                        type="text"
                                        placeholder="Enter max limit (0 for unlimited)"
                                        className="font-mono"
                                        required
                                   />
                              </div>
                              <div>
                                   <label className="text-sm font-medium">Backlink Per Item</label>
                                   <Input
                                        name="backlinkPerItem"
                                        value={form.backlinkPerItem}
                                        onChange={(e) => handleChange('backlinkPerItem', e.target.value)}
                                        type="text"
                                        placeholder="Enter backlink per item"
                                        required
                                        className="font-mono"
                                   />
                              </div>
                              {error && <p className="text-red-500 text-sm">{error}</p>}
                         </div>
                         <DialogFooter className="mt-6">
                              <Button
                                   variant="outline"
                                   onClick={onClose}
                                   type="button"
                                   disabled={isSubmitting}>
                                   Cancel
                              </Button>
                              <Button
                                   type="submit"
                                   disabled={isSubmitting}>
                                   {isSubmitting ? (initialData ? 'Updating...' : 'Creating...') : initialData ? 'Update Item' : 'Create Item'}
                              </Button>
                         </DialogFooter>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
