'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

import { ServiceBundleForm } from './ServiceBundleForm'
import { ServiceBundleList } from './ServiceBundleList'
import { useAuth } from '@/context/AuthContext'

export function ServiceBundleManager() {
     const [bundles, setBundles] = useState([])
     const [isLoading, setIsLoading] = useState(false)
     const [isCreating, setIsCreating] = useState(false)
     const [editingBundle, setEditingBundle] = useState(null)
     const [availableProjects, setAvailableProjects] = useState([])
     const { api } = useAuth()

     // Function to load bundles from the API
     const loadBundles = async () => {
          try {
               const bundlesResponse = await api.get(`/api/v1/admin/pre-configured-services`)

               const bundlesData = bundlesResponse.data.data || bundlesResponse.data

               // Handle both single bundle (legacy) and multiple bundles
               let bundlesArray = []
               if (Array.isArray(bundlesData)) {
                    bundlesArray = bundlesData
               } else if (bundlesData && typeof bundlesData === 'object') {
                    bundlesArray = [bundlesData]
               }

               // Enhance bundles with project names
               const enhancedBundles = bundlesArray.map((bundle) => ({
                    ...bundle,
                    projectTypeName:
                         availableProjects.find((p) => p._id === bundle.services?.service?._id)?.name ||
                         bundle.services?.service?.name ||
                         'Unknown Project'
               }))

               setBundles(enhancedBundles)
          } catch (error) {
               if (error.response?.status === 404) {
                    setBundles([]) // No bundles found
               } else {
                    throw error // Re-throw to be handled by caller
               }
          }
     }

     // Load projects and bundles on component mount
     useEffect(() => {
          const loadData = async () => {
               setIsLoading(true)

               try {
                    // Load projects first
                    const projectsResponse = await api.get(`/api/v1/services`)
                    const projectsData = projectsResponse.data.data || projectsResponse.data
                    setAvailableProjects(Array.isArray(projectsData) ? projectsData : [])

                    // Then load bundles
                    await loadBundles()
               } catch (error) {
                    const errorMessage = error.response?.data?.message || 'Failed to load data'
                    toast.error(errorMessage)
               } finally {
                    setIsLoading(false)
               }
          }

          loadData()
     }, [])

     // Update bundles when projects are loaded (for enhanced project names)
     useEffect(() => {
          if (availableProjects.length > 0 && bundles.length > 0) {
               const enhancedBundles = bundles.map((bundle) => ({
                    ...bundle,
                    projectTypeName:
                         availableProjects.find((p) => p._id === bundle.services?.service?._id)?.name ||
                         bundle.services?.service?.name ||
                         'Unknown Project'
               }))
               setBundles(enhancedBundles)
          }
     }, [availableProjects])

     const handleSaveBundle = async (bundleData) => {
          setIsLoading(true)

          try {
               let response

               if (editingBundle && editingBundle._id) {
                    // Update existing bundle
                    response = await api.put(`/api/v1/admin/pre-configured-services/${editingBundle._id}`, bundleData)
               } else {
                    response = await api.post(`/api/v1/admin/pre-configured-services`, bundleData)
               }

               // Refresh the bundles list
               await loadBundles()

               // Show success message from backend
               const successMessage = response.data?.message || 'Operation completed successfully'
               toast.success(successMessage)

               // Reset UI state
               setIsCreating(false)
               setEditingBundle(null)
          } catch (error) {
               const errorMessage = error.response?.data?.message || 'Failed to save service bundle'
               toast.error(errorMessage)
          } finally {
               setIsLoading(false)
          }
     }

     const handleEditBundle = (bundle) => {
          setEditingBundle(bundle)
          setIsCreating(true)
     }

     const handleDeleteBundle = async (bundleId) => {
          setIsLoading(true)

          try {
               const response = await api.delete(`/api/v1/admin/pre-configured-services/${bundleId}`)

               // Refresh the bundles list
               await loadBundles()

               // Show success message from backend
               const successMessage = response.data?.message || 'Service bundle deleted successfully'
               toast.success(successMessage)
          } catch (error) {
               const errorMessage = error.response?.data?.message || 'Failed to delete service bundle'
               toast.error(errorMessage)
          } finally {
               setIsLoading(false)
          }
     }

     const handleCancelEdit = () => {
          setIsCreating(false)
          setEditingBundle(null)
     }

     const handleCreateNew = () => {
          setIsCreating(true)
          setEditingBundle(null)
     }

     return (
          <div className="space-y-6">
               {isCreating ? (
                    <div className="bg-card rounded-lg border shadow-sm p-6">
                         <h2 className="text-xl font-semibold mb-4">{editingBundle ? 'Edit Service Bundle' : 'Create New Service Bundle'}</h2>
                         <ServiceBundleForm
                              initialData={editingBundle}
                              onSave={handleSaveBundle}
                              onCancel={handleCancelEdit}
                              isLoading={isLoading}
                              availableProjects={availableProjects}
                         />
                    </div>
               ) : (
                    <ServiceBundleList
                         bundles={bundles}
                         onEdit={handleEditBundle}
                         onDelete={handleDeleteBundle}
                         isLoading={isLoading}
                         onCreateNew={handleCreateNew}
                    />
               )}
          </div>
     )
}
