import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// Helper function to convert icon names to emojis
const getEmoji = (iconName) => {
     switch (iconName) {
          case 'confusion':
               return '😕'
          case 'thought-bubble':
               return '💭'
          case 'flying-money':
               return '💸'
          case 'angry-face':
               return '😠'
          case 'clock':
               return '⏰'
          default:
               return '📊'
     }
}

const WhyBrands = () => {
     const tableRef = useRef(null)
     const [activeRow, setActiveRow] = useState(null)

     const tableData = [
          {
               icon: 'confusion',
               pain: '"I never really know what they\'re doing."',
               traditional: "Vague monthly reports. No task-level visibility. You're left guessing.",
               platform: "Live dashboard shows every task, who's working on it, and what's next."
          },
          {
               icon: 'thought-bubble',
               pain: '"They rarely explain things in plain English."',
               traditional: "Technical jargon. Zero clarity. You're not part of the process.",
               platform: 'Everything explained clearly. AI + human support. Ask anything, get real answers.'
          },
          {
               icon: 'flying-money',
               pain: '"I paid for 3 months, saw nothing, and they blamed Google."',
               traditional: 'Locked contracts, no performance metrics, no accountability.',
               platform: 'Flexible monthly plans. Track rankings, traffic, and real ROI in real time.'
          },
          {
               icon: 'angry-face',
               pain: '"I can\'t choose what I want — they control everything."',
               traditional: 'You get what they give — no input, no say in strategy or execution.',
               platform: 'You choose the activities. Rate the work. Stay in control.'
          },
          {
               icon: 'clock',
               pain: '"They disappear after the sale."',
               traditional: 'Account managers go silent. Support is slow, updates are rare.',
               platform: 'Always connected: real people + WhatsApp alerts + fast support.'
          }
     ]

     const gradientStyle = {
          background:
               'linear-gradient(to top right, transparent, white, rgba(255, 228, 196, 0.1)), ' +
               'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.3))',
          position: 'relative',
          color: '#1f2937' // text-gray-800
     }
     useEffect(() => {
          // Auto-highlight rows sequentially
          const interval = setInterval(() => {
               setActiveRow((prev) => {
                    if (prev === null || prev >= tableData.length - 1) {
                         return 0
                    }
                    return prev + 1
               })
          }, 3000)

          return () => {
               clearInterval(interval)
          }
     }, [tableData.length])

     return (
          <div
               style={gradientStyle}
               id="why-roi"
               className="md:min-h-screen flex flex-col ">
               {/* Header with section title and logo */}
               <div className="w-full px-4 sm:px-8 py-3 sm:py-6 flex justify-between items-center">
                    <div className="flex items-center">
                         <ArrowRight
                              size={28}
                              className="mr-4"
                         />
                         <h2 className="text-lg sm:text-2xl font-bold text-orange-500">WHY US ?</h2>
                    </div>
               </div>

               {/* Main content */}
               <div className="px-4 sm:px-8 py-4 sm:py-8">
                    <h1 className="text-3xl sm:text-5xl text-center font-bold text-gray-900 leading-tight mb-6 sm:mb-12">
                         WHY BRANDS CHOOSE ROI SPECTRUM
                    </h1>

                    <div className="text-center mb-6 sm:mb-10">
                         <p className="text-lg sm:text-xl lg:text-2xl text-gray-800 mt-4">
                              The 5 reasons smart founders are switching to our platform
                         </p>
                    </div>

                    <div
                         ref={tableRef}
                         className="overflow-x-auto relative rounded-3xl shadow-lg">
                         <table className="w-full border-collapse">
                              <thead>
                                   <tr>
                                        <th className="border p-2 md:p-4 bg-gradient-to-r from-gray-100 to-gray-200 text-left font-bold w-1/3 rounded-tl-xl">
                                             <div className="flex items-center text-sm md:text-base lg:text-xl gap-2">
                                                  <div className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 flex items-center justify-center">
                                                       <span
                                                            role="img"
                                                            aria-label="Speech bubble"
                                                            className="text-xl md:text-2xl">
                                                            💬
                                                       </span>
                                                  </div>
                                                  <span className="hidden sm:inline">Real Pain Point</span> Business Owners
                                             </div>
                                        </th>
                                        <th className="border p-2 md:p-4 bg-gradient-to-r from-gray-100 to-gray-200 text-left font-bold w-1/3">
                                             <div className="flex items-center text-sm md:text-base lg:text-xl gap-2">
                                                  <div className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 flex items-center justify-center">
                                                       <span
                                                            role="img"
                                                            aria-label="Warning"
                                                            className="text-xl md:text-2xl">
                                                            ⚠️
                                                       </span>
                                                  </div>
                                                  Traditional SEO Agencies
                                             </div>
                                        </th>
                                        <th className="border p-2 md:p-4 bg-gradient-to-r from-blue-100 to-blue-200 text-left font-bold w-1/3 rounded-tr-xl">
                                             <div className="flex items-center text-sm md:text-base lg:text-xl gap-2">
                                                  <div className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 flex items-center justify-center">
                                                       <span
                                                            role="img"
                                                            aria-label="Sparkles"
                                                            className="text-xl md:text-2xl">
                                                            ✨
                                                       </span>
                                                  </div>
                                                  Our Platform
                                             </div>
                                        </th>
                                   </tr>
                              </thead>
                              <tbody>
                                   {tableData.map((row, index) => (
                                        <tr
                                             key={index}
                                             className={`relative ${activeRow === index ? 'bg-blue-50' : ''} hover:bg-blue-50 transition-colors duration-200`}
                                             onMouseEnter={() => setActiveRow(index)}
                                             onMouseLeave={() => setActiveRow(null)}>
                                             <td className="border p-2 md:p-4">
                                                  <div className="flex items-start gap-2">
                                                       <div
                                                            className={`w-6 h-6 md:w-8 md:h-8 flex-shrink-0 ${activeRow === index ? 'animate-pulse' : ''}`}>
                                                            <span
                                                                 className="text-xl md:text-2xl"
                                                                 role="img"
                                                                 aria-label={row.icon}>
                                                                 {getEmoji(row.icon)}
                                                            </span>
                                                       </div>
                                                       <span
                                                            className={`italic text-xs sm:text-sm md:text-base ${activeRow === index ? 'font-semibold text-black' : 'text-gray-700'}`}>
                                                            {row.pain}
                                                       </span>
                                                  </div>
                                             </td>
                                             <td
                                                  className={`border p-2 md:p-4 relative text-xs sm:text-sm md:text-base ${activeRow === index ? 'opacity-70' : ''}`}>
                                                  <div>{row.traditional}</div>
                                                  {activeRow === index && <div className="absolute inset-0 border-l-4 border-red-500" />}
                                             </td>
                                             <td className="border p-2 md:p-4 relative text-xs sm:text-sm md:text-base">
                                                  {activeRow === index && <div className="absolute inset-0 rounded-r-lg bg-blue-100 opacity-80" />}
                                                  <div className="relative z-10">
                                                       <div className={activeRow === index ? 'font-semibold' : ''}>{row.platform}</div>
                                                       {activeRow === index && (
                                                            <div className="absolute -right-2 top-1/2 -translate-y-1/2">
                                                                 <span
                                                                      className="text-green-500 text-xl md:text-2xl lg:text-3xl"
                                                                      role="img"
                                                                      aria-label="Checkmark">
                                                                      ✓
                                                                 </span>
                                                            </div>
                                                       )}
                                                  </div>
                                             </td>
                                        </tr>
                                   ))}
                              </tbody>
                         </table>
                    </div>
               </div>

               {/* Footer with page number */}
               {/* <div className="flex justify-end p-8 mt-auto">
        <span className="text-gray-500 text-sm">Page 008</span>
      </div> */}
          </div>
     )
}

export default WhyBrands
