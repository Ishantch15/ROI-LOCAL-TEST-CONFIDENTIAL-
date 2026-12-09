import { useState, useEffect } from 'react'

import { usePrice } from '@/context/PriceContext'
import toast from 'react-hot-toast'

import { useAuth } from '@/context/AuthContext'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import { Header } from '@/components/Header'
import { PricingTable } from '@/components/PricingTable'
import { MarketingCost } from '@/components/MarketingCost'

export default function Services() {
     // eslint-disable-next-line no-unused-vars
     const [editLoading, setEditLoading] = useState(false)
     // eslint-disable-next-line no-unused-vars
     const { setActivities, setCurrentService, updateFormData } = usePrice()
     const [servicesList, setServicesList] = useState([])
     const [currentServiceData, setCurrentServiceData] = useState(null)
     const [loading, setLoading] = useState(false)
     const [error, setError] = useState(null)
     const { api } = useAuth()

     useEffect(() => {
          const initializePage = async () => {
               try {
                    setLoading(true)

                    // 1. First, always fetch the services list
                    const servicesResponse = await api.get(`/api/v1/services`, {
                         skipAuthQueue: true
                    })
                    setServicesList(servicesResponse.data.data)

                    // 2. Check if we're in edit mode
                    const urlParams = new URLSearchParams(window.location.search)
                    const editParam = urlParams.get('edit')
                    const projectIdParam = urlParams.get('projectId')

                    if (editParam === 'true' && projectIdParam) {
                         // Edit mode: fetch project data
                         const projectResponse = await api.get(`/api/v1/projects/${projectIdParam}`)

                         if (projectResponse.data.success && projectResponse.data.data) {
                              const projectData = projectResponse.data.data

                              // REMOVED: Don't restore formData (websiteUrl, keywords, etc.)
                              // ONLY restore activities

                              if (projectData.selectedServices && projectData.selectedServices.length > 0) {
                                   const firstService = projectData.selectedServices[0]
                                   const firstServiceId = firstService.service._id

                                   const restoredActivities = {}

                                   projectData.selectedServices.forEach((selectedService) => {
                                        const serviceId = selectedService.service._id
                                        restoredActivities[serviceId] = {}

                                        if (selectedService.activityCategories) {
                                             selectedService.activityCategories.forEach((category) => {
                                                  category.subCategories?.forEach((subCategory) => {
                                                       subCategory.selectedItems?.forEach((item) => {
                                                            restoredActivities[serviceId][item.item._id] = {
                                                                 id: item.item._id,
                                                                 name: item.item.name,
                                                                 quantity: item.quantity,
                                                                 price: item.item.price,
                                                                 priceInInr: item.item.priceInInr || item.item.price * 80
                                                            }
                                                       })
                                                  })
                                             })
                                        }
                                   })

                                   setActivities(restoredActivities)
                                   setCurrentService(firstServiceId)
                                   fetchServiceData(firstServiceId)

                                   toast.success('Project loaded for editing')
                              }
                         }
                    } else {
                         // Normal mode: just load first service
                         if (servicesResponse.data.data.length > 0) {
                              fetchServiceData(servicesResponse.data.data[0]._id)
                         }
                    }
               } catch (error) {
                    setError(error)
                    toast.error('Failed to load data')
               } finally {
                    setLoading(false)
               }
          }

          initializePage()
     }, [api, setActivities, setCurrentService])
     const fetchServiceData = async (serviceId) => {
          try {
               setLoading(true)
               const response = await api.get(`/api/v1/services/${serviceId}`, {
                    skipAuthQueue: true
               })
               setCurrentServiceData(response.data.data)
          } catch (error) {
               setLoading(false)
               setError(error)
          }
     }

     const handleTabChange = (serviceId) => {
          fetchServiceData(serviceId)
     }

     if (loading) {
          return (
               <div className="flex justify-center items-center mt-16">
                    <DotLottieReact
                         src="https://lottie.host/3677256f-47a9-4097-90a7-63087c58dca6/AQHkMvta9A.lottie"
                         loop
                         autoplay
                         style={{ width: '500px', height: '500px' }}
                    />
               </div>
          )
     }

     if (error) {
          return <div>Error: {error.message}</div>
     }

     return (
          <div className="flex flex-col w-full">
               <Header
                    servicesList={servicesList}
                    onTabChange={handleTabChange}
               />

               {/* Mobile: Stack vertically, Desktop: Grid layout */}
               <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-4 p-4 lg:h-[calc(100vh-120px)]">
                    {/* PricingTable - Mobile: full width, Desktop: 8 cols */}
                    <div className="w-full lg:col-span-8 lg:h-full">
                         <PricingTable
                              data={currentServiceData}
                              heightMode="services"
                         />
                    </div>

                    {/* MarketingCost - Mobile: full width, Desktop: 4 cols */}
                    <div className="w-full lg:col-span-4 text-white lg:h-full">
                         <MarketingCost data={currentServiceData} />
                    </div>
               </div>
          </div>
     )
}
