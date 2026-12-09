'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ChevronDown, ChevronUp, Pencil, Trash2, Plus } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'

export function ServiceBundleList({ bundles, isLoading, onEdit, onDelete, onCreateNew }) {
     const [expandedBundle, setExpandedBundle] = useState(null)
     const [deletingId, setDeletingId] = useState(null)

     const toggleExpand = (bundleId) => {
          setExpandedBundle(expandedBundle === bundleId ? null : bundleId)
     }

     const handleDelete = async (bundle) => {
          setDeletingId(bundle._id)
          try {
               await onDelete(bundle._id)
          } finally {
               setDeletingId(null)
               // Close expanded view if deleting the expanded bundle
               if (expandedBundle === bundle._id) {
                    setExpandedBundle(null)
               }
          }
     }

     // Function to get services grouped by subcategory
     const getBundleServices = (bundle) => {
          const servicesBySubcategoryMap = new Map()

          if (bundle.services?.activityCategories && Array.isArray(bundle.services.activityCategories)) {
               bundle.services.activityCategories.forEach((activityCategory) => {
                    if (activityCategory.subCategories && Array.isArray(activityCategory.subCategories)) {
                         activityCategory.subCategories.forEach((subCategory) => {
                              const subcategoryName = subCategory.subCategory?.name || 'Unknown Subcategory'
                              const subcategoryId = subCategory.subCategory?._id || `unknown-${Date.now()}`

                              // Get or create subcategory group
                              if (!servicesBySubcategoryMap.has(subcategoryId)) {
                                   servicesBySubcategoryMap.set(subcategoryId, {
                                        id: subcategoryId,
                                        name: subcategoryName,
                                        services: []
                                   })
                              }

                              // Add services from this subcategory
                              if (subCategory.selectedItems && Array.isArray(subCategory.selectedItems)) {
                                   const subcategoryGroup = servicesBySubcategoryMap.get(subcategoryId)

                                   subCategory.selectedItems.forEach((selectedItem) => {
                                        // Check if service already exists to avoid duplicates
                                        const existingService = subcategoryGroup.services.find((s) => s.id === selectedItem.item?._id)

                                        if (!existingService && selectedItem.item) {
                                             subcategoryGroup.services.push({
                                                  id: selectedItem.item._id,
                                                  name: selectedItem.item.name || 'Unknown Service',
                                                  quantity: selectedItem.quantity || 1,
                                                  description: selectedItem.item.description,
                                                  price: selectedItem.item.price
                                             })
                                        }
                                   })
                              }
                         })
                    }
               })
          }

          // Convert map to array and filter out empty subcategories
          return Array.from(servicesBySubcategoryMap.values()).filter((subcategory) => subcategory.services.length > 0)
     }

     // Loading skeleton component
     const LoadingSkeleton = () => (
          <div className="space-y-4">
               {[1, 2, 3].map((i) => (
                    <Card
                         key={i}
                         className="bg-gray-300 rounded-2xl overflow-hidden">
                         <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                   <div className="flex-1">
                                        <Skeleton className="h-6 w-48 mb-2" />
                                        <Skeleton className="h-4 w-64 mb-3" />
                                        <Skeleton className="h-6 w-24" />
                                   </div>
                                   <div className="flex items-center space-x-2">
                                        <Skeleton className="h-6 w-16" />
                                        <Skeleton className="h-8 w-8" />
                                        <Skeleton className="h-8 w-8" />
                                   </div>
                              </div>
                         </CardHeader>
                    </Card>
               ))}
          </div>
     )

     if (isLoading) {
          return (
               <div className="space-y-6">
                    <div className="flex justify-between items-center">
                         <h2 className="text-xl font-semibold">Manage Service Bundles</h2>
                         <Button disabled>
                              <Plus className="h-4 w-4 mr-2" />
                              Create New Bundle
                         </Button>
                    </div>
                    <LoadingSkeleton />
               </div>
          )
     }

     return (
          <div className="space-y-6">
               {/* Header with create button */}
               <div className="flex justify-between items-center">
                    <div>
                         <h2 className="text-xl font-semibold">Manage Service Bundles</h2>
                         <p className="text-sm text-muted-foreground mt-1">
                              {bundles.length} {bundles.length === 1 ? 'bundle' : 'bundles'} configured
                         </p>
                    </div>
                    {onCreateNew && (
                         <Button
                              onClick={onCreateNew}
                              className="bg-orange-600 hover:bg-orange-700"
                              disabled={isLoading}>
                              <Plus className="h-4 w-4 mr-2" />
                              Create New Bundle
                         </Button>
                    )}
               </div>

               {/* Bundle list */}
               <div className="space-y-4">
                    {bundles.length === 0 ? (
                         <div className="flex flex-col items-center justify-center p-12 space-y-4">
                              <p className="text-muted-foreground text-center">No service bundles found.</p>
                              {onCreateNew && (
                                   <Button
                                        onClick={onCreateNew}
                                        disabled={isLoading}>
                                        Create Your First Bundle
                                   </Button>
                              )}
                         </div>
                    ) : (
                         bundles.map((bundle) => (
                              <Card
                                   key={bundle._id}
                                   className="bg-gray-300 rounded-2xl overflow-hidden">
                                   <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                             <div className="flex-1 min-w-0">
                                                  <CardTitle className="mb-2 truncate">{bundle.name}</CardTitle>
                                                  {bundle.description && <CardDescription className="mb-3">{bundle.description}</CardDescription>}
                                                  <div className="flex flex-wrap gap-2">
                                                       <Badge
                                                            variant="outline"
                                                            className="border text-sm border-black">
                                                            {bundle.projectTypeName || bundle.services?.service?.name || 'Unknown Service'}
                                                       </Badge>
                                                       {bundle.totalAmountInInr && (
                                                            <Badge
                                                                 variant="outline"
                                                                 className="border text-sm border-black">
                                                                 ₹{bundle.totalAmountInInr?.toLocaleString('en-IN') || '0'}
                                                            </Badge>
                                                       )}
                                                  </div>
                                             </div>
                                             <div className="flex items-center space-x-2 ml-4">
                                                  <Badge
                                                       variant="outline"
                                                       className="border border-black text-sm whitespace-nowrap">
                                                       ${bundle.totalAmount?.toFixed(2) || '0.00'}
                                                  </Badge>
                                                  <Button
                                                       variant="ghost"
                                                       size="icon"
                                                       onClick={() => toggleExpand(bundle._id)}
                                                       disabled={deletingId === bundle._id}>
                                                       {expandedBundle === bundle._id ? (
                                                            <ChevronUp className="h-6 w-6" />
                                                       ) : (
                                                            <ChevronDown className="h-6 w-6" />
                                                       )}
                                                  </Button>
                                                  <Button
                                                       variant="ghost"
                                                       size="icon"
                                                       onClick={() => onEdit && onEdit(bundle)}
                                                       disabled={deletingId === bundle._id}>
                                                       <Pencil className="h-4 w-4" />
                                                       <span className="sr-only">Edit</span>
                                                  </Button>
                                                  {onDelete && (
                                                       <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                 <Button
                                                                      variant="ghost"
                                                                      size="icon"
                                                                      disabled={deletingId === bundle._id}
                                                                      className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                                                      <Trash2 className="h-4 w-4" />
                                                                      <span className="sr-only">Delete</span>
                                                                 </Button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                 <AlertDialogHeader>
                                                                      <AlertDialogTitle>Delete Service Bundle</AlertDialogTitle>
                                                                      <AlertDialogDescription>
                                                                           Are you sure you want to delete &quot;{bundle.name}&quot;? This action
                                                                           cannot be undone.
                                                                      </AlertDialogDescription>
                                                                 </AlertDialogHeader>
                                                                 <AlertDialogFooter>
                                                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                      <AlertDialogAction
                                                                           onClick={() => handleDelete(bundle)}
                                                                           className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                                           disabled={deletingId === bundle._id}>
                                                                           {deletingId === bundle._id ? 'Deleting...' : 'Delete'}
                                                                      </AlertDialogAction>
                                                                 </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                       </AlertDialog>
                                                  )}
                                             </div>
                                        </div>
                                   </CardHeader>

                                   {expandedBundle === bundle._id && (
                                        <CardContent>
                                             {getBundleServices(bundle).length === 0 ? (
                                                  <p className="text-muted-foreground text-center py-4">No services configured in this bundle.</p>
                                             ) : (
                                                  <div className="space-y-6">
                                                       {getBundleServices(bundle).map((subcategory, index) => (
                                                            <div
                                                                 key={subcategory.id || index}
                                                                 className="space-y-2">
                                                                 <h3 className="font-medium text-sm text-foreground/80">{subcategory.name}</h3>
                                                                 <div className="bg-background/50 rounded-lg overflow-hidden">
                                                                      <Table>
                                                                           <TableHeader>
                                                                                <TableRow className="hover:bg-transparent border-border/50">
                                                                                     <TableHead className="font-medium">Service</TableHead>
                                                                                     <TableHead className="w-20 text-right font-medium">
                                                                                          Quantity
                                                                                     </TableHead>
                                                                                     {subcategory.services.some((s) => s.price) && (
                                                                                          <TableHead className="w-24 text-right font-medium">
                                                                                               Price
                                                                                          </TableHead>
                                                                                     )}
                                                                                </TableRow>
                                                                           </TableHeader>
                                                                           <TableBody>
                                                                                {subcategory.services.map((service, serviceIndex) => (
                                                                                     <TableRow
                                                                                          key={service.id || serviceIndex}
                                                                                          className="hover:bg-background/30">
                                                                                          <TableCell className="py-2">
                                                                                               <div>
                                                                                                    <div className="font-medium text-sm">
                                                                                                         {service.name}
                                                                                                    </div>
                                                                                                    {service.description && (
                                                                                                         <div className="text-xs text-muted-foreground mt-1">
                                                                                                              {service.description}
                                                                                                         </div>
                                                                                                    )}
                                                                                               </div>
                                                                                          </TableCell>
                                                                                          <TableCell className="text-right py-2">
                                                                                               <Badge
                                                                                                    variant="secondary"
                                                                                                    className="text-xs">
                                                                                                    {service.quantity}
                                                                                               </Badge>
                                                                                          </TableCell>
                                                                                          {subcategory.services.some((s) => s.price) && (
                                                                                               <TableCell className="text-right py-2">
                                                                                                    {service.price ? (
                                                                                                         <span className="text-sm font-medium">
                                                                                                              ${service.price.toFixed(2)}
                                                                                                         </span>
                                                                                                    ) : (
                                                                                                         <span className="text-xs text-muted-foreground">
                                                                                                              -
                                                                                                         </span>
                                                                                                    )}
                                                                                               </TableCell>
                                                                                          )}
                                                                                     </TableRow>
                                                                                ))}
                                                                           </TableBody>
                                                                      </Table>
                                                                 </div>
                                                            </div>
                                                       ))}

                                                       {/* Bundle metadata */}
                                                       <div className="pt-4 border-t border-border/50">
                                                            <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                                                                 {bundle.createdAt && (
                                                                      <div>
                                                                           <span className="font-medium">Created:</span>{' '}
                                                                           {new Date(bundle.createdAt).toLocaleDateString()}
                                                                      </div>
                                                                 )}
                                                                 {bundle.updatedAt && bundle.updatedAt !== bundle.createdAt && (
                                                                      <div>
                                                                           <span className="font-medium">Updated:</span>{' '}
                                                                           {new Date(bundle.updatedAt).toLocaleDateString()}
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       </div>
                                                  </div>
                                             )}
                                        </CardContent>
                                   )}
                              </Card>
                         ))
                    )}
               </div>
          </div>
     )
}
