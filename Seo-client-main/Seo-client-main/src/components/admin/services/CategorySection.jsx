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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CategoryForm } from './forms/CategoryForm'
import { useAuth } from '@/context/AuthContext'

export function CategorySection({ serviceId, onSelectCategory, selectedCategory }) {
     const [categories, setCategories] = useState([])
     const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
     const [categoryToDelete, setCategoryToDelete] = useState(null)
     const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false)
     const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false)
     const [categoryToEdit, setCategoryToEdit] = useState(null)
     const [selectedType, setSelectedType] = useState('Default')
     const { api } = useAuth()

     // Fetch categories for the selected service
     useEffect(() => {
          const fetchCategories = async () => {
               if (!serviceId) return
               try {
                    const response = await api.get(`/api/v1/admin/services/${serviceId}/categories`)
                    setCategories(response.data.data)
               } catch (error) {
                    throw error
               }
          }
          fetchCategories()
     }, [serviceId])

     // Filter categories by type
     const defaultCategories = categories.filter((cat) => cat.type === 'Default')
     const activityCategories = categories.filter((cat) => cat.type === 'Activity')

     // Handle category operations (create, update, delete)
     const handleCategoryOperation = async (categoryData, operation) => {
          try {
               let response

               switch (operation) {
                    case 'create':
                         response = await api.post(`/api/v1/admin/services/${serviceId}/categories`, categoryData)
                         setCategories([...categories, response.data.data])
                         setIsCreateCategoryOpen(false)
                         break

                    case 'update':
                         response = await api.put(`/api/v1/admin/categories/${categoryToEdit._id}`, categoryData)
                         setCategories(categories.map((cat) => (cat._id === categoryToEdit._id ? response.data.data : cat)))
                         setIsEditCategoryOpen(false)
                         break

                    case 'delete':
                         await api.delete(`/api/v1/admin/categories/${categoryToDelete._id}`)
                         setCategories(categories.filter((cat) => cat._id !== categoryToDelete._id))
                         setIsDeleteDialogOpen(false)
                         onSelectCategory(null)
                         break
               }
          } catch (error) {
               alert(`Error ${operation}ing category:`, error)
          }
     }

     const renderCategoryList = (categoryList) => (
          <div className="space-y-4">
               {categoryList.map((category) => (
                    <div
                         key={category._id}
                         className={`p-4 border rounded-md cursor-pointer ${
                              selectedCategory?._id === category._id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                         }`}
                         onClick={() => onSelectCategory(category)}>
                         <h3 className="font-medium">{category.name}</h3>
                         {category.type === 'Default' && (
                              <p className="text-sm text-gray-600">
                                   Price: ${category.totalPrice} | ₹{category.totalPriceInInr}
                              </p>
                         )}
                         <div className="flex gap-2 mt-2">
                              <Button
                                   className=" bg-primary-color text-white"
                                   variant="outline"
                                   onClick={(e) => {
                                        e.stopPropagation()
                                        setCategoryToEdit(category)
                                        setIsEditCategoryOpen(true)
                                   }}>
                                   Edit
                              </Button>
                              <Button
                                   className=" bg-gray-900 hover:bg-gray-800 text-white"
                                   variant="destructive"
                                   onClick={(e) => {
                                        e.stopPropagation()
                                        setCategoryToDelete(category)
                                        setIsDeleteDialogOpen(true)
                                   }}>
                                   Delete
                              </Button>
                         </div>
                    </div>
               ))}
          </div>
     )

     return (
          <div className="space-y-4">
               <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Categories</h2>
                    <Button onClick={() => setIsCreateCategoryOpen(true)}>Create Category</Button>
               </div>

               <Tabs
                    defaultValue="Default"
                    onValueChange={setSelectedType}>
                    <TabsList className="grid w-full grid-cols-2">
                         <TabsTrigger value="Default">Default Categories</TabsTrigger>
                         <TabsTrigger value="Activity">Activity Categories</TabsTrigger>
                    </TabsList>

                    <TabsContent
                         value="Default"
                         className="mt-6">
                         {defaultCategories.length === 0 ? (
                              <p className="text-center text-gray-500">No default categories found</p>
                         ) : (
                              renderCategoryList(defaultCategories)
                         )}
                    </TabsContent>

                    <TabsContent
                         value="Activity"
                         className="mt-6">
                         {activityCategories.length === 0 ? (
                              <p className="text-center text-gray-500">No activity categories found</p>
                         ) : (
                              renderCategoryList(activityCategories)
                         )}
                    </TabsContent>
               </Tabs>

               <AlertDialog
                    open={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                         <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                   This action cannot be undone. This will permanently delete the category and all related data.
                              </AlertDialogDescription>
                         </AlertDialogHeader>
                         <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleCategoryOperation(null, 'delete')}>Delete</AlertDialogAction>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>

               <CategoryForm
                    open={isCreateCategoryOpen}
                    onClose={() => setIsCreateCategoryOpen(false)}
                    onSubmit={(data) => handleCategoryOperation(data, 'create')}
                    defaultType={selectedType}
               />

               <CategoryForm
                    open={isEditCategoryOpen}
                    onClose={() => setIsEditCategoryOpen(false)}
                    onSubmit={(data) => handleCategoryOperation(data, 'update')}
                    initialData={categoryToEdit}
               />
          </div>
     )
}
