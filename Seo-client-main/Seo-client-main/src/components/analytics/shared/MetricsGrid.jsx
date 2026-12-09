'use client'

import { useRef, useState, useEffect, useLayoutEffect } from 'react'
import { MetricCard } from './MetricCard'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const metricsDisplayConfig = [
     { title: 'SESSIONS', dataKey: 'sessions' },
     { title: 'ENGAGED SESSIONS', dataKey: 'engagedSessions' },
     { title: 'NEW USERS', dataKey: 'newUsers' },
     { title: 'USERS', dataKey: 'users' },
     { title: 'VIEWS', dataKey: 'views' },
     { title: 'AVG.ENGAGEMENT TIME', dataKey: 'avgEngagementTime' },
     { title: 'ENGAGEMENT RATE', dataKey: 'engagementRate' },
     { title: 'CONVERSIONS', dataKey: 'conversions' },
     { title: 'GOAL VALUE', dataKey: 'goalValue' }
]

// Color palette for rotating metric cards - same as Activities component
const cardColorPalette = [
     {
          gradient: 'from-orange-50 to-orange-100',
          text: 'text-orange-900',
          progress: 'bg-orange-500',
          border: 'border-orange-200',
          badge: 'bg-orange-100 text-orange-800 border-orange-200'
     },
     {
          gradient: 'from-teal-50 to-teal-100',
          text: 'text-teal-900',
          progress: 'bg-teal-500',
          border: 'border-teal-200',
          badge: 'bg-teal-100 text-teal-800 border-teal-200'
     },
     {
          gradient: 'from-rose-50 to-rose-100',
          text: 'text-rose-900',
          progress: 'bg-rose-500',
          border: 'border-rose-200',
          badge: 'bg-rose-100 text-rose-800 border-rose-200'
     },
     {
          gradient: 'from-blue-50 to-blue-100',
          text: 'text-blue-900',
          progress: 'bg-blue-500',
          border: 'border-blue-200',
          badge: 'bg-blue-100 text-blue-800 border-blue-200'
     },
     {
          gradient: 'from-violet-50 to-violet-100',
          text: 'text-violet-900',
          progress: 'bg-violet-500',
          border: 'border-violet-200',
          badge: 'bg-violet-100 text-violet-800 border-violet-200'
     },
     {
          gradient: 'from-emerald-50 to-emerald-100',
          text: 'text-emerald-900',
          progress: 'bg-emerald-500',
          border: 'border-emerald-200',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
     }
]

export const MetricsGrid = ({
     overview,
     selectedMetric,
     setSelectedMetric,
     metricsFilter = null // Optional filter array for specific metrics
}) => {
     const scrollContainerRef = useRef(null)
     const [canScrollLeft, setCanScrollLeft] = useState(false)
     const [canScrollRight, setCanScrollRight] = useState(false)

     const SCROLL_AMOUNT_PERCENT = 0.7 // Scroll by 70% of visible width

     // Filter metrics based on metricsFilter prop and available data
     const filteredMetricsConfig = metricsDisplayConfig.filter((metricConfig) => {
          // If metricsFilter is provided, only include metrics in the filter
          if (metricsFilter && !metricsFilter.includes(metricConfig.dataKey)) {
               return false
          }

          // Only include metrics that have data
          return overview && overview[metricConfig.dataKey] && overview[metricConfig.dataKey].value !== undefined
     })

     const checkScrollability = () => {
          const container = scrollContainerRef.current
          if (container) {
               const currentScrollLeft = container.scrollLeft
               const currentScrollWidth = container.scrollWidth
               const currentClientWidth = container.clientWidth

               setCanScrollLeft(currentScrollLeft > 0)
               setCanScrollRight(currentScrollLeft < currentScrollWidth - currentClientWidth - 1)
          } else {
               setCanScrollLeft(false)
               setCanScrollRight(false)
          }
     }

     useEffect(() => {
          const container = scrollContainerRef.current
          if (container) {
               checkScrollability()
               window.addEventListener('resize', checkScrollability)
               return () => window.removeEventListener('resize', checkScrollability)
          }
     }, [overview, metricsFilter])

     useLayoutEffect(() => {
          checkScrollability()
     }, [overview, metricsFilter])

     const handleScroll = (direction) => {
          const container = scrollContainerRef.current
          if (container) {
               const scrollAmount = container.clientWidth * SCROLL_AMOUNT_PERCENT
               const newScrollLeft = direction === 'left' ? container.scrollLeft - scrollAmount : container.scrollLeft + scrollAmount

               container.scrollTo({
                    left: newScrollLeft,
                    behavior: 'smooth'
               })
          }
     }

     return (
          <div className="relative flex items-center group">
               {canScrollLeft && (
                    <button
                         onClick={() => handleScroll('left')}
                         aria-label="Scroll left"
                         className="absolute -left-8 top-1/2 -translate-y-1/2 z-20 p-2 bg-blue-400/50 dark:bg-slate-800/70 rounded-full shadow-lg hover:bg-blue-400/60 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-opacity opacity-100 group-hover:opacity-100">
                         <ChevronLeftIcon className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                    </button>
               )}
               <div
                    ref={scrollContainerRef}
                    onScroll={checkScrollability}
                    className={cn(
                         'flex flex-row items-stretch overflow-x-auto scroll-smooth py-1',
                         'hide-native-scrollbar' // Replaced 'scrollbar-hide' with our custom class
                    )}>
                    <div className="flex flex-row gap-3 px-1">
                         {' '}
                         {/* Added gap-3 and px-1 */}
                         {filteredMetricsConfig.map((metricConfig, index) => {
                              // Get rotating color based on index
                              const cardColor = cardColorPalette[index % cardColorPalette.length]

                              return (
                                   <div
                                        key={metricConfig.dataKey}
                                        className={`bg-gradient-to-br ${cardColor.gradient} border ${cardColor.border} rounded-lg shadow-sm flex-shrink-0`}>
                                        {' '}
                                        {/* Added rounded-lg and flex-shrink-0 */}
                                        <MetricCard
                                             title={metricConfig.title}
                                             metric={overview && overview[metricConfig.dataKey] ? overview[metricConfig.dataKey] : { value: '-' }}
                                             isSelected={selectedMetric === metricConfig.dataKey}
                                             onClick={setSelectedMetric}
                                             metricKey={metricConfig.dataKey}
                                             isLastItem={index === filteredMetricsConfig.length - 1}
                                             // Pass color props to MetricCard if needed
                                             cardColor={cardColor}
                                        />
                                   </div>
                              )
                         })}
                    </div>
               </div>
               {canScrollRight && (
                    <button
                         onClick={() => handleScroll('right')}
                         aria-label="Scroll right"
                         className="absolute -right-8 top-1/2 -translate-y-1/2 z-20 p-2 bg-blue-400/50 dark:bg-slate-800/70 rounded-full shadow-lg hover:bg-blue-400/60 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700 transition-opacity opacity-100 group-hover:opacity-100">
                         <ChevronRightIcon className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                    </button>
               )}
          </div>
     )
}
