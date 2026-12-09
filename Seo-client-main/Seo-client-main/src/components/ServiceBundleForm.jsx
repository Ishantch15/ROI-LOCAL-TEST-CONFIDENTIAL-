'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Save, X, Plus, Minus, ChevronsUpDown, Check, List, Type, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { formatBundleData } from '../utils/bundleFormatter'

// Bullet Points Input Component
const BulletPointsInput = ({ value = [], onChange, placeholder }) => {
     const [newPoint, setNewPoint] = useState('')

     const addBulletPoint = () => {
          if (newPoint.trim()) {
               onChange([...value, newPoint.trim()])
               setNewPoint('')
          }
     }

     const removeBulletPoint = (index) => {
          onChange(value.filter((_, i) => i !== index))
     }

     const updateBulletPoint = (index, newValue) => {
          const updated = [...value]
          updated[index] = newValue
          onChange(updated)
     }

     const handleKeyPress = (e) => {
          if (e.key === 'Enter') {
               e.preventDefault()
               addBulletPoint()
          }
     }

     return (
          <div className="space-y-3">
               <div className="flex gap-2">
                    <Input
                         value={newPoint}
                         onChange={(e) => setNewPoint(e.target.value)}
                         onKeyPress={handleKeyPress}
                         placeholder={placeholder || 'Add a bullet point...'}
                         className="flex-1"
                    />
                    <Button
                         type="button"
                         onClick={addBulletPoint}
                         size="sm"
                         disabled={!newPoint.trim()}
                         className="bg-orange-500 hover:bg-orange-600">
                         <Plus className="h-4 w-4" />
                    </Button>
               </div>

               {value.length > 0 && (
                    <div className="space-y-2">
                         {value.map((point, index) => (
                              <div
                                   key={index}
                                   className="flex gap-2 items-start">
                                   <span className="text-orange-500 mt-2">•</span>
                                   <Input
                                        value={point}
                                        onChange={(e) => updateBulletPoint(index, e.target.value)}
                                        className="flex-1"
                                   />
                                   <Button
                                        type="button"
                                        onClick={() => removeBulletPoint(index)}
                                        size="sm"
                                        variant="outline"
                                        className="text-red-500 hover:text-red-700">
                                        <X className="h-4 w-4" />
                                   </Button>
                              </div>
                         ))}
                    </div>
               )}
          </div>
     )
}

// Preview Component
const BulletPointsPreview = ({ points = [], regularDescription = '' }) => {
     if (!points.length && !regularDescription) {
          return <p className="text-gray-500 italic">No description added yet...</p>
     }

     return (
          <div className="space-y-2">
               {regularDescription && <p className="text-gray-700">{regularDescription}</p>}
               {points.length > 0 && (
                    <ul className="list-none space-y-1">
                         {points.map((point, index) => (
                              <li
                                   key={index}
                                   className="flex items-start gap-2">
                                   <span className="text-orange-500 mt-1">•</span>
                                   <span className="text-gray-700">{point}</span>
                              </li>
                         ))}
                    </ul>
               )}
          </div>
     )
}

export function ServiceBundleForm({ initialData, onSave, onCancel, isLoading }) {
     const [mainServices, setMainServices] = useState([])
     const [selectedService, setSelectedService] = useState(null)
     const [loadingServices, setLoadingServices] = useState(false)
     const [apiError, setApiError] = useState(null)
     const [activityCategories, setActivityCategories] = useState([])
     const [subCategories, setSubCategories] = useState([])

     const [selectedActivityCategory, setSelectedActivityCategory] = useState(null)
     // eslint-disable-next-line no-unused-vars
     const [defaultCategories, setDefaultCategories] = useState([])
     const { api } = useAuth()

     // Form validation
     const validateForm = (values) => {
          const errors = {}

          if (!values.name || values.name.length < 3) {
               errors.name = { message: 'Bundle name is required' }
          }

          // Check if either regular description or bullet points exist
          const hasDescription = values.description && values.description.length > 0
          const hasBulletPoints = values.bulletPoints && values.bulletPoints.length > 0

          if (!hasDescription && !hasBulletPoints) {
               errors.description = { message: 'Description or bullet points are required' }
          }

          if (!values.projectType) {
               errors.projectType = { message: 'Main service is required' }
          }

          if (values.services && values.services.length === 0) {
               errors.services = { message: 'Select at least one service' }
          }

          if (values.totalAmount <= 0) {
               errors.totalAmount = { message: 'Total amount must be greater than 0' }
          }

          if (values.totalAmountInInr <= 0) {
               errors.totalAmountInInr = { message: 'Total amount in INR must be greater than 0' }
          }

          return {
               values,
               errors
          }
     }

     const form = useForm({
          defaultValues: initialData || {
               name: '',
               description: '',
               bulletPoints: [], // New field for bullet points
               projectType: '',
               totalAmount: 0,
               totalAmountInInr: 0,
               services: [],
               defaultCategoryIds: []
          },
          resolver: (values) => {
               const result = validateForm(values)
               return {
                    values: result.values,
                    errors: result.errors
               }
          }
     })

     const selectedProjectType = form.watch('projectType')

     // Load main services
     useEffect(() => {
          const loadMainServices = async () => {
               setApiError(null)
               try {
                    const response = await api.get(`/api/v1/services`)
                    const servicesData = response.data.data || response.data
                    setMainServices(servicesData)
               } catch (error) {
                    setApiError(`Failed to load main services: ${error.message || error}`)
               }
          }
          loadMainServices()
     }, [api])

     // Handle initial data
     useEffect(() => {
          if (initialData) {
               const serviceId = initialData.services?.service?._id || initialData.services?.service

               if (serviceId) {
                    loadServiceDetails(serviceId)

                    const defaultCategoryIds = Array.isArray(initialData.services?.defaultCategories)
                         ? initialData.services.defaultCategories.map((cat) => (typeof cat === 'object' ? cat._id : cat))
                         : []

                    const services = extractServicesFromInitialData(initialData)

                    // Parse bullet points if they exist in description
                    const bulletPoints = initialData.bulletPoints || []

                    form.reset({
                         name: initialData.name || '',
                         description: initialData.description || '',
                         bulletPoints: bulletPoints,
                         projectType: serviceId,
                         totalAmount: initialData.totalAmount,
                         totalAmountInInr: initialData.totalAmountInInr,
                         defaultCategoryIds: defaultCategoryIds,
                         services: services,
                         _id: initialData._id
                    })
               }
          }
     }, [initialData, form])

     // Extract services from initial data
     const extractServicesFromInitialData = (data) => {
          const services = []

          if (data.services?.activityCategories && Array.isArray(data.services.activityCategories)) {
               data.services.activityCategories.forEach((activityCat) => {
                    const activityCategoryId = activityCat.category?._id || activityCat.category
                    const activityCategoryName = activityCat.category?.name || activityCat.categoryName || ''

                    if (activityCat.subCategories && Array.isArray(activityCat.subCategories)) {
                         activityCat.subCategories.forEach((subCat) => {
                              const subCategoryId = subCat.subCategory?._id || subCat.subCategory
                              const subCategoryName = subCat.subCategory?.name || subCat.subCategoryName || ''

                              if (subCat.selectedItems && Array.isArray(subCat.selectedItems)) {
                                   subCat.selectedItems.forEach((item) => {
                                        const itemId = item.item?._id || item.item
                                        const itemName = item.item?.name || item.itemName || ''

                                        services.push({
                                             _id: itemId,
                                             name: itemName || `Item ${itemId.substring(0, 5)}`,
                                             quantity: item.quantity || 1,
                                             subCategoryId: subCategoryId,
                                             subCategoryName: subCategoryName,
                                             activityCategoryId: activityCategoryId,
                                             activityCategoryName: activityCategoryName
                                        })
                                   })
                              }
                         })
                    }
               })
          }

          return services
     }

     // Load service details
     const loadServiceDetails = async (serviceId) => {
          if (!serviceId) return
          setLoadingServices(true)
          setApiError(null)

          try {
               const response = await api.get(`/api/v1/services/${serviceId}`)
               const serviceData = response.data.data || response.data

               setSelectedService(serviceData)

               if (serviceData.defaultCategory && Array.isArray(serviceData.defaultCategory)) {
                    setDefaultCategories(serviceData.defaultCategory)
                    form.setValue(
                         'defaultCategoryIds',
                         serviceData.defaultCategory.map((cat) => cat._id)
                    )
               }

               if (serviceData.activityCategory && Array.isArray(serviceData.activityCategory)) {
                    setActivityCategories(serviceData.activityCategory)

                    const allSubCategories = []
                    serviceData.activityCategory.forEach((category) => {
                         if (category.subCategory && Array.isArray(category.subCategory)) {
                              category.subCategory.forEach((subCat) => {
                                   allSubCategories.push({
                                        ...subCat,
                                        activityCategoryId: category._id,
                                        activityCategoryName: category.name
                                   })
                              })
                         }
                    })
                    setSubCategories(allSubCategories)

                    if (serviceData.activityCategory.length > 0 && !selectedActivityCategory) {
                         setSelectedActivityCategory(serviceData.activityCategory[0]._id)
                    }
               }

               if (!initialData) {
                    form.setValue('services', [])
               }
          } catch (error) {
               setApiError(`Failed to load service details: ${error.message || error}`)
          } finally {
               setLoadingServices(false)
          }
     }

     // Toggle service selection
     const toggleService = (service, checked) => {
          const currentServices = form.getValues('services') || []

          if (checked) {
               form.setValue('services', [
                    ...currentServices,
                    {
                         ...service,
                         quantity: 1
                    }
               ])
          } else {
               form.setValue(
                    'services',
                    currentServices.filter((s) => s._id !== service._id)
               )
          }
     }

     // Update service quantity
     const updateQuantity = (serviceId, change) => {
          const currentServices = form.getValues('services') || []
          const updated = currentServices.map((service) =>
               service._id === serviceId ? { ...service, quantity: Math.max(1, (service.quantity || 1) + change) } : service
          )
          form.setValue('services', updated)
     }

     // Check if service is selected
     const isServiceSelected = (serviceId) => {
          const currentServices = form.getValues('services') || []
          return currentServices.some((s) => s._id === serviceId)
     }

     // Get quantity for service
     const getServiceQuantity = (serviceId) => {
          const currentServices = form.getValues('services') || []
          const service = currentServices.find((s) => s._id === serviceId)
          return service ? service.quantity : 0
     }

     // Handle activity category selection
     const handleActivityCategorySelect = (categoryId) => {
          setSelectedActivityCategory(categoryId)
     }

     // Form submission
     const onSubmit = (data) => {
          const formattedData = formatBundleData(data)
          onSave(formattedData)
     }

     return (
          <Form {...form}>
               <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6">
                    {apiError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{apiError}</div>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField
                              control={form.control}
                              name="name"
                              render={({ field }) => (
                                   <FormItem>
                                        <FormLabel>Bundle Name</FormLabel>
                                        <FormControl>
                                             <Input
                                                  placeholder="Enter bundle name"
                                                  {...field}
                                             />
                                        </FormControl>
                                        <FormMessage />
                                   </FormItem>
                              )}
                         />

                         <FormField
                              control={form.control}
                              name="projectType"
                              render={({ field }) => (
                                   <FormItem className="flex flex-col">
                                        <FormLabel>Main Service</FormLabel>
                                        <Popover>
                                             <PopoverTrigger asChild>
                                                  <FormControl>
                                                       <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            className={cn('w-full justify-between', !field.value && 'text-muted-foreground')}>
                                                            {field.value
                                                                 ? mainServices.find((service) => service._id === field.value)?.name
                                                                 : 'Select main service'}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                       </Button>
                                                  </FormControl>
                                             </PopoverTrigger>
                                             <PopoverContent className="w-full p-0">
                                                  <Command>
                                                       <CommandInput placeholder="Search services..." />
                                                       <CommandList>
                                                            <CommandEmpty>No services found.</CommandEmpty>
                                                            <CommandGroup>
                                                                 {mainServices.map((service) => (
                                                                      <CommandItem
                                                                           value={service.name}
                                                                           key={service._id}
                                                                           onSelect={() => {
                                                                                form.setValue('projectType', service._id)
                                                                                loadServiceDetails(service._id)
                                                                           }}>
                                                                           <Check
                                                                                className={cn(
                                                                                     'mr-2 h-4 w-4',
                                                                                     service._id === field.value ? 'opacity-100' : 'opacity-0'
                                                                                )}
                                                                           />
                                                                           {service.name}
                                                                      </CommandItem>
                                                                 ))}
                                                            </CommandGroup>
                                                       </CommandList>
                                                  </Command>
                                             </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                   </FormItem>
                              )}
                         />
                    </div>

                    {/* Enhanced Description Section with Tabs */}
                    <div className="space-y-4">
                         <FormLabel>Description</FormLabel>
                         <Tabs
                              defaultValue="text"
                              className="w-full">
                              <TabsList className="grid w-full grid-cols-3">
                                   <TabsTrigger
                                        value="text"
                                        className="flex items-center gap-2">
                                        <Type className="h-4 w-4" />
                                        Text
                                   </TabsTrigger>
                                   <TabsTrigger
                                        value="bullets"
                                        className="flex items-center gap-2">
                                        <List className="h-4 w-4" />
                                        Bullet Points
                                   </TabsTrigger>
                                   <TabsTrigger
                                        value="preview"
                                        className="flex items-center gap-2">
                                        <Eye className="h-4 w-4" />
                                        Preview
                                   </TabsTrigger>
                              </TabsList>

                              <TabsContent value="text">
                                   <FormField
                                        control={form.control}
                                        name="description"
                                        render={({ field }) => (
                                             <FormItem>
                                                  <FormControl>
                                                       <Textarea
                                                            placeholder="Describe this service bundle in detail"
                                                            className="resize-none min-h-[120px]"
                                                            {...field}
                                                       />
                                                  </FormControl>
                                                  <FormDescription>Add a detailed text description of your service bundle</FormDescription>
                                             </FormItem>
                                        )}
                                   />
                              </TabsContent>

                              <TabsContent value="bullets">
                                   <FormField
                                        control={form.control}
                                        name="bulletPoints"
                                        render={({ field }) => (
                                             <FormItem>
                                                  <FormControl>
                                                       <BulletPointsInput
                                                            value={field.value || []}
                                                            onChange={field.onChange}
                                                            placeholder="Add key features or services..."
                                                       />
                                                  </FormControl>
                                                  <FormDescription>Add bullet points to highlight key features or services included</FormDescription>
                                             </FormItem>
                                        )}
                                   />
                              </TabsContent>

                              <TabsContent value="preview">
                                   <Card>
                                        <CardContent className="p-4">
                                             <BulletPointsPreview
                                                  regularDescription={form.watch('description')}
                                                  points={form.watch('bulletPoints')}
                                             />
                                        </CardContent>
                                   </Card>
                              </TabsContent>
                         </Tabs>
                         <FormMessage />
                    </div>

                    {/* Fixed Price Fields */}
                    <div className="flex gap-8">
                         <FormField
                              control={form.control}
                              name="totalAmount"
                              render={({ field }) => (
                                   <FormItem className="max-w-xs">
                                        <FormLabel>Bundle Price ($)</FormLabel>
                                        <FormControl>
                                             <Input
                                                  type="number"
                                                  {...field}
                                                  onChange={(e) => field.onChange(Number.parseFloat(e.target.value) || 0)}
                                                  value={field.value}
                                             />
                                        </FormControl>
                                        <FormDescription>Set your fixed bundle price in ($)</FormDescription>
                                        <FormMessage />
                                   </FormItem>
                              )}
                         />

                         <FormField
                              control={form.control}
                              name="totalAmountInInr"
                              render={({ field }) => (
                                   <FormItem className="max-w-xs">
                                        <FormLabel>Bundle Price (₹)</FormLabel>
                                        <FormControl>
                                             <Input
                                                  type="number"
                                                  {...field}
                                                  onChange={(e) => field.onChange(Number.parseFloat(e.target.value) || 0)}
                                                  value={field.value}
                                             />
                                        </FormControl>
                                        <FormDescription>Set your fixed bundle price in (₹)</FormDescription>
                                        <FormMessage />
                                   </FormItem>
                              )}
                         />
                    </div>

                    {/* Hidden field for default categories */}
                    <FormField
                         control={form.control}
                         name="defaultCategoryIds"
                         render={() => <div className="hidden"></div>}
                    />

                    <FormField
                         control={form.control}
                         name="services"
                         render={() => (
                              <FormItem>
                                   {loadingServices ? (
                                        <div className="flex items-center justify-center p-8">
                                             <p>Loading services...</p>
                                        </div>
                                   ) : !selectedService ? (
                                        <div className="flex items-center justify-center p-8">
                                             <p className="text-muted-foreground">
                                                  {selectedProjectType
                                                       ? 'No services available for the selected service'
                                                       : 'Please select a main service first'}
                                             </p>
                                        </div>
                                   ) : !activityCategories.length ? (
                                        <div className="flex items-center justify-center p-8">
                                             <p className="text-muted-foreground">This service has no activity categories available.</p>
                                        </div>
                                   ) : (
                                        <div className="space-y-6">
                                             {/* Activity Category Selection */}
                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                  <div>
                                                       <FormLabel>Activity Category</FormLabel>
                                                       <Popover>
                                                            <PopoverTrigger asChild>
                                                                 <Button
                                                                      variant="outline"
                                                                      role="combobox"
                                                                      className={cn(
                                                                           'w-full justify-between mt-2',
                                                                           !selectedActivityCategory && 'text-muted-foreground'
                                                                      )}>
                                                                      {selectedActivityCategory
                                                                           ? activityCategories.find((cat) => cat._id === selectedActivityCategory)
                                                                                  ?.name
                                                                           : 'Select activity category'}
                                                                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                                 </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-full p-0">
                                                                 <Command>
                                                                      <CommandInput placeholder="Search categories..." />
                                                                      <CommandList>
                                                                           <CommandEmpty>No categories found.</CommandEmpty>
                                                                           <CommandGroup>
                                                                                {activityCategories.map((category) => (
                                                                                     <CommandItem
                                                                                          value={category.name}
                                                                                          key={category._id}
                                                                                          onSelect={() => handleActivityCategorySelect(category._id)}>
                                                                                          <Check
                                                                                               className={cn(
                                                                                                    'mr-2 h-4 w-4',
                                                                                                    category._id === selectedActivityCategory
                                                                                                         ? 'opacity-100'
                                                                                                         : 'opacity-0'
                                                                                               )}
                                                                                          />
                                                                                          {category.name}
                                                                                     </CommandItem>
                                                                                ))}
                                                                           </CommandGroup>
                                                                      </CommandList>
                                                                 </Command>
                                                            </PopoverContent>
                                                       </Popover>
                                                  </div>
                                             </div>

                                             {/* Service Selection Table */}
                                             {selectedActivityCategory && (
                                                  <Card>
                                                       <CardContent className="p-4">
                                                            {subCategories
                                                                 .filter((subCat) => subCat.activityCategoryId === selectedActivityCategory)
                                                                 .map((subCategory) => (
                                                                      <div
                                                                           key={subCategory._id}
                                                                           className="mb-6">
                                                                           <h3 className="font-medium text-sm mb-2">{subCategory.name}</h3>
                                                                           <Table>
                                                                                <TableHeader>
                                                                                     <TableRow>
                                                                                          <TableHead className="w-[50px]">Select</TableHead>
                                                                                          <TableHead>Service</TableHead>
                                                                                          <TableHead className="w-[150px]">Quantity</TableHead>
                                                                                     </TableRow>
                                                                                </TableHeader>
                                                                                <TableBody>
                                                                                     {subCategory.services && Array.isArray(subCategory.services) ? (
                                                                                          subCategory.services.map((service) => (
                                                                                               <TableRow key={service._id}>
                                                                                                    <TableCell>
                                                                                                         <Checkbox
                                                                                                              checked={isServiceSelected(service._id)}
                                                                                                              onCheckedChange={(checked) =>
                                                                                                                   toggleService(
                                                                                                                        {
                                                                                                                             _id: service._id,
                                                                                                                             name: service.name,
                                                                                                                             subCategoryId:
                                                                                                                                  subCategory._id,
                                                                                                                             subCategoryName:
                                                                                                                                  subCategory.name,
                                                                                                                             activityCategoryId:
                                                                                                                                  selectedActivityCategory,
                                                                                                                             activityCategoryName:
                                                                                                                                  activityCategories.find(
                                                                                                                                       (cat) =>
                                                                                                                                            cat._id ===
                                                                                                                                            selectedActivityCategory
                                                                                                                                  )?.name
                                                                                                                        },
                                                                                                                        checked
                                                                                                                   )
                                                                                                              }
                                                                                                         />
                                                                                                    </TableCell>
                                                                                                    <TableCell>{service.name}</TableCell>
                                                                                                    <TableCell>
                                                                                                         {isServiceSelected(service._id) ? (
                                                                                                              <div className="flex items-center space-x-2">
                                                                                                                   <Button
                                                                                                                        type="button"
                                                                                                                        variant="outline"
                                                                                                                        size="icon"
                                                                                                                        className="h-8 w-8"
                                                                                                                        onClick={() =>
                                                                                                                             updateQuantity(
                                                                                                                                  service._id,
                                                                                                                                  -1
                                                                                                                             )
                                                                                                                        }>
                                                                                                                        <Minus className="h-4 w-4" />
                                                                                                                   </Button>
                                                                                                                   <Input
                                                                                                                        type="number"
                                                                                                                        className="w-16 h-8 text-center"
                                                                                                                        value={getServiceQuantity(
                                                                                                                             service._id
                                                                                                                        )}
                                                                                                                        onChange={(e) =>
                                                                                                                             updateQuantity(
                                                                                                                                  service._id,
                                                                                                                                  Number.parseInt(
                                                                                                                                       e.target.value
                                                                                                                                  ) -
                                                                                                                                       getServiceQuantity(
                                                                                                                                            service._id
                                                                                                                                       )
                                                                                                                             )
                                                                                                                        }
                                                                                                                   />
                                                                                                                   <Button
                                                                                                                        type="button"
                                                                                                                        variant="outline"
                                                                                                                        size="icon"
                                                                                                                        className="h-8 w-8"
                                                                                                                        onClick={() =>
                                                                                                                             updateQuantity(
                                                                                                                                  service._id,
                                                                                                                                  1
                                                                                                                             )
                                                                                                                        }>
                                                                                                                        <Plus className="h-4 w-4" />
                                                                                                                   </Button>
                                                                                                              </div>
                                                                                                         ) : (
                                                                                                              <span className="text-muted-foreground">
                                                                                                                   -
                                                                                                              </span>
                                                                                                         )}
                                                                                                    </TableCell>
                                                                                               </TableRow>
                                                                                          ))
                                                                                     ) : (
                                                                                          <TableRow>
                                                                                               <TableCell
                                                                                                    colSpan={3}
                                                                                                    className="text-center text-muted-foreground">
                                                                                                    No services available in this subcategory
                                                                                               </TableCell>
                                                                                          </TableRow>
                                                                                     )}
                                                                                </TableBody>
                                                                           </Table>
                                                                      </div>
                                                                 ))}
                                                       </CardContent>
                                                  </Card>
                                             )}
                                        </div>
                                   )}
                                   <FormMessage />
                              </FormItem>
                         )}
                    />

                    <div className="flex justify-end space-x-2">
                         <Button
                              type="button"
                              variant="outline"
                              onClick={onCancel}
                              disabled={isLoading}>
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                         </Button>
                         <Button
                              type="submit"
                              disabled={isLoading}
                              className="bg-orange-500 hover:bg-orange-600 rounded-full">
                              <Save className="h-4 w-4 mr-2" />
                              {initialData?._id ? 'Update Bundle' : 'Create Bundle'}
                         </Button>
                    </div>
               </form>
          </Form>
     )
}
