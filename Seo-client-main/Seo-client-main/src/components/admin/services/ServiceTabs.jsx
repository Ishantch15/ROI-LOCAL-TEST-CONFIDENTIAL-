import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ServiceList } from './ServiceList'
import { CategorySection } from './CategorySection'
import { SubCategorySection } from './SubCategorySection'
import { ServiceItemSection } from './ServiceItemSection'
import { ServiceForm } from './ServiceForm'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
export default function ServiceTabs() {
     const [selectedService, setSelectedService] = useState(null)
     const [selectedCategory, setSelectedCategory] = useState(null)
     const [selectedSubCategory, setSelectedSubCategory] = useState(null)
     const [services, setServices] = useState([])
     const [isCreateServiceOpen, setIsCreateServiceOpen] = useState(false)
     const { api } = useAuth()
     useEffect(() => {
          const fetchServices = async () => {
               try {
                    const response = await api.get(`/api/v1/admin/services`)
                    setServices(response.data.data)
               } catch (error) {
                    alert(`message ${error}`)
               }
          }
          fetchServices()
     }, [])

     const handleSelectService = (service) => {
          setSelectedService(service)
          setSelectedCategory(null)
          setSelectedSubCategory(null)
     }

     const handleSelectCategory = (category) => {
          setSelectedCategory(category)
          setSelectedSubCategory(null)
     }

     const handleSelectSubCategory = (subCategory) => {
          setSelectedSubCategory(subCategory)
     }

     const handleCreateService = async (newService) => {
          try {
               const response = await api.post(`/api/v1/admin/services`, newService)
               setServices([...services, response.data.data])
               setIsCreateServiceOpen(false)
          } catch (error) {
               alert(`message ${error}`)
          }
     }
     const handleUpdateService = async (serviceData) => {
          try {
               if (serviceData._action === 'delete') {
                    await api.delete(`/api/v1/admin/services/${serviceData._id}`)
                    setServices(services.filter((service) => service._id !== serviceData._id))
               } else {
                    const response = await api.put(`/api/v1/admin/services/${serviceData._id}`, serviceData)
                    setServices(services.map((service) => (service._id === serviceData._id ? response.data.data : service)))
               }
          } catch (error) {
               alert(`message ${error}`)
          }
     }
     return (
          <div className="p-4">
               <h1 className="text-2xl font-bold mb-6">Service Management</h1>
               <div className="flex justify-end mb-4">
                    <Button
                         className="bg-primary-color"
                         onClick={() => setIsCreateServiceOpen(true)}>
                         Create Service
                    </Button>
               </div>
               <Tabs
                    defaultValue="services"
                    className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                         <TabsTrigger value="services">Services</TabsTrigger>
                         <TabsTrigger
                              value="categories"
                              disabled={!selectedService}>
                              Categories
                         </TabsTrigger>
                         <TabsTrigger
                              value="subcategories"
                              disabled={!selectedCategory}>
                              SubCategories
                         </TabsTrigger>
                         <TabsTrigger
                              value="items"
                              disabled={!selectedSubCategory}>
                              Service Items
                         </TabsTrigger>
                    </TabsList>
                    <TabsContent value="services">
                         <ServiceList
                              services={services}
                              onSelectService={handleSelectService}
                              selectedService={selectedService}
                              onUpdateService={handleUpdateService}
                         />
                    </TabsContent>
                    <TabsContent value="categories">
                         <CategorySection
                              serviceId={selectedService?._id}
                              onSelectCategory={handleSelectCategory}
                              selectedCategory={selectedCategory}
                         />
                    </TabsContent>
                    <TabsContent value="subcategories">
                         <SubCategorySection
                              categoryId={selectedCategory?._id}
                              categoryType={selectedCategory?.type}
                              onSelectSubCategory={handleSelectSubCategory}
                              selectedSubCategory={selectedSubCategory}
                         />
                    </TabsContent>
                    <TabsContent value="items">
                         <ServiceItemSection
                              subCategoryId={selectedSubCategory?._id}
                              categoryType={selectedSubCategory?.categoryType}
                         />
                    </TabsContent>
               </Tabs>
               <ServiceForm
                    open={isCreateServiceOpen}
                    onClose={() => setIsCreateServiceOpen(false)}
                    onSubmit={handleCreateService}
               />
          </div>
     )
}
