import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function DefaultItemForm({ open, onClose, onSubmit, initialData }) {
     const [form, setForm] = useState({ name: '', importance: 'Medium' })
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [error, setError] = useState(null)

     // Initialize form with initialData when in edit mode
     useEffect(() => {
          if (initialData) {
               setForm({
                    name: initialData.name,
                    importance: initialData.importance
               })
          } else {
               setForm({ name: '', importance: 'Medium' })
          }
     }, [initialData])

     const handleSubmit = async (e) => {
          e.preventDefault()
          setIsSubmitting(true)
          try {
               await onSubmit(form)
               onClose() // Close the dialog after successful submission
          } catch (err) {
               setError(err.message)
          } finally {
               setIsSubmitting(false)
          }
     }

     return (
          <Dialog
               open={open}
               onOpenChange={onClose}>
               <DialogContent>
                    <DialogHeader>
                         <DialogTitle>{initialData ? 'Edit Default Service Item' : 'Create Default Service Item'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit}>
                         <div className="space-y-4">
                              <div>
                                   <label className="text-sm font-medium">Name</label>
                                   <Input
                                        name="name"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="Enter item name"
                                        required
                                   />
                              </div>
                              <div>
                                   <label className="text-sm font-medium">Importance</label>
                                   <select
                                        name="importance"
                                        value={form.importance}
                                        onChange={(e) => setForm({ ...form, importance: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 p-2"
                                        required>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                   </select>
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
                                   {isSubmitting ? (initialData ? 'Updating...' : 'Creating...') : initialData ? 'Update' : 'Create'}
                              </Button>
                         </DialogFooter>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
