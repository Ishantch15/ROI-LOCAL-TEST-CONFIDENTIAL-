import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SubCategoryForm({ open, onClose, onSubmit, initialData }) {
     const [form, setForm] = useState({ name: '' })
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [error, setError] = useState(null)

     // Reset form and error when dialog opens/closes
     useEffect(() => {
          if (!open) {
               setForm({ name: '' })
               setError(null)
          }
     }, [open])

     // Initialize form with initialData when in edit mode
     useEffect(() => {
          if (initialData) {
               setForm({ name: initialData.name })
          }
     }, [initialData])

     const handleSubmit = async (e) => {
          e.preventDefault()
          setError(null) // Clear any previous errors
          setIsSubmitting(true)
          try {
               await onSubmit(form)
          } catch (err) {
               setError(err.message || 'An error occurred while saving the subcategory')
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
                         <DialogTitle>{initialData ? 'Edit SubCategory' : 'Create New SubCategory'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit}>
                         <div className="space-y-4">
                              <div>
                                   <label className="text-sm font-medium">SubCategory Name</label>
                                   <Input
                                        value={form.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="Enter subcategory name"
                                        required
                                   />
                              </div>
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
                                   {isSubmitting
                                        ? initialData
                                             ? 'Updating...'
                                             : 'Creating...'
                                        : initialData
                                          ? 'Update SubCategory'
                                          : 'Create SubCategory'}
                              </Button>
                         </DialogFooter>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
