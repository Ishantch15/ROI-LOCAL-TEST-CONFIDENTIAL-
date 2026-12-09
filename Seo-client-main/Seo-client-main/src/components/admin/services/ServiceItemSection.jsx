import { useState, useEffect } from 'react'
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
import { DefaultItemForm } from './forms/DefaultItemForm'
import { ActivityItemForm } from './forms/ActivityItemForm'
import { useAuth } from '@/context/AuthContext'
import { toast, Toaster } from 'react-hot-toast'

export function ServiceItemSection({ subCategoryId, categoryType }) {
     const [serviceItems, setServiceItems] = useState([])
     const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
     const [itemToDelete, setItemToDelete] = useState(null)
     const [isCreateItemOpen, setIsCreateItemOpen] = useState(false)
     const [isEditItemOpen, setIsEditItemOpen] = useState(false)
     const [itemToEdit, setItemToEdit] = useState(null)
     const { api } = useAuth()

     // Fetch service items for the selected subcategory
     const fetchServiceItems = async () => {
          if (!subCategoryId) return
          try {
               const response = await api.get(`/api/v1/admin/subcategories/${subCategoryId}/service-items`)
               setServiceItems(response.data.data)
          } catch (error) {
               // alert('Error fetching service items:', error)
               // alert(error.response.data.message)
               toast.error(error.response.data.message)
          }
     }
     5
     useEffect(() => {
          fetchServiceItems()
     }, [subCategoryId])

     // Handle service item creation
     const handleCreateItem = async (newItem) => {
          try {
               const response = await api.post(`/api/v1/admin/subcategories/${subCategoryId}/service-items`, newItem)
               fetchServiceItems() // Refetch service items after creation
               setIsCreateItemOpen(false)
               toast.success(response.data.message)
          } catch (error) {
               toast.error(error.response?.data?.message)
          }
     }
     // Handle service item edit
     const handleEditItem = async (updatedItem) => {
          try {
               const response = await api.put(`/api/v1/admin/service-items/${itemToEdit._id}`, updatedItem)
               fetchServiceItems() // Refetch service items after update
               setIsEditItemOpen(false)
               toast.success(response.data.message)
          } catch (error) {
               // alert('Error updating service item:', error)
               toast.error(error.response?.data?.message)
          }
     }

     // Handle service item deletion
     const handleDeleteItem = async () => {
          try {
               const response = await api.delete(`/api/v1/admin/service-items/${itemToDelete._id}`)
               fetchServiceItems() // Refetch service items after deletion
               setIsDeleteDialogOpen(false)
               toast.success(response.data.message)
          } catch (error) {
               // alert('Error deleting service item:', error)
               toast.error(error.response?.data?.message)
          }
     }

     return (
          <div className="space-y-4">
               <Toaster />
               <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Service Items</h2>
                    <Button onClick={() => setIsCreateItemOpen(true)}>Create Service Item</Button>
               </div>

               {serviceItems.map((item) => (
                    <div
                         key={item._id}
                         className="p-4 border rounded-md">
                         <h3 className="font-medium">{item.name}</h3>
                         {categoryType === 'DefaultServiceItem' ? (
                              <p className="text-sm text-gray-500">Importance: {item.importance}</p>
                         ) : (
                              <>
                                   <p className="text-sm text-gray-500">Description: {item.description}</p>
                                   <p className="text-sm text-gray-500">
                                        Price: ${item.price} | ₹{item.priceInInr}
                                   </p>

                                   <p className="text-sm text-gray-500">Max Limit: {item.maxLimit === 0 ? 'Unlimited' : item.maxLimit}</p>
                                   <p className="text-sm text-gray-500">Backlink Per Item: {item.backlinkPerItem}</p>
                              </>
                         )}
                         <div className="flex gap-2 mt-2">
                              <Button
                                   className="bg-primary-color text-white"
                                   variant="outline"
                                   onClick={() => {
                                        setItemToEdit(item)
                                        setIsEditItemOpen(true)
                                   }}>
                                   Edit
                              </Button>
                              <Button
                                   className="bg-gray-900 hover:bg-gray-800 text-white"
                                   variant="destructive"
                                   onClick={() => {
                                        setItemToDelete(item)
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
                                   This action cannot be undone. This will permanently delete the service item.
                              </AlertDialogDescription>
                         </AlertDialogHeader>
                         <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                   onClick={handleDeleteItem}
                                   className="bg-gray-900 hover:bg-gray-800 text-white">
                                   Delete
                              </AlertDialogAction>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>

               {categoryType === 'DefaultServiceItem' ? (
                    <DefaultItemForm
                         open={isCreateItemOpen}
                         onClose={() => setIsCreateItemOpen(false)}
                         onSubmit={handleCreateItem}
                    />
               ) : (
                    <ActivityItemForm
                         open={isCreateItemOpen}
                         onClose={() => setIsCreateItemOpen(false)}
                         onSubmit={handleCreateItem}
                    />
               )}

               {categoryType === 'DefaultServiceItem' ? (
                    <DefaultItemForm
                         open={isEditItemOpen}
                         onClose={() => setIsEditItemOpen(false)}
                         onSubmit={handleEditItem}
                         initialData={itemToEdit}
                    />
               ) : (
                    <ActivityItemForm
                         open={isEditItemOpen}
                         onClose={() => setIsEditItemOpen(false)}
                         onSubmit={handleEditItem}
                         initialData={itemToEdit}
                    />
               )}
          </div>
     )
}
