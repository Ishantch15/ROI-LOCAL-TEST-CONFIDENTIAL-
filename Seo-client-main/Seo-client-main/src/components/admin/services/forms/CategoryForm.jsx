import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function CategoryForm({ open, onClose, onSubmit, initialData, defaultType = 'Default' }) {
     const [form, setForm] = useState({
          name: '',
          type: defaultType,
          totalPrice: '',
          totalPriceInInr: ''
     })
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [error, setError] = useState(null)

     // Reset form and error when dialog opens/closes or defaultType changes
     useEffect(() => {
          if (!open) {
               // Clear form and error when dialog closes
               setForm({
                    name: '',
                    type: defaultType,
                    totalPrice: '',
                    totalPriceInInr: ''
               })
               setError(null)
          }
     }, [open, defaultType])

     // Initialize form with initialData when in edit mode
     useEffect(() => {
          if (initialData) {
               setForm({
                    name: initialData.name,
                    type: initialData.type,
                    totalPrice: initialData.totalPrice ? initialData.totalPrice.toString() : '',
                    totalPriceInInr: initialData.totalPriceInInr ? initialData.totalPriceInInr.toString() : ''
               })
          }
     }, [initialData])

     const handleSubmit = async (e) => {
          e.preventDefault()
          setError(null) // Clear any previous errors
          setIsSubmitting(true)
          try {
               const payload = {
                    ...form,
                    totalPrice: form.type === 'Default' ? parseFloat(form.totalPrice) : undefined,
                    totalPriceInInr: form.type === 'Default' ? parseFloat(form.totalPriceInInr) : undefined
               }

               await onSubmit(payload)
          } catch (err) {
               setError(err.message || 'An error occurred while saving the category')
          } finally {
               setIsSubmitting(false)
          }
     }

     // Handle form field changes
     const handleChange = (field, value) => {
          setError(null) // Clear error when user makes changes
          setForm((prev) => ({ ...prev, [field]: value }))
     }

     return (
          <Dialog
               open={open}
               onOpenChange={(isOpen) => {
                    if (!isOpen) {
                         setError(null) // Clear error when dialog is closed
                         onClose()
                    }
               }}>
               <DialogContent>
                    <DialogHeader>
                         <DialogTitle>{initialData ? 'Edit Category' : 'Create New Category'}</DialogTitle>
                    </DialogHeader>
                    <form
                         onSubmit={handleSubmit}
                         autoComplete="off">
                         <div className="space-y-4">
                              <div>
                                   <label className="text-sm font-medium">Category Name</label>
                                   <Input
                                        name="name"
                                        value={form.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="Enter category name"
                                        required
                                        autoComplete="off"
                                   />
                              </div>
                              <div>
                                   <label className="text-sm font-medium">Type</label>
                                   <select
                                        name="type"
                                        value={form.type}
                                        onChange={(e) => handleChange('type', e.target.value)}
                                        className="w-full rounded-md border border-gray-300 p-2"
                                        required
                                        disabled={initialData} // Disable type change in edit mode
                                        autoComplete="off">
                                        <option value="Default">Default</option>
                                        <option value="Activity">Activity</option>
                                   </select>
                              </div>
                              {form.type === 'Default' && (
                                   <>
                                        <div>
                                             <label className="text-sm font-medium">Total Price ($)</label>
                                             <Input
                                                  name="totalPrice"
                                                  value={form.totalPrice}
                                                  onChange={(e) => handleChange('totalPrice', e.target.value)}
                                                  type="number"
                                                  min="0"
                                                  step="0.01"
                                                  placeholder="Enter total price in ($)"
                                                  required
                                                  autoComplete="off"
                                             />
                                        </div>
                                        <div>
                                             <label className="text-sm font-medium">Total Price (₹)</label>
                                             <Input
                                                  name="totalPriceInInr"
                                                  value={form.totalPriceInInr}
                                                  onChange={(e) => handleChange('totalPriceInInr', e.target.value)}
                                                  type="number"
                                                  min="0"
                                                  step="0.01"
                                                  placeholder="Enter total price in (₹)"
                                                  required
                                                  autoComplete="off"
                                             />
                                        </div>
                                   </>
                              )}
                              {error && <p className="text-red-500 text-sm">{error}</p>}
                         </div>
                         <DialogFooter className="mt-6">
                              <Button
                                   variant="outline"
                                   onClick={onClose}
                                   type="button">
                                   Cancel
                              </Button>
                              <Button
                                   type="submit"
                                   disabled={isSubmitting}>
                                   {isSubmitting ? (initialData ? 'Updating...' : 'Creating...') : initialData ? 'Update' : 'Create'}
                              </Button>
                         </DialogFooter>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
