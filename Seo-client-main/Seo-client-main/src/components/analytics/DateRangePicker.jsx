'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { CalendarIcon } from 'lucide-react'
import { format, subDays, subMonths, subYears, startOfMonth, endOfMonth, startOfYear, endOfYear, isEqual as dateFnsIsEqual } from 'date-fns'
import { cn } from '@/lib/utils'

const DATE_PRESETS = [
     {
          label: 'Last 7 days',
          value: 'last_7_days',
          getRange: () => ({ startDate: subDays(new Date(), 6), endDate: new Date() })
     },
     {
          label: 'Last 30 days',
          value: 'last_30_days',
          getRange: () => ({ startDate: subDays(new Date(), 29), endDate: new Date() })
     },
     // ... other presets
     {
          label: 'Last 90 days',
          value: 'last_90_days',
          getRange: () => ({ startDate: subDays(new Date(), 89), endDate: new Date() })
     },
     {
          label: 'This month',
          value: 'this_month',
          getRange: () => ({ startDate: startOfMonth(new Date()), endDate: new Date() })
     },
     {
          label: 'Last month',
          value: 'last_month',
          getRange: () => ({
               startDate: startOfMonth(subMonths(new Date(), 1)),
               endDate: endOfMonth(subMonths(new Date(), 1))
          })
     },
     {
          label: 'This year',
          value: 'this_year',
          getRange: () => ({ startDate: startOfYear(new Date()), endDate: new Date() })
     },
     {
          label: 'Last year',
          value: 'last_year',
          getRange: () => ({ startDate: startOfYear(subYears(new Date(), 1)), endDate: endOfYear(subYears(new Date(), 1)) })
     }
]

const COMPARE_OPTIONS = [
     { label: 'Previous period', value: 'previous_period' },
     { label: 'Previous year', value: 'previous_year' }
]

const formatDateForGA = (date) => {
     if (!date) return null
     return format(date, 'yyyy-MM-dd')
}

const calculateCompareRange = (startDate, endDate, type) => {
     if (!startDate || !endDate || !type) return null
     const start = new Date(startDate)
     const end = new Date(endDate)
     const diffInDays = (end.getTime() - start.getTime()) / (1000 * 3600 * 24)
     if (type === 'previous_period') {
          const newStartDate = subDays(start, diffInDays + 1)
          const newEndDate = subDays(start, 1)
          return { startDate: newStartDate, endDate: newEndDate }
     } else if (type === 'previous_year') {
          const newStartDate = subYears(start, 1)
          const newEndDate = subYears(end, 1)
          return { startDate: newStartDate, endDate: newEndDate }
     }
     return null
}

export default function DateRangePicker({
     dateRange,
     compareRange,
     onDateRangeChange,
     onCompareRangeChange,
     onCompareEnabledChange,
     setApplyHandler
}) {
     const [pendingSelectedPreset, setPendingSelectedPreset] = useState('last_30_days')
     const [pendingCustomStartDate, setPendingCustomStartDate] = useState(null)
     const [pendingCustomEndDate, setPendingCustomEndDate] = useState(null)
     const [pendingIsCompareEnabled, setPendingIsCompareEnabled] = useState(false)
     const [pendingCompareType, setPendingCompareType] = useState('previous_period')
     const [isCustomRangeActive, setIsCustomRangeActive] = useState(false)

     const initializePendingStates = useCallback(() => {
          if (dateRange?.startDateObj && dateRange?.endDateObj) {
               setPendingCustomStartDate(dateRange.startDateObj)
               setPendingCustomEndDate(dateRange.endDateObj)
               const normDate = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
               const matchingPreset = DATE_PRESETS.find((p) => {
                    const range = p.getRange()
                    return (
                         dateFnsIsEqual(normDate(range.startDate), normDate(dateRange.startDateObj)) &&
                         dateFnsIsEqual(normDate(range.endDate), normDate(dateRange.endDateObj))
                    )
               })
               if (matchingPreset) {
                    setPendingSelectedPreset(matchingPreset.value)
                    setIsCustomRangeActive(false)
               } else {
                    setPendingSelectedPreset('')
                    setIsCustomRangeActive(true)
               }
          } else {
               const defaultPreset = DATE_PRESETS.find((p) => p.value === 'last_30_days')
               if (defaultPreset) {
                    const range = defaultPreset.getRange()
                    setPendingCustomStartDate(range.startDate)
                    setPendingCustomEndDate(range.endDate)
                    setPendingSelectedPreset('last_30_days')
                    setIsCustomRangeActive(false)
               }
          }
          setPendingIsCompareEnabled(!!compareRange)
     }, [dateRange, compareRange])

     useEffect(() => {
          if (!dateRange?.startDateObj || !dateRange?.endDateObj) {
               const defaultPreset = DATE_PRESETS.find((p) => p.value === 'last_30_days')
               if (defaultPreset) {
                    const range = defaultPreset.getRange()
                    const formattedRange = {
                         startDate: formatDateForGA(range.startDate),
                         endDate: formatDateForGA(range.endDate),
                         startDateObj: range.startDate,
                         endDateObj: range.endDate
                    }
                    onDateRangeChange(formattedRange)
                    if (onCompareRangeChange) onCompareRangeChange(null)
                    if (onCompareEnabledChange) onCompareEnabledChange(false)
               }
          }
          initializePendingStates()
     }, [])

     useEffect(() => {
          initializePendingStates()
     }, [dateRange, compareRange, initializePendingStates])

     const handlePresetSelect = (presetValue) => {
          setPendingSelectedPreset(presetValue)
          setIsCustomRangeActive(false)
          const preset = DATE_PRESETS.find((p) => p.value === presetValue)
          if (preset) {
               const range = preset.getRange()
               setPendingCustomStartDate(range.startDate)
               setPendingCustomEndDate(range.endDate)
          }
     }

     const handleCustomStartDateSelect = (date) => {
          setPendingCustomStartDate(date)
          setPendingSelectedPreset('')
          setIsCustomRangeActive(true)
     }

     const handleCustomEndDateSelect = (date) => {
          setPendingCustomEndDate(date)
          setPendingSelectedPreset('')
          setIsCustomRangeActive(true)
     }

     const handleApplyChanges = useCallback(() => {
          if (!pendingCustomStartDate || !pendingCustomEndDate) {
               return false
          }
          const newDateRange = {
               startDate: formatDateForGA(pendingCustomStartDate),
               endDate: formatDateForGA(pendingCustomEndDate),
               startDateObj: pendingCustomStartDate,
               endDateObj: pendingCustomEndDate
          }
          onDateRangeChange(newDateRange)
          if (onCompareEnabledChange) onCompareEnabledChange(pendingIsCompareEnabled)
          if (pendingIsCompareEnabled) {
               const newCompareDates = calculateCompareRange(pendingCustomStartDate, pendingCustomEndDate, pendingCompareType)
               if (newCompareDates) {
                    const formattedCompareRange = {
                         startDate: formatDateForGA(newCompareDates.startDate),
                         endDate: formatDateForGA(newCompareDates.endDate),
                         startDateObj: newCompareDates.startDate,
                         endDateObj: newCompareDates.endDate
                    }
                    if (onCompareRangeChange) onCompareRangeChange(formattedCompareRange)
               } else {
                    if (onCompareRangeChange) onCompareRangeChange(null)
               }
          } else {
               if (onCompareRangeChange) onCompareRangeChange(null)
          }
          return true
     }, [
          pendingCustomStartDate,
          pendingCustomEndDate,
          pendingIsCompareEnabled,
          pendingCompareType,
          onDateRangeChange,
          onCompareEnabledChange,
          onCompareRangeChange
     ])

     useEffect(() => {
          if (setApplyHandler) {
               setApplyHandler(() => handleApplyChanges)
          }
     }, [setApplyHandler, handleApplyChanges])

     const focusRingClasses = 'focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'

     return (
          <Card className="bg-transparent shadow-none border-none">
               <CardContent className="p-0">
                    <div className="space-y-4">
                         <div>
                              <Label
                                   htmlFor="quick-select-preset"
                                   className="text-sm font-medium">
                                   Quick Select
                              </Label>
                              <Select
                                   value={isCustomRangeActive ? '' : pendingSelectedPreset}
                                   onValueChange={handlePresetSelect}>
                                   <SelectTrigger
                                        id="quick-select-preset"
                                        className={cn('w-full mt-1', focusRingClasses)}>
                                        <SelectValue placeholder="Choose a preset" />
                                   </SelectTrigger>
                                   <SelectContent>
                                        {DATE_PRESETS.map((preset) => (
                                             <SelectItem
                                                  key={preset.value}
                                                  value={preset.value}>
                                                  {preset.label}
                                             </SelectItem>
                                        ))}
                                   </SelectContent>
                              </Select>
                         </div>

                         <div>
                              <Label className="text-sm font-medium">Custom Range</Label>
                              <div className="flex flex-col sm:flex-row gap-2 mt-1">
                                   <Popover>
                                        <PopoverTrigger asChild>
                                             <Button
                                                  variant="outline"
                                                  className={cn('flex-1 justify-start text-left font-normal', focusRingClasses)}>
                                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                                  {pendingCustomStartDate ? format(pendingCustomStartDate, 'MMM dd, yyyy') : 'Start date'}
                                             </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                             <Calendar
                                                  mode="single"
                                                  selected={pendingCustomStartDate}
                                                  onSelect={handleCustomStartDateSelect}
                                                  disabled={(date) => pendingCustomEndDate && date > pendingCustomEndDate}
                                                  initialFocus
                                             />
                                        </PopoverContent>
                                   </Popover>

                                   <Popover>
                                        <PopoverTrigger asChild>
                                             <Button
                                                  variant="outline"
                                                  className={cn('flex-1 justify-start text-left font-normal', focusRingClasses)}>
                                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                                  {pendingCustomEndDate ? format(pendingCustomEndDate, 'MMM dd, yyyy') : 'End date'}
                                             </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                             <Calendar
                                                  mode="single"
                                                  selected={pendingCustomEndDate}
                                                  onSelect={handleCustomEndDateSelect}
                                                  disabled={(date) => pendingCustomStartDate && date < pendingCustomStartDate}
                                                  initialFocus
                                             />
                                        </PopoverContent>
                                   </Popover>
                              </div>
                         </div>

                         <div className="flex items-center justify-between">
                              <Label
                                   htmlFor="compare-toggle"
                                   className="text-sm font-medium">
                                   Compare to
                              </Label>
                              <Switch
                                   id="compare-toggle"
                                   checked={pendingIsCompareEnabled}
                                   onCheckedChange={setPendingIsCompareEnabled}
                                   // className="focus:ring-orange-500" // Shadcn switch might handle primary color theming for active state
                              />
                         </div>

                         {pendingIsCompareEnabled && (
                              <div>
                                   <Label
                                        htmlFor="compare-type-select"
                                        className="sr-only">
                                        Compare Type
                                   </Label>
                                   <Select
                                        value={pendingCompareType}
                                        onValueChange={setPendingCompareType}>
                                        <SelectTrigger
                                             id="compare-type-select"
                                             className={cn('w-full', focusRingClasses)}>
                                             <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                             {COMPARE_OPTIONS.map((option) => (
                                                  <SelectItem
                                                       key={option.value}
                                                       value={option.value}>
                                                       {option.label}
                                                  </SelectItem>
                                             ))}
                                        </SelectContent>
                                   </Select>
                              </div>
                         )}
                    </div>
               </CardContent>
          </Card>
     )
}
