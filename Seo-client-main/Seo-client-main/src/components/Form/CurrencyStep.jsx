'use client'

import { Check } from 'lucide-react'

const CurrencyOption = ({ label, icon, selected, onClick }) => (
     <div
          onClick={onClick}
          className={`flex items-center gap-2 md:gap-3 px-3 md:px-5 py-3 md:py-4 rounded-lg md:rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
               selected
                    ? 'bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white shadow-[0_4px_15px_-2px_rgba(249,115,22,0.4)] md:shadow-[0_10px_25px_-5px_rgba(249,115,22,0.5)]'
                    : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-200 hover:shadow-md md:hover:shadow-lg'
          }`}>
          <div
               className={`flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full ${selected ? 'bg-white bg-opacity-20' : 'bg-orange-50'}`}>
               <span className={`text-lg md:text-xl ${selected ? 'text-white' : 'text-orange-500'}`}>{icon}</span>
          </div>
          <span className={`font-medium text-sm md:text-base ${selected ? 'text-white' : 'text-gray-800'}`}>{label}</span>
          {selected && (
               <div className="ml-auto bg-white bg-opacity-20 rounded-full p-1">
                    <Check
                         size={14}
                         className="text-white md:hidden"
                    />
                    <Check
                         size={16}
                         className="text-white hidden md:block"
                    />
               </div>
          )}
     </div>
)
const CurrencyStep = ({ formData, handleCurrencyChange }) => {
     return (
          <div className="relative p-4 md:p-8 max-w-5xl mx-auto rounded-lg md:rounded-2xl bg-[#fff6ec] border-2 border-gray-300 shadow-none md:shadow-2xl">
               {/* Decorative elements - hidden on mobile */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-full blur-2xl -z-10 hidden md:block" />
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-orange-500/10 to-yellow-500/5 rounded-full blur-xl -z-10 hidden md:block" />

               <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">Currency</h2>
               <p className="text-base md:text-lg text-gray-600 mb-4 md:mb-6">Select your preferred currency for payments</p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-8">
                    <CurrencyOption
                         value="USD"
                         label="USD"
                         icon="$"
                         selected={formData.currency === 'USD'}
                         onClick={() => handleCurrencyChange('USD')}
                    />
                    {/* <CurrencyOption
                         value="INR"
                         label="INR"
                         icon="₹"
                         selected={formData.currency === 'INR'}
                         onClick={() => handleCurrencyChange('INR')}
                    /> */}
               </div>
          </div>
     )
}

export default CurrencyStep
