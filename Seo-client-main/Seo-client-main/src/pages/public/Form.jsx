'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { usePrice } from '@/context/PriceContext'

// Import step components
import WelcomeStep from '@/components/Form/WelcomeStep'
import WebsiteUrlStep from '@/components/Form/WebsiteURL'
import KeywordsStep from '@/components/Form/KeywordStep'
import LocationsStep from '@/components/Form/LocationStep'
import ServiceSelectionStep from '@/components/Form/ServiceSelection'
import CompetitorStep from '@/components/Form/CompetitorStep'
import Header from '@/components/Form/Header'

const Form = () => {
     useEffect(() => {
          // URL se parameters get karo
          const urlParams = new URLSearchParams(window.location.search)
          const stepParam = urlParams.get('step')
          const siteParam = urlParams.get('site')
          const editParam = urlParams.get('edit')
          const projectIdParam = urlParams.get('projectId')

          // Check if edit mode
          if (editParam === 'true' && projectIdParam) {
               // Set step to 1 (WebsiteUrlStep)
               setCurrentStep(1)

               // Fetch project data from API
               const fetchProjectData = async () => {
                    try {
                         const response = await api.get(`/api/v1/projects/${projectIdParam}`)

                         if (response.data.success && response.data.data) {
                              const projectData = response.data.data

                              // Pre-fill form with project data
                              const prefilledData = {
                                   websiteUrl: projectData.websiteUrl || '',
                                   focusKeywords: projectData.focusKeywords || [],
                                   targetLocations: projectData.targetLocations || [],
                                   competitorWebsites: projectData.competitorWebsites || [],
                                   includeGoogleAnalytics: projectData.includeGoogleAnalytics || false,
                                   includeSEOAudit: projectData.includeSEOAudit || false,
                                   currency: projectData.currency || 'USD',
                                   isPreConfigured: projectData.isPreConfigured || false,
                                   preConfiguredService: projectData.preConfiguredService || null,
                                   preConfiguredServicePrice: projectData.preConfiguredServicePrice || null,
                                   serviceType: projectData.serviceType || null,
                                   domainMetrics: projectData.domainMetrics || null
                              }

                              syncFormData(prefilledData)

                              // Parse websiteUrl for protocol and domain
                              if (prefilledData.websiteUrl) {
                                   parseWebsiteUrl(prefilledData.websiteUrl)
                              }

                              toast.success('Project data loaded for editing')
                         }
                    } catch {
                         toast.error('Failed to load project data')
                    }
               }

               fetchProjectData()
               return // Exit early, don't process other params
          }

          // Original logic for step and site params
          if (stepParam && siteParam) {
               // Step set karo
               setCurrentStep(parseInt(stepParam))

               // Website URL pre-fill karo
               let websiteUrl = siteParam

               // Agar URL mein protocol nahi hai toh add karo
               if (!websiteUrl.startsWith('http://') && !websiteUrl.startsWith('https://')) {
                    websiteUrl = `https://${websiteUrl}`
               }

               // Form data update karo
               syncFormData({
                    websiteUrl: websiteUrl
               })

               // Protocol aur domain parse karo
               parseWebsiteUrl(websiteUrl)
          }
     }, [])

     const navigate = useNavigate()
     const { user, logout, api } = useAuth()
     const { updateFormData } = usePrice()
     const [currentStep, setCurrentStep] = useState(0)
     const [formData, setFormData] = useState({
          websiteUrl: '',
          focusKeywords: [],
          targetLocations: [],
          competitorWebsites: [],
          includeGoogleAnalytics: false,
          includeSEOAudit: false,
          currency: 'USD',
          isPreConfigured: false,
          preConfiguredService: null,
          preConfiguredServicePrice: null,
          serviceType: null,
          domainMetrics: null // ← ADDED
     })
     const [validationMessage, setValidationMessage] = useState('')
     const [protocol, setProtocol] = useState('https://')
     const [domainName, setDomainName] = useState('')
     const [buttonHover, setButtonHover] = useState(false)
     const [services, setServices] = useState([])
     const [isLoading, setIsLoading] = useState(false)
     const [showServiceList, setShowServiceList] = useState(false)
     const [dataLoaded, setDataLoaded] = useState(false)

     // Refs for input fields
     const nextButtonRef = useRef(null)

     const gradientStyle = {
          background:
               'linear-gradient(to top right, transparent, white, rgba(255, 228, 196, 0.7)), ' +
               'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.7))',
          position: 'relative',
          color: '#1f2937',
          minHeight: '100vh'
     }

     // Check if current step should use full width
     const shouldUseFullWidth = currentStep === 5 && formData.serviceType === 'pre-configured' && showServiceList

     // FIXED: Unified data synchronization function
     const syncFormData = useCallback(
          (updates, options = {}) => {
               const { skipLocalStorage = false, skipPriceContext = false } = options

               try {
                    // 1. Update React state
                    setFormData((prevData) => {
                         const newData = { ...prevData, ...updates }

                         // 2. Update localStorage (async but non-blocking)
                         if (!skipLocalStorage) {
                              try {
                                   localStorage.setItem('formData', JSON.stringify(newData))
                              } catch {
                                   toast.error('Unable to save data locally. Your progress may not be preserved.')
                              }
                         }

                         // 3. Update PriceContext
                         if (!skipPriceContext) {
                              Object.entries(updates).forEach(([key, value]) => {
                                   updateFormData(key, value)
                              })
                         }

                         return newData
                    })
               } catch {
                    toast.error('Failed to update form data')
               }
          },
          [updateFormData]
     )

     // FIXED: Safe localStorage operations with domainMetrics
     const loadFromLocalStorage = useCallback(() => {
          try {
               const savedData = localStorage.getItem('formData')
               if (savedData) {
                    const parsedData = JSON.parse(savedData)

                    // Validate parsed data structure
                    const validatedData = {
                         websiteUrl: parsedData.websiteUrl || '',
                         focusKeywords: Array.isArray(parsedData.focusKeywords) ? parsedData.focusKeywords : [],
                         targetLocations: Array.isArray(parsedData.targetLocations) ? parsedData.targetLocations : [],
                         competitorWebsites: Array.isArray(parsedData.competitorWebsites) ? parsedData.competitorWebsites : [],
                         includeGoogleAnalytics: Boolean(parsedData.includeGoogleAnalytics),
                         includeSEOAudit: Boolean(parsedData.includeSEOAudit),
                         currency: parsedData.currency || 'USD',
                         isPreConfigured: Boolean(parsedData.isPreConfigured),
                         preConfiguredService: parsedData.preConfiguredService || null,
                         preConfiguredServicePrice: parsedData.preConfiguredServicePrice || null,
                         serviceType: parsedData.serviceType || null,
                         domainMetrics: parsedData.domainMetrics || null // ← ADDED
                    }

                    setFormData(validatedData)

                    // Parse websiteUrl for protocol and domain
                    if (validatedData.websiteUrl) {
                         parseWebsiteUrl(validatedData.websiteUrl)
                    }

                    return validatedData
               }
          } catch {
               toast.error('Failed to load saved data')
          }
          return null
     }, [])

     // FIXED: URL parsing with better error handling
     const parseWebsiteUrl = useCallback((url) => {
          if (!url) return

          try {
               const urlObj = new URL(url)
               setProtocol(`${urlObj.protocol}//`)
               setDomainName(urlObj.hostname)
          } catch {
               // Fallback parsing for malformed URLs
               const protocolMatch = url.match(/^(https?:\/\/)/)
               if (protocolMatch) {
                    setProtocol(protocolMatch[1])
                    setDomainName(url.replace(protocolMatch[1], ''))
               } else {
                    // No protocol found, assume https and use entire string as domain
                    setProtocol('https://')
                    setDomainName(url)
               }
          }
     }, [])

     // Fetch pre-configured services from API
     const fetchServices = async () => {
          try {
               setIsLoading(true)
               const response = await api.get('/api/v1/pre-configured-services', {
                    skipAuthQueue: true
               })

               if (response.data.success && response.data.data) {
                    const serviceData = Array.isArray(response.data.data) ? response.data.data : [response.data.data]
                    setServices(serviceData)
               } else {
                    setServices([])
               }
          } catch (error) {
               toast.error(error.response?.data?.message || 'Failed to load pre-configured services')
               setServices([])
          } finally {
               setIsLoading(false)
          }
     }

     // FIXED: Update the websiteUrl when either protocol or domain changes
     const updateWebsiteUrl = useCallback(
          (newProtocol, newDomain) => {
               const protocolToUse = newProtocol || protocol
               const domainToUse = newDomain || domainName

               const newUrl = domainToUse ? `${protocolToUse}${domainToUse}` : ''

               if (newUrl !== formData.websiteUrl) {
                    syncFormData({ websiteUrl: newUrl })
               }
          },
          [protocol, domainName, formData.websiteUrl, syncFormData]
     )

     // Handle domain name change
     const handleDomainChange = (e) => {
          const newDomain = e.target.value
          setDomainName(newDomain)
          updateWebsiteUrl(protocol, newDomain)
          if (validationMessage) setValidationMessage('')
     }

     // Handle protocol change
     const handleProtocolChange = (e) => {
          const newProtocol = e.target.value
          setProtocol(newProtocol)
          updateWebsiteUrl(newProtocol, domainName)
     }

     // FIXED: Handle service type selection with consistent state management
     const handleServiceTypeSelection = (serviceType) => {
          const updates = {
               serviceType: serviceType,
               isPreConfigured: serviceType === 'pre-configured',
               preConfiguredService: null,
               preConfiguredServicePrice: null
          }

          syncFormData(updates)

          // Reset UI state
          setShowServiceList(false)
          setServices([])
          setIsLoading(false)
          setValidationMessage('')
     }

     // Handle continue to pre-configured services
     const handleContinueToPreConfiguredServices = () => {
          if (formData.serviceType === 'pre-configured') {
               fetchServices()
               setShowServiceList(true)
          } else if (formData.serviceType === 'custom') {
               setShowServiceList(true)
          }
     }

     // FIXED: Handle specific pre-configured service selection with consistent logic
     const handlePreConfiguredServiceSelection = (serviceId) => {
          // Handle special custom services that are displayed in pre-configured section
          if (serviceId === 'technical-audit' || serviceId === 'local-seo') {
               syncFormData({
                    preConfiguredService: serviceId,
                    isPreConfigured: false,
                    serviceType: 'custom'
               })
               return
          }

          // Handle actual pre-configured services
          const selectedService = services.find((service) => service._id === serviceId)

          syncFormData({
               isPreConfigured: true,
               preConfiguredService: serviceId,
               preConfiguredServicePrice: selectedService?.totalAmount || null,
               serviceType: 'pre-configured'
          })
     }

     // Load initial data on mount
     useEffect(() => {
          if (!dataLoaded) {
               loadFromLocalStorage()
               setDataLoaded(true)
          }
     }, [dataLoaded, loadFromLocalStorage])

     // URL validation function
     const isValidUrl = (url) => {
          const trimmedUrl = url.trim()
          if (!trimmedUrl) return false

          try {
               const urlObj = new URL(trimmedUrl)
               const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/
               if (!domainRegex.test(urlObj.hostname)) {
                    setValidationMessage('Invalid domain format')
                    return false
               }
               return true
          } catch {
               setValidationMessage('Invalid URL format')
               return false
          }
     }

     // FIXED: Form update handlers with unified data sync
     const addKeyword = (keyword) => {
          if (keyword.trim()) {
               const newKeywords = [...formData.focusKeywords, keyword.trim()]
               syncFormData({ focusKeywords: newKeywords })
          }
     }

     const removeKeyword = (index) => {
          const newKeywords = formData.focusKeywords.filter((_, i) => i !== index)
          syncFormData({ focusKeywords: newKeywords })
     }

     const addLocation = (location) => {
          if (location.trim()) {
               const newLocations = [...formData.targetLocations, location.trim()]
               syncFormData({ targetLocations: newLocations })
          }
     }

     const removeLocation = (index) => {
          const newLocations = formData.targetLocations.filter((_, i) => i !== index)
          syncFormData({ targetLocations: newLocations })
     }

     const addCompetitor = (competitor) => {
          if (!competitor.trim()) return

          if (formData.competitorWebsites.length >= 2) {
               setValidationMessage('Maximum of 2 competitor websites allowed')
               return
          }

          const fullUrl = competitor.trim().startsWith('http') ? competitor.trim() : `${protocol}${competitor.trim()}`

          if (isValidUrl(fullUrl)) {
               const newCompetitors = [...formData.competitorWebsites, fullUrl]
               syncFormData({ competitorWebsites: newCompetitors })
               setValidationMessage('')
          } else {
               setValidationMessage('Please enter a valid domain name')
          }
     }

     const removeCompetitor = (index) => {
          const newCompetitors = formData.competitorWebsites.filter((_, i) => i !== index)
          syncFormData({ competitorWebsites: newCompetitors })
     }

     // Navigation functions
     const goToNextStep = () => {
          // Validation logic
          if (currentStep === 1) {
               if (!domainName.trim()) {
                    setValidationMessage('Website domain is required')
                    return
               }
               const fullUrl = `${protocol}${domainName}`
               if (!isValidUrl(fullUrl)) {
                    setValidationMessage('Please enter a valid website domain')
                    return
               }
          }

          if (currentStep === 2) {
               if (formData.focusKeywords.length === 0) {
                    setValidationMessage('At least one Focus Keyword is required')
                    return
               }
          }

          if (currentStep === 3) {
               if (formData.targetLocations.length === 0) {
                    setValidationMessage('At least one Target Location is required')
                    return
               }
          }

          if (currentStep === 5) {
               if (!formData.serviceType) {
                    setValidationMessage('Please select a service type')
                    return
               }

               if (!showServiceList) {
                    if (formData.serviceType === 'custom') {
                         setValidationMessage('Please click continue to see custom service options')
                         return
                    } else if (formData.serviceType === 'pre-configured') {
                         setValidationMessage('Please click continue to browse pre-configured services')
                         return
                    }
               }

               if (formData.serviceType === 'custom' && showServiceList) {
                    if (!formData.preConfiguredService && formData.serviceType === 'custom') {
                         setValidationMessage('Please select a service option')
                         return
                    }
                    handleSubmit()
                    return
               }

               if (formData.serviceType === 'pre-configured' && showServiceList) {
                    if (!formData.preConfiguredService) {
                         setValidationMessage('Please select a pre-configured service')
                         return
                    }
                    handleSubmitPreConfigured()
                    return
               }
          }

          setValidationMessage('')
          setCurrentStep(currentStep + 1)
     }

     const goToPreviousStep = () => {
          if (currentStep === 5 && showServiceList) {
               setShowServiceList(false)
               setServices([])
               setIsLoading(false)
               setValidationMessage('')

               // Reset service selection but keep service type
               syncFormData({
                    preConfiguredService: null,
                    preConfiguredServicePrice: null
               })
               return
          }

          setCurrentStep(currentStep - 1)
          setValidationMessage('')
     }

     const handleSubmitPreConfigured = () => {
          try {
               const dataToStore = {
                    websiteUrl: formData.websiteUrl,
                    focusKeywords: formData.focusKeywords,
                    targetLocations: formData.targetLocations,
                    competitorWebsites: formData.competitorWebsites,
                    includeGoogleAnalytics: formData.includeGoogleAnalytics,
                    includeSEOAudit: formData.includeSEOAudit,
                    currency: formData.currency,
                    isPreConfigured: formData.isPreConfigured,
                    preConfiguredService: formData.preConfiguredService,
                    preConfiguredServicePrice: formData.preConfiguredServicePrice,
                    serviceType: formData.serviceType,
                    billingCycle: 'MONTHLY',
                    domainMetrics: formData.domainMetrics // ← ADDED
               }

               localStorage.setItem('formData', JSON.stringify(dataToStore))

               Object.entries(dataToStore).forEach(([key, value]) => {
                    updateFormData(key, value)
               })

               toast.success('Pre-configured plan selected!')

               // Check if in edit mode
               const urlParams = new URLSearchParams(window.location.search)
               const projectId = urlParams.get('projectId')

               if (projectId) {
                    navigate(`/pricing-plans?edit=true&projectId=${projectId}`)
               } else {
                    navigate('/pricing-plans')
               }
          } catch {
               toast.error('Failed to submit. Please try again.')
          }
     }

     // FIXED: Main submission function with atomic updates
     const handleSubmit = () => {
          try {
               if (formData.isPreConfigured) {
                    handleSubmitPreConfigured()
                    return
               }

               const dataToStore = {
                    websiteUrl: formData.websiteUrl,
                    focusKeywords: formData.focusKeywords,
                    targetLocations: formData.targetLocations,
                    competitorWebsites: formData.competitorWebsites,
                    includeGoogleAnalytics: formData.includeGoogleAnalytics,
                    includeSEOAudit: formData.includeSEOAudit,
                    currency: formData.currency,
                    isPreConfigured: false,
                    preConfiguredService: formData.preConfiguredService,
                    preConfiguredServicePrice: null,
                    serviceType: 'custom',
                    domainMetrics: formData.domainMetrics // ← ADDED
               }

               // Atomic update: localStorage, then PriceContext
               try {
                    localStorage.setItem('formData', JSON.stringify(dataToStore))
               } catch {
                    // Continue anyway, PriceContext will have the data
               }

               // Update PriceContext with individual field updates
               Object.entries(dataToStore).forEach(([key, value]) => {
                    updateFormData(key, value)
               })

               toast.success('Form submitted successfully!')
               navigate('/services')
          } catch {
               toast.error('Failed to submit. Please try again.')
          }
     }

     // Render step function
     const renderStep = () => {
          switch (currentStep) {
               case 0:
                    return (
                         <WelcomeStep
                              goToNextStep={goToNextStep}
                              buttonHover={buttonHover}
                              setButtonHover={setButtonHover}
                         />
                    )
               case 1:
                    return (
                         <WebsiteUrlStep
                              protocol={protocol}
                              domainName={domainName}
                              handleProtocolChange={handleProtocolChange}
                              handleDomainChange={handleDomainChange}
                              validationMessage={validationMessage}
                              syncFormData={syncFormData} // ← ADDED PROP
                         />
                    )
               case 2:
                    return (
                         <KeywordsStep
                              formData={formData}
                              addKeyword={addKeyword}
                              removeKeyword={removeKeyword}
                              validationMessage={validationMessage}
                         />
                    )
               case 3:
                    return (
                         <LocationsStep
                              formData={formData}
                              addLocation={addLocation}
                              removeLocation={removeLocation}
                              validationMessage={validationMessage}
                         />
                    )
               case 4:
                    return (
                         <CompetitorStep
                              formData={formData}
                              protocol={protocol}
                              handleProtocolChange={handleProtocolChange}
                              addCompetitor={addCompetitor}
                              removeCompetitor={removeCompetitor}
                              validationMessage={validationMessage}
                              setFormData={setFormData}
                         />
                    )
               case 5:
                    return (
                         <ServiceSelectionStep
                              formData={formData}
                              services={services}
                              isLoading={isLoading}
                              showServiceList={showServiceList}
                              handleServiceTypeSelection={handleServiceTypeSelection}
                              handlePreConfiguredServiceSelection={handlePreConfiguredServiceSelection}
                              handleSubmit={handleSubmit}
                              handleContinueToPreConfiguredServices={handleContinueToPreConfiguredServices}
                              validationMessage={validationMessage}
                         />
                    )
               default:
                    return null
          }
     }

     return (
          <div style={gradientStyle}>
               {currentStep > 0 && (
                    <Header
                         user={user}
                         logout={logout}
                         navigate={navigate}
                    />
               )}
               {currentStep > 0 && <div className=""></div>}
               {currentStep > 0 && currentStep < 6 && (
                    <div className="w-full h-2 bg-{gradientStyle}">
                         <div
                              className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-300"
                              style={{ width: `${(currentStep / 5) * 100}%` }}></div>
                    </div>
               )}

               <div className={`${shouldUseFullWidth ? 'max-w-[1350px] mx-auto mt-6 p-2 md:p-4' : 'max-w-6xl mx-auto p-6 md:p-12'}`}>
                    {currentStep > 0 && currentStep < 6 && (
                         <button
                              onClick={goToPreviousStep}
                              className="flex items-center text-gray-700 text-lg hover:text-orange-500 mb-8 transition-colors">
                              <ArrowLeft
                                   size={20}
                                   className="mr-2"
                              />
                              Back
                         </button>
                    )}

                    {renderStep()}

                    {currentStep > 0 && currentStep < 5 && (
                         <div className="mt-12 flex justify-end">
                              <div className="relative group">
                                   <button
                                        className="relative flex items-center px-6 py-2 rounded-lg space-x-2 bg-primary-color hover:bg-[#dc2626]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                        ref={nextButtonRef}
                                        onClick={goToNextStep}>
                                        <span className="text-white font-bold text-lg">Next</span>
                                        <ArrowRight
                                             size={20}
                                             className="text-white group-hover:translate-x-1 transition-transform duration-300"
                                        />
                                   </button>
                              </div>
                         </div>
                    )}
               </div>
          </div>
     )
}

export default Form
