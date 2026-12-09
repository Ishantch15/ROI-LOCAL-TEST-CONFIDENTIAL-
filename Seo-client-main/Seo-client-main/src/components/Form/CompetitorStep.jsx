'use client'

import { useRef } from 'react'
import { Plus, X } from 'lucide-react'

const CompetitorStep = ({ formData, protocol, handleProtocolChange, addCompetitor, removeCompetitor, validationMessage }) => {
     const competitorInputRef = useRef(null)
     // const gaSwitchRef = useRef(null)
     // const seoSwitchRef = useRef(null)

     // Add this function to handle input changes and strip protocols
     const handleCompetitorInput = (e) => {
          // Strip any protocol prefix from pasted URLs
          const value = e.target.value.replace(/^(https?:\/\/)/i, '')

          // Update the input field with the cleaned value
          competitorInputRef.current.value = value
     }

     return (
          <div className="relative p-4 md:p-8 max-w-5xl mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl">
               {/* Decorative elements - hidden on mobile */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

               <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">Competitor Websites</h2>
               <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">Add up to 2 competitor websites for analysis</p>
               <div className="flex gap-2 mb-3 md:mb-4">
                    <div className="flex w-full">
                         <select
                              value={protocol}
                              onChange={handleProtocolChange}
                              className="w-24 md:w-32 bg-white border-2 border-gray-300 rounded-l-lg md:rounded-l-2xl px-2 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 font-normal focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm">
                              <option
                                   value="http://"
                                   className="font-normal">
                                   HTTP
                              </option>
                              <option
                                   value="https://"
                                   className="font-normal">
                                   HTTPS
                              </option>
                         </select>
                         <input
                              type="text"
                              ref={competitorInputRef}
                              placeholder="Enter domain (e.g., competitor.com)"
                              onChange={handleCompetitorInput}
                              onPaste={(e) => {
                                   // Wait for the paste to complete then clean it
                                   setTimeout(() => handleCompetitorInput(e), 0)
                              }}
                              className="w-full bg-white border-2 border-gray-300 border-l-0 rounded-r-lg md:rounded-r-2xl px-3 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm placeholder-gray-400"
                         />
                    </div>
                    <button
                         onClick={() => {
                              const input = competitorInputRef.current
                              if (input?.value) {
                                   addCompetitor(input.value)
                                   input.value = ''
                                   input.focus()
                              }
                         }}
                         className="p-2 md:p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg md:rounded-xl hover:shadow-lg text-white transition-all">
                         <Plus
                              size={20}
                              className="md:hidden"
                         />
                         <Plus
                              size={24}
                              className="hidden md:block"
                         />
                    </button>
               </div>
               <div className="flex flex-wrap gap-2">
                    {formData.competitorWebsites.map((site, index) => (
                         <div
                              key={index}
                              className="flex items-center bg-gradient-to-r from-orange-500 to-orange-600 text-white px-2 md:px-3 py-1 md:py-1.5 text-xs md:text-sm rounded-full shadow-sm">
                              {site}
                              <button
                                   onClick={() => removeCompetitor(index)}
                                   className="ml-1 md:ml-2 bg-white bg-opacity-20 rounded-full h-4 w-4 md:h-5 md:w-5 flex items-center justify-center text-white hover:bg-opacity-30">
                                   <X
                                        size={10}
                                        className="md:hidden"
                                   />
                                   <X
                                        size={12}
                                        className="hidden md:block"
                                   />
                              </button>
                         </div>
                    ))}
               </div>
               {validationMessage && (
                    <div className="flex items-center mt-3 md:mt-4 text-red-500 font-medium text-sm md:text-base">
                         <div className="mr-2 flex-shrink-0">⚠️</div>
                         <p>{validationMessage}</p>
                    </div>
               )}

               {/* <div className="mt-10 space-y-5">
                    <div className="flex items-center">
                         <input
                              type="checkbox"
                              id="googleAnalytics"
                              ref={gaSwitchRef}
                              checked={formData.includeGoogleAnalytics}
                              onChange={(e) => setFormData({ ...formData, includeGoogleAnalytics: e.target.checked })}
                              className="mr-3.5 h-5 w-5 rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                         />
                         <label
                              htmlFor="googleAnalytics"
                              className="text-gray-700 text-lg">
                              Include Google Analytics setup
                         </label>
                    </div>

                    <div className="flex items-center">
                         <input
                              type="checkbox"
                              id="seoAudit"
                              ref={seoSwitchRef}
                              checked={formData.includeSEOAudit}
                              onChange={(e) => setFormData({ ...formData, includeSEOAudit: e.target.checked })}
                              className="mr-3.5 h-5 w-5 rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                         />
                         <label
                              htmlFor="seoAudit"
                              className="text-gray-700 text-lg">
                              Include SEO Audit
                         </label>
                    </div>
               </div> */}

               {/* Submit button removed since this is no longer the final step */}
          </div>
     )
}

export default CompetitorStep
