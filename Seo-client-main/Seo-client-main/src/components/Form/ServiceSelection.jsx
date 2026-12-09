'use client'

import { Check, Package, Settings, Info, ArrowRight, Wrench, Star } from 'lucide-react'
import { useState } from 'react'
import { usePrice } from '@/context/PriceContext'

const ServiceOption = ({
     title,
     description,
     bulletPoints,
     selected,
     onClick,
     icon: Icon,
     showTooltip = false,
     isCustomizeButton = false,
     isMandatory = false,
     isDisabled = false,
     forceWhiteBackground = false,
     price = null,
     isPreConfigured = false,
     handleSubmit = null,
     isRecommended = false
}) => {
     const [tooltip, setTooltip] = useState(false)
     const [isHovered, setIsHovered] = useState(false)

     const handleMouseEnter = () => {
          setIsHovered(true)
          if (showTooltip) {
               setTooltip(true)
          }
     }

     const handleMouseLeave = () => {
          setIsHovered(false)
          if (showTooltip) {
               setTooltip(false)
          }
     }

     const handleClick = () => {
          if (!isDisabled && onClick) {
               onClick()
          }
     }

     const hasBulletPoints = bulletPoints && Array.isArray(bulletPoints) && bulletPoints.length > 0
     const totalContentLength = (description?.length || 0) + (hasBulletPoints ? bulletPoints.join(' ').length : 0)
     const isContentLong = totalContentLength > 100 || (hasBulletPoints && bulletPoints.length > 2)

     if (isCustomizeButton) {
          return (
               <div
                    onClick={handleClick}
                    className="relative flex flex-col p-3 md:p-4 rounded-lg cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:z-10 h-full min-h-[150px] md:min-h-[170px] bg-gradient-to-b from-orange-500 to-orange-700 text-white shadow-[0_4px_15px_-2px_rgba(59,130,246,0.4)] hover:shadow-lg">
                    <div className="mb-2 flex-shrink-0 text-white">
                         <Wrench size={22} />
                    </div>
                    <div className="flex justify-between items-start mb-2 flex-shrink-0">
                         <h3 className="font-bold text-base md:text-lg leading-tight pr-2 text-white">{title}</h3>
                    </div>
                    <div className="flex-grow flex flex-col justify-center items-center ">
                         <p className="text-sm leading-relaxed mb-4 -mt-4 text-white text-opacity-90">{description}</p>
                         <ArrowRight
                              size={24}
                              className="text-white -mt-4"
                         />
                    </div>
               </div>
          )
     }

     if (isPreConfigured) {
          return (
               <div
                    onClick={handleClick}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    className={`relative flex flex-col p-3 md:p-4 lg:p-5 xl:p-6 rounded-xl cursor-pointer transition-all duration-300 hover:z-10 h-full border-2 ${
                         selected
                              ? 'bg-gradient-to-br from-orange-50 to-orange-100 text-gray-700 border-orange-400 shadow-lg shadow-orange-100'
                              : isRecommended
                                ? 'bg-white text-gray-700 border-purple-400 shadow-lg shadow-purple-100'
                                : `bg-white text-gray-700 border-gray-200 hover:shadow-md hover:bg-gray-50 ${isHovered ? 'border-orange-400 hover:border-orange-500' : ''}`
                    }`}>
                    {isHovered && !selected && (
                         <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-orange-500/20 rounded-xl transition-all duration-300 pointer-events-none" />
                    )}

                    {isRecommended && (
                         <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                                   <Star size={8} />
                                   Recommended
                              </div>
                         </div>
                    )}

                    <div className="text-center mb-1 relative z-10">
                         <h3 className="font-semibold text-sm md:text-base text-gray-600">{title}</h3>
                    </div>

                    {price && (
                         <div className="text-center mb-3 relative z-10">
                              <div className="text-2xl md:text-3xl font-bold text-gray-900">{price}</div>
                         </div>
                    )}

                    {description && <p className="text-xs md:text-sm text-center mb-3 px-1 relative z-10 text-gray-600">{description}</p>}

                    <div className="mb-3 transition-all duration-300 relative z-10">
                         <button
                              onClick={(e) => {
                                   e.stopPropagation()

                                   if (!selected) {
                                        onClick()
                                   } else {
                                        if (handleSubmit) {
                                             handleSubmit()
                                        }
                                   }
                              }}
                              className={`w-full py-2 md:py-2.5 px-3 rounded-full font-semibold text-xs md:text-sm transition-all duration-200 ${
                                   selected
                                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 cursor-pointer shadow-md'
                                        : 'bg-transparent border text-black border-gray-400 hover:bg-gradient-to-r from-orange-500 to-orange-600 hover:text-white cursor-pointer'
                              }`}>
                              {selected ? 'Proceed with Plan' : 'Select Plan'}
                         </button>
                    </div>

                    {hasBulletPoints && (
                         <div className="space-y-1.5 relative z-10">
                              {bulletPoints.slice(0, 10).map((point, index) => (
                                   <div
                                        key={index}
                                        className="flex items-start gap-1.5">
                                        <Check
                                             size={14}
                                             strokeWidth={3}
                                             className="mt-0.5 flex-shrink-0 text-orange-500"
                                        />
                                        <span className="text-xs leading-tight text-gray-600">{point}</span>
                                   </div>
                              ))}
                              {bulletPoints.length > 10 && (
                                   <div
                                        key="more"
                                        className="flex items-start gap-1.5">
                                        <Check
                                             size={14}
                                             strokeWidth={3}
                                             className="mt-0.5 flex-shrink-0 text-orange-500"
                                        />
                                        <span className="text-xs leading-tight text-gray-600">And {bulletPoints.length - 10} more features...</span>
                                   </div>
                              )}
                         </div>
                    )}
               </div>
          )
     }

     const shouldUseWhiteBackground = forceWhiteBackground || (!selected && !isMandatory)
     const backgroundClasses = shouldUseWhiteBackground
          ? 'bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100'
          : 'bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white shadow-[0_4px_15px_-2px_rgba(249,115,22,0.4)]'

     return (
          <div
               onClick={handleClick}
               onMouseEnter={handleMouseEnter}
               onMouseLeave={handleMouseLeave}
               className={`relative flex flex-col p-3 md:p-4 rounded-lg transition-all duration-300 transform hover:z-10 h-full min-h-[150px] md:min-h-[170px] ${
                    isDisabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-[1.02]'
               } ${backgroundClasses}`}>
               {isMandatory ? (
                    <div className="mb-2 -mt-2 -ml-1 flex-shrink-0">
                         <div className="bg-transparent border border-orange-600 text-black text-xs px-1.5 py-[2px] rounded-full font-semibold shadow-sm inline-block">
                              Mandatory
                         </div>
                    </div>
               ) : (
                    Icon && (
                         <div className={`mb-2 flex-shrink-0 ${shouldUseWhiteBackground ? 'text-orange-600' : 'text-white'}`}>
                              <Icon size={22} />
                         </div>
                    )
               )}

               <div className="flex justify-between items-start mb-2 flex-shrink-0">
                    <h3 className={`font-bold text-base md:text-lg leading-tight pr-2 ${shouldUseWhiteBackground ? 'text-gray-800' : 'text-white'}`}>
                         {title}
                    </h3>
                    {price && <span className="font-bold text-base md:text-lg flex-shrink-0 text-orange-600">{price}</span>}
               </div>

               <div className="flex-grow relative overflow-hidden">
                    {description && (
                         <p
                              className={`text-sm leading-relaxed mb-2 line-clamp-2 ${shouldUseWhiteBackground ? 'text-gray-600' : 'text-white text-opacity-90'}`}>
                              {description}
                         </p>
                    )}

                    {hasBulletPoints && (
                         <div className="space-y-0">
                              {bulletPoints.slice(0, 2).map((point, index) => (
                                   <div
                                        key={index}
                                        className="flex items-start gap-1">
                                        <span className="text-xs mt-0.5 flex-shrink-0 text-orange-500">•</span>
                                        <span
                                             className={`text-xs leading-relaxed truncate ${shouldUseWhiteBackground ? 'text-gray-600' : 'text-white text-opacity-90'}`}>
                                             {point}
                                        </span>
                                   </div>
                              ))}
                              {bulletPoints.length > 2 && (
                                   <div className={`text-xs italic ${shouldUseWhiteBackground ? 'text-gray-500' : 'text-white text-opacity-70'}`}>
                                        more features...
                                   </div>
                              )}
                         </div>
                    )}

                    {showTooltip && isContentLong && (
                         <div className="absolute bottom-0 right-0 text-gray-400">
                              <Info size={14} />
                         </div>
                    )}
               </div>

               {(selected || isMandatory) && (
                    <div className="absolute top-3 right-3 bg-orange-500 rounded-full p-1 flex-shrink-0">
                         <Check
                              size={14}
                              className="text-white"
                         />
                    </div>
               )}

               {showTooltip && tooltip && isContentLong && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-lg bg-opacity-95 rounded-lg p-4 flex flex-col justify-start text-left opacity-0 hover:opacity-100 transition-opacity duration-300 z-20 overflow-y-auto">
                         <div className="text-black space-y-1">
                              {description && <p className="text-xs leading-relaxed">{description}</p>}
                              {hasBulletPoints && (
                                   <div className="space-y-0">
                                        {bulletPoints.map((point, index) => (
                                             <div
                                                  key={index}
                                                  className="flex items-start gap-2">
                                                  <span className="text-orange-500 -mt-1 flex-shrink-0">•</span>
                                                  <span className="text-xs leading-relaxed">{point}</span>
                                             </div>
                                        ))}
                                   </div>
                              )}
                         </div>
                    </div>
               )}
          </div>
     )
}

const ServiceSelectionStep = ({
     formData,
     services,
     isLoading,
     showServiceList,
     handleServiceTypeSelection,
     handlePreConfiguredServiceSelection,
     handleSubmit,
     handleContinueToPreConfiguredServices,
     validationMessage
}) => {
     const { currentServiceData } = usePrice()
     const checklistData = currentServiceData

     const getTechnicalAuditData = () => {
          const technicalAuditCategory = checklistData?.defaultCategory?.find(
               (cat) => cat.name.toLowerCase().includes('technical') || cat.name.toLowerCase().includes('audit')
          )

          if (technicalAuditCategory) {
               const bulletPoints = []
               technicalAuditCategory.subCategory?.forEach((subCat) => {
                    subCat.services?.forEach((service) => {
                         bulletPoints.push(service.name)
                    })
               })

               return {
                    title: technicalAuditCategory.name,
                    description: 'Comprehensive technical analysis and optimization of your website',
                    bulletPoints: bulletPoints,
                    price: formData.currency === 'INR' ? technicalAuditCategory.totalPriceInInr : technicalAuditCategory.totalPrice
               }
          }

          return {
               title: 'Technical Audit',
               description: 'Comprehensive technical analysis and optimization of your website',
               bulletPoints: [
                    'Website speed optimization',
                    'Mobile responsiveness check',
                    'SEO technical issues',
                    'Security assessment',
                    'Performance analysis',
                    'Code quality review',
                    'Crawlability analysis',
                    'Schema markup implementation',
                    'Site architecture review',
                    'Internal linking optimization'
               ],
               price: formData.currency === 'INR' ? 15000 : 200
          }
     }

     const getLocalSEOData = () => {
          const localSEOCategory = checklistData?.defaultCategory?.find(
               (cat) => cat.name.toLowerCase().includes('local') || cat.name.toLowerCase().includes('seo')
          )

          if (localSEOCategory) {
               const bulletPoints = []
               localSEOCategory.subCategory?.forEach((subCat) => {
                    subCat.services?.forEach((service) => {
                         bulletPoints.push(service.name)
                    })
               })

               return {
                    title: localSEOCategory.name,
                    description: 'Optimize your business for local search visibility',
                    bulletPoints: bulletPoints,
                    price: formData.currency === 'INR' ? localSEOCategory.totalPriceInInr : localSEOCategory.totalPrice
               }
          }

          return {
               title: 'Local SEO',
               description: 'Optimize your business for local search visibility',
               bulletPoints: [
                    'Google My Business optimization',
                    'Local keyword research',
                    'Citation building',
                    'Review management',
                    'Local schema markup',
                    'Location-based content',
                    'Local link building',
                    'NAP consistency check',
                    'Local competitor analysis',
                    'Google Maps optimization'
               ],
               price: formData.currency === 'INR' ? 12000 : 150
          }
     }

     if (!showServiceList) {
          return (
               <div className="relative p-2 md:p-4 w-full mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl">
                    <div className="w-full px-4 md:px-6 lg:px-8">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
                         <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

                         <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2 gap-2">
                              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Service Selection</h2>
                              {formData.serviceType === 'custom' && (
                                   <div className="flex flex-col md:items-end gap-0.5 mb-1 mt-1 text-center">
                                        <div className="text-left mb-2">
                                             {' '}
                                             <button
                                                  href="https://topmate.io/roispectrum/"
                                                  target="_blank"
                                                  className=" px-4 md:px-4 py-2 md:py-1.5 rounded-md border-2 bg-gradient-to-b from-orange-600 to-orange-700 -mt-10 border-red-500 text-white hover:bg-orange-500 transition duration-300 text-sm md:text-base font-medium">
                                                  Consult Now
                                             </button>
                                        </div>
                                        <p className="text-sm md:text-sm text-black/70 font-medium text-left mt-0.5">
                                             Need guidance to pick best strategy?
                                        </p>
                                   </div>
                              )}
                         </div>
                         <p className="text-base md:text-lg text-gray-600 mb-1 md:mb-6">Choose the type of service that works best for you</p>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 md:mb-8">
                              <ServiceOption
                                   title="Customized Plans"
                                   description="Tailored solutions designed specifically for your business needs. Select individual services and customize everything according to your requirements."
                                   selected={formData.serviceType === 'custom'}
                                   onClick={() => handleServiceTypeSelection('custom')}
                                   icon={Settings}
                              />

                              <ServiceOption
                                   title="Pre-Configured Services"
                                   description="Ready-to-use service packages with predetermined configurations. Quick setup with proven combinations that work well together."
                                   selected={formData.serviceType === 'pre-configured'}
                                   onClick={() => handleServiceTypeSelection('pre-configured')}
                                   icon={Package}
                              />
                         </div>

                         {validationMessage && (
                              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                   <p className="text-red-700 text-sm md:text-base">{validationMessage}</p>
                              </div>
                         )}

                         {formData.serviceType === 'custom' && (
                              <div className="mt-6 md:mt-12 flex justify-center md:justify-end">
                                   <div className="relative group w-full md:w-auto">
                                        <button
                                             onClick={handleContinueToPreConfiguredServices}
                                             className="relative text-white flex items-center justify-center w-full md:w-auto px-6 py-3 rounded-lg space-x-2 bg-primary-color hover:bg-[#dc2626]/90 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base">
                                             Continue
                                             <Check
                                                  size={18}
                                                  className="ml-2 group-hover:scale-110 transition-transform duration-300 md:hidden"
                                             />
                                             <Check
                                                  size={20}
                                                  className="ml-2 group-hover:scale-110 transition-transform duration-300 hidden md:block"
                                             />
                                        </button>
                                   </div>
                              </div>
                         )}

                         {formData.serviceType === 'pre-configured' && (
                              <div className="mt-8 md:mt-12 flex justify-center md:justify-end">
                                   <div className="relative group w-full md:w-auto">
                                        <button
                                             onClick={handleContinueToPreConfiguredServices}
                                             className="relative text-white flex items-center justify-center w-full md:w-auto px-6 py-3 rounded-lg space-x-2 bg-primary-color hover:bg-[#dc2626]/90 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base">
                                             Continue
                                             <Check
                                                  size={18}
                                                  className="ml-2 group-hover:scale-110 transition-transform duration-300 md:hidden"
                                             />
                                             <Check
                                                  size={20}
                                                  className="ml-2 group-hover:scale-110 transition-transform duration-300 hidden md:block"
                                             />
                                        </button>
                                   </div>
                              </div>
                         )}
                    </div>
               </div>
          )
     }

     return (
          <div
               className={`relative ${
                    formData.serviceType === 'custom'
                         ? 'p-2 md:p-4 w-full mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl'
                         : 'p-0 w-full'
               }`}>
               {formData.serviceType === 'custom' && (
                    <>
                         <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
                         <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />
                    </>
               )}

               <div className="w-full px-4 md:px-8">
                    {formData.serviceType === 'custom' && (
                         <>
                              <div className="flex flex-col md:items-end gap-0.5 mb-4 mt-4 text-center">
                                   <div className="text-left mb-2">
                                        {' '}
                                        <button
                                             href="https://topmate.io/roispectrum/"
                                             target="_blank"
                                             className=" px-4 md:px-4 py-2 md:py-1.5 rounded-md border-2 bg-gradient-to-b from-orange-600 to-orange-700 -mt-10 border-red-500 text-white hover:bg-orange-500 transition duration-300 text-sm md:text-base font-medium">
                                             Consult Now
                                        </button>
                                   </div>
                                   <p className="text-sm md:text-sm text-black/70 font-medium text-left mt-0.5">
                                        Need guidance to pick best strategy?
                                   </p>
                              </div>
                              <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">
                                   Select from our core services or customize your own plan
                              </p>
                         </>
                    )}

                    {formData.serviceType === 'pre-configured' && showServiceList && (
                         <div className="flex flex-col md:items-end gap-0.5 mb-6 -mt-4 text-center">
                              <div className="text-left mb-2">
                                   {' '}
                                   <button
                                        href="https://topmate.io/roispectrum/"
                                        target="_blank"
                                        className=" px-4 md:px-4 py-2 md:py-1.5 rounded-md border-2 bg-gradient-to-b from-orange-600 to-orange-700 -mt-10 border-red-500 text-white hover:bg-orange-500 transition duration-300 text-sm md:text-base font-medium">
                                        Consult Now
                                   </button>
                              </div>
                              <p className="text-sm md:text-sm text-black/70 font-medium text-left mt-0.5">Need guidance to pick best strategy?</p>
                         </div>
                    )}

                    {isLoading ? (
                         <div className="py-8 md:py-10 text-center">
                              <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
                              <p className="mt-3 md:mt-4 text-gray-600 text-sm md:text-base">Loading service options...</p>
                         </div>
                    ) : (
                         <>
                              <div
                                   className={`grid mb-6 md:mb-8 ${
                                        formData.serviceType === 'custom'
                                             ? 'gap-4 md:gap-5 lg:gap-6 grid-cols-1 md:grid-cols-3'
                                             : 'gap-2 md:gap-3 lg:gap-4 xl:gap-5 2xl:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4'
                                   }`}>
                                   {formData.serviceType === 'custom' ? (
                                        <>
                                             <div
                                                  className="flex flex-col h-full"
                                                  key="technical-audit">
                                                  {(() => {
                                                       const technicalAudit = getTechnicalAuditData()
                                                       return (
                                                            <ServiceOption
                                                                 title={technicalAudit.title}
                                                                 description={technicalAudit.description}
                                                                 bulletPoints={technicalAudit.bulletPoints}
                                                                 price={`${formData.currency === 'INR' ? '₹' : '$'}${technicalAudit.price?.toLocaleString()}`}
                                                                 selected={false}
                                                                 onClick={null}
                                                                 icon={Settings}
                                                                 showTooltip={false}
                                                                 isMandatory={true}
                                                                 isDisabled={true}
                                                                 forceWhiteBackground={true}
                                                            />
                                                       )
                                                  })()}
                                             </div>

                                             <div
                                                  className="flex flex-col h-full"
                                                  key="local-seo">
                                                  {(() => {
                                                       const localSEO = getLocalSEOData()
                                                       return (
                                                            <ServiceOption
                                                                 title={localSEO.title}
                                                                 description={localSEO.description}
                                                                 bulletPoints={localSEO.bulletPoints}
                                                                 price={`${formData.currency === 'INR' ? '₹' : '$'}${localSEO.price?.toLocaleString()}`}
                                                                 selected={false}
                                                                 onClick={null}
                                                                 icon={Package}
                                                                 showTooltip={false}
                                                                 isMandatory={true}
                                                                 isDisabled={true}
                                                                 forceWhiteBackground={true}
                                                            />
                                                       )
                                                  })()}
                                             </div>

                                             <div
                                                  className="flex flex-col h-full "
                                                  key="customize-plan">
                                                  <ServiceOption
                                                       title="Customize Your Plan"
                                                       description="Build your own custom service package with exactly what you need"
                                                       onClick={() => {
                                                            // Get projectId from URL if in edit mode
                                                            const urlParams = new URLSearchParams(window.location.search)
                                                            const projectId = urlParams.get('projectId')

                                                            if (projectId) {
                                                                 window.location.href = `/services?edit=true&projectId=${projectId}`
                                                            } else {
                                                                 window.location.href = '/services'
                                                            }
                                                       }}
                                                       isCustomizeButton={true}
                                                  />
                                             </div>
                                        </>
                                   ) : (
                                        services.map((service, index) => {
                                             return (
                                                  <ServiceOption
                                                       key={service._id || index}
                                                       title={service.name}
                                                       description={
                                                            service.description ||
                                                            'Comprehensive pre-configured service package designed for optimal results'
                                                       }
                                                       bulletPoints={service.bulletPoints}
                                                       price={`${formData.currency === 'INR' ? '₹' : '$'}${
                                                            formData.currency === 'INR'
                                                                 ? service.totalAmountInInr?.toLocaleString()
                                                                 : service.totalAmount?.toLocaleString()
                                                       }`}
                                                       selected={formData.preConfiguredService === service._id}
                                                       onClick={() => {
                                                            handlePreConfiguredServiceSelection(service._id)
                                                       }}
                                                       icon={Package}
                                                       showTooltip={false}
                                                       isPreConfigured={true}
                                                       handleSubmit={handleSubmit}
                                                       isRecommended={index === 2}
                                                  />
                                             )
                                        })
                                   )}

                                   {formData.serviceType === 'pre-configured' && services.length === 0 && !isLoading && (
                                        <div className="col-span-full p-4 md:p-6 bg-orange-50 rounded-lg md:rounded-xl border border-orange-200">
                                             <div className="text-center">
                                                  <Package className="h-12 w-12 text-orange-500 mx-auto mb-3" />
                                                  <h3 className="text-lg font-semibold text-orange-800 mb-2">No Services Available</h3>
                                                  <p className="text-orange-700 text-sm md:text-base">
                                                       Could not load pre-configured services. Please try refreshing the page or contact support.
                                                  </p>
                                             </div>
                                        </div>
                                   )}
                              </div>

                              {formData.serviceType === 'custom' && (
                                   <div className="mb-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
                                        <p className="text-gray-600">Want to know more about (Technical Audit, Local SEO)?</p>
                                        <a
                                             href="https://roispectrum.com/blogs/technical-and-local-seo-glossary"
                                             target="_blank"
                                             className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-800 font-medium hover:underline transition-colors whitespace-nowrap">
                                             Learn More <ArrowRight size={14} />
                                        </a>
                                   </div>
                              )}

                              {validationMessage && (
                                   <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-red-700 text-sm md:text-base">{validationMessage}</p>
                                   </div>
                              )}
                         </>
                    )}
               </div>
          </div>
     )
}

export default ServiceSelectionStep
