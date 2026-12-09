import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
export function ServiceForm({ open, onClose, onSubmit, initialData }) {
     const [name, setName] = useState('')
     const [isSubmitting, setIsSubmitting] = useState(false)
     const [error, setError] = useState(null)
     useEffect(() => {
          if (initialData) {
               setName(initialData.name)
          } else {
               setName('')
          }
     }, [initialData])
     const handleSubmit = async (e) => {
          e.preventDefault()
          setIsSubmitting(true)
          try {
               await onSubmit({ name })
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
                         <DialogTitle>{initialData ? 'Edit Service' : 'Create New Service'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit}>
                         <div className="space-y-4">
                              <div>
                                   <label className="text-sm font-medium">Service Name</label>
                                   <Input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter service name"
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
                                   {isSubmitting ? (initialData ? 'Updating...' : 'Creating...') : initialData ? 'Update' : 'Create'}
                              </Button>
                         </DialogFooter>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
