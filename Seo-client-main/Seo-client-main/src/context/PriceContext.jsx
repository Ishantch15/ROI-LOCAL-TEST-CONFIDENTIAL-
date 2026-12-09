/* eslint-disable react-refresh/only-export-components */
'use client'

import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

const PriceContext = createContext(undefined)

export function PriceProvider({ children }) {
     const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL
     const navigate = useNavigate()
     const { toast } = useToast()

     const [isLoading, setIsLoading] = useState(true)
     const [servicesList, setServicesList] = useState([])
     const [currentServiceData, setCurrentServiceData] = useState(null)
     const [services, setServices] = useState({})
     const [servicesData, setServicesData] = useState({})
     const [currentService, setCurrentService] = useState('')
     const [calculatedTotalPrice, setCalculatedTotalPrice] = useState(0)
     const { api } = useAuth()

     const [preConfiguredServicesList, setPreConfiguredServicesList] = useState([])

     const [activities, setActivities] = useState(() => {
          if (typeof window !== 'undefined') {
               const savedActivities = localStorage.getItem('activities')
               return savedActivities ? JSON.parse(savedActivities) : {}
          }
          return {}
     })

     const [selectedBillingCycle, setSelectedBillingCycle] = useState('MONTHLY')
     const [discounts, setDiscounts] = useState([])
     const [appliedCoupon, setAppliedCoupon] = useState(null)

     const [formData, setFormData] = useState(() => {
          if (typeof window !== 'undefined') {
               const savedFormData = localStorage.getItem('formData')
               if (savedFormData) {
                    return JSON.parse(savedFormData)
               }
          }
          return {
               websiteUrl: '',
               focusKeywords: [],
               targetLocations: [],
               competitorWebsites: [],
               isGoogleAnalyticsInstalled: false,
               hasDoneSeoBefore: false,
               billingCycle: 'MONTHLY',
               selectedServices: [],
               couponCode: '',
               wantTrial: false,
               isPreConfigured: false,
               currency: 'USD',
               preConfiguredService: null,
               preConfiguredActivities: null,
               preConfiguredServicePrice: null,
               hasSubscription: false
          }
     })

     const findSelectedPreConfiguredService = useCallback(
          (servicesArray) => {
               if (!Array.isArray(servicesArray) || !formData.preConfiguredService) {
                    return null
               }
               return servicesArray.find((service) => service._id === formData.preConfiguredService)
          },
          [formData.preConfiguredService]
     )

     useEffect(() => {
          const fetchDiscounts = async () => {
               try {
                    const response = await api.get(`/api/v1/discounts`, {
                         skipAuthQueue: true
                    })
                    if (response.data.success) {
                         setDiscounts(response.data.data)
                    }
               } catch (error) {
                    toast({
                         title: 'Error',
                         description: `Failed to load discounts: ${error.message}`,
                         variant: 'destructive'
                    })
               }
          }
          fetchDiscounts()
     }, [baseUrl, toast])

     const updateFormData = useCallback((key, value) => {
          setFormData((prev) => {
               const updated = { ...prev, [key]: value }
               if (typeof window !== 'undefined') {
                    localStorage.setItem('formData', JSON.stringify(updated))
               }
               return updated
          })
     }, [])

     useEffect(() => {
          updateFormData('billingCycle', selectedBillingCycle)
     }, [selectedBillingCycle, updateFormData])

     useEffect(() => {
          const fetchServicesList = async () => {
               setIsLoading(true)
               try {
                    const response = await api.get(`/api/v1/services`, {
                         skipAuthQueue: true
                    })
                    setServicesList(response.data.data)

                    if (response.data.data.length > 0) {
                         const firstService = response.data.data[0]
                         setCurrentService(firstService._id)

                         const isInr = formData.currency === 'INR'

                         const basePrice =
                              firstService.defaultCategory?.reduce((sum, category) => {
                                   return sum + (isInr ? category?.totalPriceInInr || 0 : category?.totalPrice || 0)
                              }, 0) || 0

                         setServices((prev) => ({
                              ...prev,
                              [firstService._id]: {
                                   selected: true,
                                   basePrice: basePrice,
                                   permanent: true
                              }
                         }))
                         fetchServiceData(firstService._id)
                    }
               } catch (error) {
                    toast({
                         title: 'Error',
                         description: `Failed to load services: ${error.message}`,
                         variant: 'destructive'
                    })
               } finally {
                    setIsLoading(false)
               }
          }

          fetchServicesList()
     }, [baseUrl, toast, formData.currency])

     useEffect(() => {
          const fetchPreConfiguredServices = async () => {
               try {
                    const response = await api.get(`/api/v1/pre-configured-services`, {
                         skipAuthQueue: true
                    })
                    if (response.data.success && response.data.data) {
                         const servicesArray = Array.isArray(response.data.data) ? response.data.data : [response.data.data]
                         setPreConfiguredServicesList(servicesArray)
                    }
               } catch {
                    setPreConfiguredServicesList([])
               }
          }

          fetchPreConfiguredServices()
     }, [baseUrl])

     useEffect(() => {
          const loadPreConfiguredService = async () => {
               if (formData.isPreConfigured && formData.preConfiguredService) {
                    try {
                         let selectedService = findSelectedPreConfiguredService(preConfiguredServicesList)

                         if (!selectedService && preConfiguredServicesList.length === 0) {
                              const response = await api.get(`/api/v1/pre-configured-services`, {
                                   skipAuthQueue: true
                              })
                              if (response.data.success && response.data.data) {
                                   const servicesArray = Array.isArray(response.data.data) ? response.data.data : [response.data.data]
                                   setPreConfiguredServicesList(servicesArray)
                                   selectedService = servicesArray.find((service) => service._id === formData.preConfiguredService)
                              }
                         }

                         if (selectedService) {
                              const isInr = formData.currency === 'INR'

                              if (!formData.preConfiguredServicePrice) {
                                   updateFormData('preConfiguredServicePrice', isInr ? selectedService.totalAmountInInr : selectedService.totalAmount)
                              }

                              const preConfiguredActivities = {}

                              if (selectedService.services?.activityCategories) {
                                   const serviceId = selectedService.services.service?._id || formData.preConfiguredService
                                   preConfiguredActivities[serviceId] = {}

                                   selectedService.services.activityCategories.forEach((category) => {
                                        category.subCategories?.forEach((subCategory) => {
                                             subCategory.selectedItems?.forEach((item) => {
                                                  preConfiguredActivities[serviceId][item.item._id] = {
                                                       id: item.item._id,
                                                       name: item.item.name,
                                                       quantity: item.quantity,
                                                       price: item.item.price,
                                                       priceInInr: item.item.priceInInr,
                                                       isLocked: true
                                                  }
                                             })
                                        })
                                   })
                              }

                              if (Object.keys(preConfiguredActivities).length > 0) {
                                   updateFormData('preConfiguredActivities', preConfiguredActivities)
                                   setActivities(preConfiguredActivities)

                                   if (selectedService.services?.service?._id) {
                                        setCurrentService(selectedService.services.service._id)
                                   }
                              }
                         } else {
                              toast({
                                   title: 'Error',
                                   description: 'Selected pre-configured service not found',
                                   variant: 'destructive'
                              })
                         }
                    } catch (error) {
                         toast({
                              title: 'Error',
                              description: `Failed to load pre-configured service: ${error.message}`,
                              variant: 'destructive'
                         })
                    }
               }
          }

          loadPreConfiguredService()
     }, [
          formData.isPreConfigured,
          formData.preConfiguredService,
          formData.currency,
          baseUrl,
          updateFormData,
          toast,
          preConfiguredServicesList,
          findSelectedPreConfiguredService
     ])

     useEffect(() => {
          if (currentService) {
               fetchServiceData(currentService)
          }
     }, [currentService, formData.currency])

     const fetchServiceData = async (serviceId) => {
          try {
               const response = await api.get(`/api/v1/services/${serviceId}`, {
                    skipAuthQueue: true
               })
               const serviceData = response.data.data
               const isInr = formData.currency === 'INR'

               setServicesData((prev) => ({
                    ...prev,
                    [serviceId]: serviceData
               }))

               const basePrice =
                    serviceData.defaultCategory?.reduce((sum, category) => {
                         return sum + (isInr ? category?.totalPriceInInr || 0 : category?.totalPrice || 0)
                    }, 0) || 0

               setServices((prev) => ({
                    ...prev,
                    [serviceId]: {
                         ...prev[serviceId],
                         basePrice: basePrice
                    }
               }))

               if (currentService === serviceId) {
                    setCurrentServiceData(serviceData)
               }
          } catch (error) {
               toast({
                    title: 'Error',
                    description: `Failed to load service data: ${error.message}`,
                    variant: 'destructive'
               })
          }
     }

     const updateActivity = useCallback(
          (id, quantity, service, name, price, priceInInr) => {
               if (formData.isPreConfigured) {
                    toast({
                         title: 'Cannot Modify',
                         description: 'Pre-configured plan activities cannot be modified.',
                         variant: 'destructive'
                    })
                    return
               }

               setActivities((prev) => {
                    const prevQuantity = prev[service]?.[id]?.quantity || 0
                    const newQuantity = Math.max(0, quantity)

                    if (newQuantity > prevQuantity) {
                         toast({
                              title: 'Item Added',
                              description: `Added ${name} to ${service}`
                         })
                    } else if (newQuantity < prevQuantity && prevQuantity > 0) {
                         toast({
                              title: 'Item Removed',
                              description: `Removed ${name} from ${service}`,
                              variant: 'destructive'
                         })
                    }

                    const newActivities = {
                         ...prev,
                         [service]: {
                              ...prev[service],
                              [id]: { quantity: newQuantity, name, price, priceInInr }
                         }
                    }

                    if (typeof window !== 'undefined') {
                         localStorage.setItem('activities', JSON.stringify(newActivities))
                    }
                    return newActivities
               })
          },
          [toast, formData.isPreConfigured]
     )

     const removeActivities = useCallback(
          (serviceId) => {
               if (formData.isPreConfigured) {
                    toast({
                         title: 'Cannot Modify',
                         description: 'Pre-configured plan activities cannot be removed.',
                         variant: 'destructive'
                    })
                    return
               }

               setActivities((prev) => {
                    const newActivities = { ...prev }
                    if (serviceId) {
                         delete newActivities[serviceId]
                    } else {
                         Object.keys(newActivities).forEach((key) => delete newActivities[key])
                    }

                    if (typeof window !== 'undefined') {
                         localStorage.setItem('activities', JSON.stringify(newActivities))
                    }

                    return newActivities
               })

               toast({
                    title: 'Activities Removed',
                    description: serviceId ? `Activities for service ${serviceId} have been removed.` : 'All activities have been removed.',
                    variant: 'destructive'
               })
          },
          [toast, formData.isPreConfigured]
     )

     const clearFormData = useCallback(() => {
          const defaultFormData = {
               websiteUrl: '',
               focusKeywords: [],
               targetLocations: [],
               competitorWebsites: [],
               isGoogleAnalyticsInstalled: false,
               hasDoneSeoBefore: false,
               billingCycle: 'MONTHLY',
               selectedServices: [],
               couponCode: '',
               wantTrial: false,
               currency: 'USD',
               isPreConfigured: false,
               preConfiguredService: null,
               preConfiguredActivities: null,
               preConfiguredServicePrice: null,
               hasSubscription: false
          }

          setFormData(defaultFormData)

          if (typeof window !== 'undefined') {
               localStorage.removeItem('formData')
          }

          toast({
               title: 'Form Data Cleared',
               description: 'All form data has been reset.'
          })
     }, [toast])

     const handleNavigateServices = useCallback(() => {
          navigate('/services')
     }, [navigate])

     const calculateServiceCost = useCallback(
          (service) => {
               const isInr = formData.currency === 'INR'

               if (formData.isPreConfigured && formData.preConfiguredService) {
                    const selectedService = findSelectedPreConfiguredService(preConfiguredServicesList)
                    if (selectedService) {
                         return isInr ? selectedService.totalAmountInInr || 0 : selectedService.totalAmount || 0
                    }

                    if (formData.preConfiguredServicePrice) {
                         return formData.preConfiguredServicePrice
                    }
               }

               const serviceActivities = activities[service] || {}
               const hasItems = Object.values(serviceActivities).some((activity) => activity.quantity > 0)

               if (!hasItems) return 0

               const activityCost = Object.values(serviceActivities).reduce((sum, activity) => {
                    const price = isInr ? activity.priceInInr || 0 : activity.price || 0
                    return sum + (activity.quantity || 0) * price
               }, 0)

               const basePrice = services[service]?.basePrice || 0
               return basePrice + activityCost
          },
          [
               activities,
               services,
               formData.isPreConfigured,
               formData.preConfiguredService,
               formData.preConfiguredServicePrice,
               preConfiguredServicesList,
               formData.currency,
               findSelectedPreConfiguredService
          ]
     )

     const calculateFinalPrice = useCallback(
          (basePrice) => {
               let finalPrice = basePrice

               const planDiscount = discounts.find((d) => d.type === selectedBillingCycle)
               if (planDiscount) {
                    finalPrice *= 1 - planDiscount.discountPercentage / 100
               }

               if (appliedCoupon && selectedBillingCycle === 'MONTHLY') {
                    finalPrice *= 1 - appliedCoupon.discountPercentage / 100
               }

               return finalPrice
          },
          [selectedBillingCycle, appliedCoupon, discounts]
     )

     const getTotalPrice = useCallback(() => {
          const isInr = formData.currency === 'INR'

          if (formData.isPreConfigured && formData.preConfiguredService) {
               const selectedService = findSelectedPreConfiguredService(preConfiguredServicesList)
               if (selectedService) {
                    return isInr ? selectedService.totalAmountInInr || 0 : selectedService.totalAmount || 0
               }

               if (formData.preConfiguredServicePrice) {
                    return formData.preConfiguredServicePrice
               }
          }

          const baseTotal = Object.keys(services)
               .filter((service) => services[service]?.selected)
               .reduce((sum, service) => sum + calculateServiceCost(service), 0)

          return baseTotal
     }, [
          services,
          calculateServiceCost,
          formData.isPreConfigured,
          formData.preConfiguredService,
          formData.preConfiguredServicePrice,
          preConfiguredServicesList,
          formData.currency,
          findSelectedPreConfiguredService
     ])

     const validateCoupon = async (code) => {
          if (!code) return false

          try {
               const response = await api.get(`/api/v1/coupons/validate/${code}`, {
                    skipAuthQueue: true
               })
               const couponData = response.data.data

               if (couponData && couponData.isActive) {
                    const validUntil = new Date(couponData.validUntil)
                    if (validUntil > new Date()) {
                         setAppliedCoupon(couponData)
                         updateFormData('couponCode', code)
                         toast({
                              title: 'Success',
                              description: `Coupon applied successfully! ${couponData.discountPercentage}% discount`
                         })
                         return true
                    }
               }
               throw new Error('Invalid or expired coupon')
          } catch (error) {
               toast({
                    title: 'Error',
                    description: error.response?.data?.message || 'Invalid coupon code',
                    variant: 'destructive'
               })
               setAppliedCoupon(null)
               updateFormData('couponCode', '')
               return false
          }
     }

     const toggleService = useCallback(
          (serviceId) => {
               if (formData.isPreConfigured) {
                    toast({
                         title: 'Cannot Modify',
                         description: 'Pre-configured plan services cannot be modified.',
                         variant: 'destructive'
                    })
                    return
               }

               if (services[serviceId]?.permanent) return

               setServices((prev) => {
                    const newServices = {
                         ...prev,
                         [serviceId]: { ...prev[serviceId], selected: !prev[serviceId].selected }
                    }

                    if (newServices[serviceId].selected) {
                         toast({
                              title: 'Service Added',
                              description: `Service has been added to your services.`
                         })
                    } else {
                         toast({
                              title: 'Service Removed',
                              description: `Service has been removed from your services.`,
                              variant: 'destructive'
                         })
                    }

                    return newServices
               })
          },
          [services, toast, formData.isPreConfigured]
     )

     const deleteService = useCallback(
          (serviceId) => {
               if (formData.isPreConfigured) {
                    toast({
                         title: 'Cannot Modify',
                         description: 'Pre-configured plan services cannot be modified.',
                         variant: 'destructive'
                    })
                    return
               }

               if (services[serviceId]?.permanent) return

               setServices((prev) => {
                    const newServices = {
                         ...prev,
                         [serviceId]: { ...prev[serviceId], selected: false }
                    }

                    toast({
                         title: 'Service Removed',
                         description: `Service has been removed from your services.`,
                         variant: 'destructive'
                    })

                    return newServices
               })

               if (currentService === serviceId) {
                    const permanentService = Object.entries(services).find(([, value]) => value.permanent)?.[0]
                    setCurrentService(permanentService || Object.keys(services)[0])
               }
          },
          [currentService, services, toast, formData.isPreConfigured]
     )

     const addService = useCallback(
          (serviceId) => {
               if (formData.isPreConfigured) {
                    toast({
                         title: 'Cannot Modify',
                         description: 'Pre-configured plan services cannot be modified.',
                         variant: 'destructive'
                    })
                    return
               }

               const serviceData = servicesList.find((s) => s._id === serviceId)
               const isInr = formData.currency === 'INR'

               const basePrice =
                    serviceData?.defaultCategory?.reduce((sum, category) => {
                         return sum + (isInr ? category?.totalPriceInInr || 0 : category?.totalPrice || 0)
                    }, 0) || 0

               setServices((prev) => ({
                    ...prev,
                    [serviceId]: { selected: true, basePrice }
               }))

               toast({
                    title: 'Service Added',
                    description: `Service has been added to your services.`
               })
          },
          [servicesList, toast, formData.isPreConfigured, formData.currency]
     )

     const getSelectedServices = useCallback(() => {
          if (formData.isPreConfigured && formData.preConfiguredService) {
               const selectedService = findSelectedPreConfiguredService(preConfiguredServicesList)
               if (selectedService) {
                    return [
                         {
                              service: formData.preConfiguredService,
                              defaultCategories: selectedService.services?.defaultCategories || [],
                              activityCategories: selectedService.services?.activityCategories || [],
                              isPreConfigured: true
                         }
                    ]
               }
          }

          return Object.entries(services)
               .filter(([, serviceData]) => serviceData.selected)
               .map(([serviceId]) => {
                    const serviceActivities = activities[serviceId] || {}
                    const serviceDataForId = servicesData[serviceId]

                    const groupedActivities = serviceDataForId?.activityCategory
                         ?.map((cat) => ({
                              category: cat._id,
                              subCategories: cat.subCategory
                                   ?.map((subCat) => {
                                        const selectedItems = Object.entries(serviceActivities)
                                             .filter(([itemId]) => subCat.services?.some((service) => service._id === itemId))
                                             .map(([itemId, activity]) => ({
                                                  item: itemId,
                                                  quantity: activity.quantity
                                             }))
                                             .filter((item) => item.quantity > 0)

                                        return {
                                             subCategory: subCat._id,
                                             selectedItems
                                        }
                                   })
                                   .filter((subCat) => subCat.selectedItems.length > 0)
                         }))
                         .filter((cat) => cat.subCategories?.length > 0)

                    return {
                         service: serviceId,
                         defaultCategories: serviceDataForId?.defaultCategory?.map((cat) => cat._id) || [],
                         activityCategories: groupedActivities || []
                    }
               })
               .filter((service) => {
                    const hasDefaultCategories = service.defaultCategories.length > 0
                    const hasActivityCategories = service.activityCategories?.length > 0
                    const hasNonZeroQuantity = service.activityCategories?.some((cat) =>
                         cat.subCategories?.some((subCat) => subCat.selectedItems?.some((item) => item.quantity > 0))
                    )

                    return hasDefaultCategories || (hasActivityCategories && hasNonZeroQuantity)
               })
     }, [
          services,
          activities,
          servicesData,
          formData.isPreConfigured,
          formData.preConfiguredService,
          preConfiguredServicesList,
          findSelectedPreConfiguredService
     ])

     useEffect(() => {
          const selectedServices = getSelectedServices()
          updateFormData('selectedServices', selectedServices)
     }, [services, activities, getSelectedServices, updateFormData])

     const updateTotalPrice = useCallback(
          (price) => {
               if (formData.isPreConfigured && formData.preConfiguredServicePrice) {
                    setCalculatedTotalPrice(formData.preConfiguredServicePrice)
               } else {
                    setCalculatedTotalPrice(price)
               }
          },
          [formData.isPreConfigured, formData.preConfiguredServicePrice]
     )

     const value = useMemo(
          () => ({
               servicesList,
               preConfiguredServicesList,
               currentServiceData,
               services,
               activities,
               updateActivity,
               totalPrice: getTotalPrice(),
               handleNext: () => navigate('/pricing-plans'),
               currentService,
               setCurrentService,
               calculatedTotalPrice,
               updateTotalPrice,
               calculateServiceCost,
               serviceHasItems: (service) => {
                    if (formData.isPreConfigured) return true
                    return Object.values(activities[service] || {}).some((activity) => activity.quantity > 0)
               },
               toggleService,
               deleteService,
               addService,
               subscriptionDuration: 'Monthly',
               setGlobalSubscriptionDuration: () => {},
               finalPrice: getTotalPrice(),
               report: handleNavigateServices,
               isLoading,
               formData,
               updateFormData,
               selectedBillingCycle,
               setSelectedBillingCycle,
               discounts,
               appliedCoupon,
               validateCoupon,
               calculateFinalPrice,
               getSelectedServices,
               removeActivities,
               clearFormData,
               setActivities,
               findSelectedPreConfiguredService
          }),
          [
               servicesList,
               preConfiguredServicesList,
               currentServiceData,
               services,
               activities,
               updateActivity,
               getTotalPrice,
               currentService,
               calculatedTotalPrice,
               updateTotalPrice,
               calculateServiceCost,
               toggleService,
               deleteService,
               addService,
               isLoading,
               formData,
               updateFormData,
               selectedBillingCycle,
               discounts,
               appliedCoupon,
               calculateFinalPrice,
               getSelectedServices,
               removeActivities,
               handleNavigateServices,
               navigate,
               clearFormData,
               setActivities,
               findSelectedPreConfiguredService
          ]
     )

     return <PriceContext.Provider value={value}>{children}</PriceContext.Provider>
}

export function usePrice() {
     const context = useContext(PriceContext)
     if (context === undefined) {
          throw new Error('usePrice must be used within a PriceProvider')
     }
     return context
}
