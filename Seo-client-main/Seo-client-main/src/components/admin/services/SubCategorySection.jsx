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
import { SubCategoryForm } from './forms/SubCategoryForm'
import { useAuth } from '@/context/AuthContext'
export function SubCategorySection({ categoryId, onSelectSubCategory, selectedSubCategory }) {
     const [subCategories, setSubCategories] = useState([])
     const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
     const [subCategoryToDelete, setSubCategoryToDelete] = useState(null)
     const [isCreateSubCategoryOpen, setIsCreateSubCategoryOpen] = useState(false)
     const [isEditSubCategoryOpen, setIsEditSubCategoryOpen] = useState(false)
     const [subCategoryToEdit, setSubCategoryToEdit] = useState(null)
     const { api } = useAuth()
     // Handle subcategory operations (create, update, delete)
     const handleSubCategoryOperation = async (subCategoryData, operation) => {
          try {
               let response
               switch (operation) {
                    case 'create':
                         response = await api.post(`/api/v1/admin/categories/${categoryId}/subcategories`, subCategoryData)
                         setSubCategories([...subCategories, response.data.data])
                         setIsCreateSubCategoryOpen(false)
                         break
                    case 'update':
                         response = await api.put(`/api/v1/admin/subcategories/${subCategoryToEdit._id}`, subCategoryData)
                         setSubCategories(subCategories.map((sub) => (sub._id === subCategoryToEdit._id ? response.data.data : sub)))
                         setIsEditSubCategoryOpen(false)
                         break
                    case 'delete':
                         await api.delete(`/api/v1/admin/subcategories/${subCategoryToDelete._id}`)
                         setSubCategories(subCategories.filter((sub) => sub._id !== subCategoryToDelete._id))
                         setIsDeleteDialogOpen(false)
                         onSelectSubCategory(null) // Reset selected subcategory after deletion
                         break
               }
          } catch (error) {
               alert(`Error ${operation}ing subcategory:`, error)
               throw error
          }
     }
     useEffect(() => {
          const fetchSubCategories = async () => {
               if (!categoryId) return
               try {
                    const response = await api.get(`/api/v1/admin/categories/${categoryId}/subcategories`)
                    setSubCategories(response.data.data)
               } catch (error) {
                    alert('Error fetching subcategories:', error)
               }
          }
          fetchSubCategories()
     }, [categoryId])
     return (
          <div className="space-y-4">
               <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">SubCategories</h2>
                    <Button onClick={() => setIsCreateSubCategoryOpen(true)}>Create SubCategory</Button>
               </div>
               {subCategories.length === 0 ? (
                    <p className="text-center text-gray-500">No subcategories found</p>
               ) : (
                    subCategories.map((subCategory) => (
                         <div
                              key={subCategory._id}
                              className={`p-4 border rounded-md cursor-pointer ${
                                   selectedSubCategory?._id === subCategory._id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                              }`}
                              onClick={() => onSelectSubCategory(subCategory)}>
                              <h3 className="font-medium">{subCategory.name}</h3>
                              <div className="flex gap-2 mt-2">
                                   <Button
                                        className="bg-primary-color text-white"
                                        variant="outline"
                                        onClick={(e) => {
                                             e.stopPropagation()
                                             setSubCategoryToEdit(subCategory)
                                             setIsEditSubCategoryOpen(true)
                                        }}>
                                        Edit
                                   </Button>
                                   <Button
                                        className=" bg-gray-900 hover:bg-gray-800 text-white"
                                        variant="destructive"
                                        onClick={(e) => {
                                             e.stopPropagation()
                                             setSubCategoryToDelete(subCategory)
                                             setIsDeleteDialogOpen(true)
                                        }}>
                                        Delete
                                   </Button>
                              </div>
                         </div>
                    ))
               )}
               <AlertDialog
                    open={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                         <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                   This action cannot be undone. This will permanently delete the subcategory and all related data.
                              </AlertDialogDescription>
                         </AlertDialogHeader>
                         <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                   className=" bg-gray-900 hover:bg-gray-800 text-white"
                                   onClick={() => handleSubCategoryOperation(null, 'delete')}>
                                   Delete
                              </AlertDialogAction>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>
               <SubCategoryForm
                    open={isCreateSubCategoryOpen}
                    onClose={() => setIsCreateSubCategoryOpen(false)}
                    onSubmit={(data) => handleSubCategoryOperation(data, 'create')}
               />
               <SubCategoryForm
                    open={isEditSubCategoryOpen}
                    onClose={() => setIsEditSubCategoryOpen(false)}
                    onSubmit={(data) => handleSubCategoryOperation(data, 'update')}
                    initialData={subCategoryToEdit}
               />
          </div>
     )
}
