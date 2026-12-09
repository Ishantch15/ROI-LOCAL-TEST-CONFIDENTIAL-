'use client'

import { cn } from '@/lib/utils'
import { MinusIcon, TrendingUp, TrendingDown } from 'lucide-react'

export const MetricCard = ({ title, metric, isSelected = false, onClick, metricKey, isLastItem }) => {
     const { value: currentValue, previousValue, change, direction } = metric || { value: '-', previousValue: null, change: null, direction: null }

     const displayValue = currentValue !== undefined && currentValue !== null ? currentValue : '-'

     const hasComparisonData =
          previousValue != null && previousValue !== '' && change != null && change !== '' && direction != null && direction !== ''

     let IconComponent = MinusIcon
     let changeBadgeClasses = 'bg-slate-100 text-slate-700 dark:bg-slate-700/20 dark:text-slate-400'

     if (hasComparisonData) {
          const changeNum = Number.parseFloat(change)
          if (direction === 'up' || (direction !== 'down' && !isNaN(changeNum) && changeNum > 0)) {
               IconComponent = TrendingUp
               changeBadgeClasses = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
          } else if (direction === 'down' || (direction !== 'up' && !isNaN(changeNum) && changeNum < 0)) {
               IconComponent = TrendingDown
               changeBadgeClasses = 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
          }
     }

     return (
          <div
               className={cn(
                    'flex-grow flex-shrink-0 basis-auto min-w-[150px] sm:min-w-[170px] cursor-pointer px-3 py-2 text-center group',
                    !isLastItem && 'border-r border-slate-200 dark:border-slate-700'
               )}
               onClick={() => onClick(metricKey)}
               role="button"
               tabIndex={0}
               onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick(metricKey)}
               aria-pressed={isSelected}>
               <div
                    className={cn(
                         'text-xs font-medium uppercase tracking-wider mb-0.5 truncate',
                         isSelected
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                    )}
                    title={title}>
                    {title}
               </div>

               <div
                    className={cn(
                         'text-2xl font-semibold truncate',
                         isSelected
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-slate-100'
                    )}
                    title={String(displayValue)}>
                    {displayValue}
               </div>

               {hasComparisonData ? (
                    <div className="flex items-center justify-center text-xs space-x-1.5 min-h-[1.25rem] mt-1.5">
                         <span className={cn('text-slate-500 dark:text-slate-400', isSelected && 'text-blue-500 dark:text-blue-300')}>
                              vs {previousValue}
                         </span>
                         <span className={cn('flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold', changeBadgeClasses)}>
                              <IconComponent className="w-3 h-3" />
                              {`${Number.parseFloat(change) > 0 && !String(change).startsWith('+') ? '+' : ''}${change}%`}
                         </span>
                    </div>
               ) : (
                    <div className="min-h-[1.25rem]" />
               )}
          </div>
     )
}
