import { usePrice } from '@/context/PriceContext'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'

export function ServiceSelectionModal({ isOpen, onClose }) {
     const { servicesList, services, toggleService, addService } = usePrice()

     const handleToggle = (serviceId) => {
          const service = servicesList.find((s) => s._id === serviceId)
          if (service && service.name !== 'SEO') {
               if (services[serviceId]?.selected) {
                    toggleService(serviceId)
               } else {
                    addService(serviceId)
                    toast.success(`${service.name} added successfully!`) // Toast notification when service is added
               }
          }
     }

     return (
          <Dialog
               open={isOpen}
               onOpenChange={onClose}>
               <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                         <DialogTitle>Add More Services</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                         {servicesList.map((service) => (
                              <div
                                   key={service._id}
                                   className="flex items-center justify-between">
                                   <Button
                                        variant={services[service._id]?.selected ? 'default' : 'outline'}
                                        className={`w-full justify-between ${
                                             services[service._id]?.selected ? 'bg-orange-800 hover:bg-orange-600' : ''
                                        }`}
                                        onClick={() => handleToggle(service._id)}
                                        disabled={service.name === 'SEO'}>
                                        {service.name}

                                        {services[service._id]?.selected && service.name !== 'SEO' && (
                                             <X
                                                  className="h-4 w-4 ml-2"
                                                  onClick={(e) => {
                                                       e.stopPropagation()
                                                       handleToggle(service._id)
                                                  }}
                                             />
                                        )}
                                   </Button>
                              </div>
                         ))}
                    </div>
               </DialogContent>
          </Dialog>
     )
}
