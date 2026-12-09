import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { ServiceForm } from './ServiceForm'
// import axios from 'axios';
// ServiceList.js
export function ServiceList({ services, onSelectService, selectedService, onUpdateService }) {
     const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
     const [serviceToDelete, setServiceToDelete] = useState(null)
     const [isEditServiceOpen, setIsEditServiceOpen] = useState(false)
     const [serviceToEdit, setServiceToEdit] = useState(null)
     // Handle service deletion - Now just passes the delete action to parent
     const handleDeleteService = async () => {
          try {
               await onUpdateService({
                    _id: serviceToDelete._id,
                    _action: 'delete'
               })
               setIsDeleteDialogOpen(false)
               onSelectService(null)
          } catch (error) {
               alert(`message ${error}`)
          }
     }
     // Handle service edit - Now just passes the update to parent
     const handleEditService = async (updatedService) => {
          try {
               await onUpdateService({
                    ...serviceToEdit,
                    ...updatedService
               })
               setIsEditServiceOpen(false)
          } catch (error) {
               alert(`message ${error}`)
          }
     }
     return (
          <div className="space-y-4">
               {services.map((service) => (
                    <div
                         key={service._id}
                         className={`p-4 border rounded-md cursor-pointer ${
                              selectedService?._id === service._id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                         }`}
                         onClick={() => onSelectService(service)}>
                         <h3 className="font-medium">{service.name}</h3>
                         <div className="flex gap-2 mt-2">
                              <Button
                                   className="bg-primary-color text-white"
                                   variant="outline"
                                   onClick={(e) => {
                                        e.stopPropagation()
                                        setServiceToEdit(service)
                                        setIsEditServiceOpen(true)
                                   }}>
                                   Edit
                              </Button>
                              <Button
                                   className=" bg-gray-900 hover:bg-gray-800 text-white"
                                   variant="destructive"
                                   onClick={(e) => {
                                        e.stopPropagation()
                                        setServiceToDelete(service)
                                        setIsDeleteDialogOpen(true)
                                   }}>
                                   Delete
                              </Button>
                         </div>
                    </div>
               ))}
               <AlertDialog
                    open={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                         <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                   This action cannot be undone. This will permanently delete the service and all related data.
                              </AlertDialogDescription>
                         </AlertDialogHeader>
                         <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteService}>Delete</AlertDialogAction>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>

               <ServiceForm
                    open={isEditServiceOpen}
                    onClose={() => setIsEditServiceOpen(false)}
                    onSubmit={handleEditService}
                    initialData={serviceToEdit}
               />
          </div>
     )
}
