'use client'

import { useRef } from 'react'
import { Plus, X } from 'lucide-react'

const KeywordsStep = ({ formData, addKeyword, removeKeyword, validationMessage }) => {
     const keywordInputRef = useRef(null)

     const handleKeyDown = (e) => {
          // Handle comma, Enter key, or Tab key
          if (e.key === ',' || e.key === 'Enter' || e.key === 'Tab') {
               e.preventDefault() // Prevent default behavior (like form submission for Enter)
               const currentValue = e.target.value?.trim()

               if (currentValue) {
                    addKeyword(currentValue)
                    e.target.value = ''
               }
          }
     }

     return (
          <div className="relative max-w-5xl mx-auto p-4 md:p-8 rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl">
               {/* Decorative elements - hidden on mobile */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

               <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">Focus Keywords</h2>
               <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">Add keywords you want to rank for in search engines</p>
               <div className="flex gap-2 mb-3 md:mb-4">
                    <input
                         type="text"
                         ref={keywordInputRef}
                         placeholder="Add Keyword"
                         onKeyDown={(e) => handleKeyDown(e)}
                         className="w-full bg-white border-2 border-gray-300 rounded-lg md:rounded-2xl px-3 md:px-4 py-2 md:py-3 text-sm md:text-base text-gray-700 focus:outline-none focus:border-orange-500 focus:ring-1 md:focus:ring-2 focus:ring-orange-300 shadow-none md:shadow-sm placeholder-gray-400"
                    />
                    <button
                         onClick={() => {
                              const input = keywordInputRef.current
                              if (input?.value) {
                                   addKeyword(input.value)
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
                    {formData.focusKeywords.map((keyword, index) => (
                         <div
                              key={index}
                              className="flex items-center bg-gradient-to-r from-orange-500 to-orange-600 text-white px-2 md:px-3 py-1 md:py-1.5 text-sm md:text-base rounded-full shadow-sm">
                              {keyword}
                              <button
                                   onClick={() => removeKeyword(index)}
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
          </div>
     )
}

export default KeywordsStep
