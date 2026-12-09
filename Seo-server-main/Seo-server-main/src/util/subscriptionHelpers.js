/**
 * Subscription Helpers - Billing period calculations with end-of-month fallback
 */

const getLastDayOfMonth = (date) => {
     return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

/**
 * Add months with end-of-month fallback (preserves time)
 */
const addMonthsWithFallback = (fromDate, monthsToAdd, anchorDay) => {
     const result = new Date(fromDate)

     // Set day to 1 first to prevent overflow
     result.setDate(1)

     result.setMonth(result.getMonth() + monthsToAdd)

     const lastDay = getLastDayOfMonth(result)
     const targetDay = Math.min(anchorDay, lastDay)
     result.setDate(targetDay)

     const original = new Date(fromDate)
     result.setHours(original.getHours(), original.getMinutes(), original.getSeconds(), original.getMilliseconds())

     return result
}

export default {
     /**
      * Calculate period dates from billing cycle and anchor
      */
     calculatePeriodDates: (billingCycle, billingCycleAnchor) => {
          const anchorDate = new Date(billingCycleAnchor)
          const anchorDay = anchorDate.getDate()
          const currentPeriodStart = new Date(anchorDate)

          let monthsToAdd
          switch (billingCycle) {
               case 'MONTHLY':
                    monthsToAdd = 1
                    break
               case 'QUARTERLY':
                    monthsToAdd = 3
                    break
               case 'HALF_YEARLY':
                    monthsToAdd = 6
                    break
               case 'YEARLY':
                    monthsToAdd = 12
                    break
               default:
                    throw new Error(`Invalid billing cycle: ${billingCycle}`)
          }

          const currentPeriodEnd = addMonthsWithFallback(currentPeriodStart, monthsToAdd, anchorDay)

          const nextBillingDate = new Date(currentPeriodEnd)

          return {
               currentPeriodStart,
               currentPeriodEnd,
               nextBillingDate
          }
     },

     /**
      * Calculate current period number
      */
     calculateCurrentPeriodNumber: (billingCycle, billingCycleAnchor, currentPeriodEnd) => {
          const anchorDate = new Date(billingCycleAnchor)
          const periodEndDate = new Date(currentPeriodEnd)
          let periodNumber = 0

          switch (billingCycle) {
               case 'MONTHLY': {
                    periodNumber = (periodEndDate.getFullYear() - anchorDate.getFullYear()) * 12 + (periodEndDate.getMonth() - anchorDate.getMonth())
                    break
               }
               case 'QUARTERLY': {
                    const monthsDiff =
                         (periodEndDate.getFullYear() - anchorDate.getFullYear()) * 12 + (periodEndDate.getMonth() - anchorDate.getMonth())
                    periodNumber = Math.floor(monthsDiff / 3)
                    break
               }
               case 'HALF_YEARLY': {
                    const monthsDiff =
                         (periodEndDate.getFullYear() - anchorDate.getFullYear()) * 12 + (periodEndDate.getMonth() - anchorDate.getMonth())
                    periodNumber = Math.floor(monthsDiff / 6)
                    break
               }
               case 'YEARLY': {
                    periodNumber = periodEndDate.getFullYear() - anchorDate.getFullYear()
                    break
               }
          }

          return periodNumber
     },

     /**
      * Calculate next period dates for recurring payments
      */
     calculateNextPeriodDates: (billingCycle, billingCycleAnchor, currentPeriodNumber) => {
          const anchorDate = new Date(billingCycleAnchor)
          const anchorDay = anchorDate.getDate()

          let monthsToStart, monthsToEnd
          switch (billingCycle) {
               case 'MONTHLY':
                    monthsToStart = currentPeriodNumber
                    monthsToEnd = currentPeriodNumber + 1
                    break
               case 'QUARTERLY':
                    monthsToStart = currentPeriodNumber * 3
                    monthsToEnd = (currentPeriodNumber + 1) * 3
                    break
               case 'HALF_YEARLY':
                    monthsToStart = currentPeriodNumber * 6
                    monthsToEnd = (currentPeriodNumber + 1) * 6
                    break
               case 'YEARLY':
                    monthsToStart = currentPeriodNumber
                    monthsToEnd = currentPeriodNumber + 1
                    break
               default:
                    throw new Error(`Invalid billing cycle: ${billingCycle}`)
          }

          const currentPeriodStart = addMonthsWithFallback(anchorDate, monthsToStart, anchorDay)
          const currentPeriodEnd = addMonthsWithFallback(anchorDate, monthsToEnd, anchorDay)

          const nextBillingDate = new Date(currentPeriodEnd)

          return {
               currentPeriodStart,
               currentPeriodEnd,
               nextBillingDate
          }
     },

     /**
      * Calculate next period from current billing date
      */
     calculateNextPeriodFromBillingDate: (billingCycle, currentNextBillingDate) => {
          const billingDate = new Date(currentNextBillingDate)
          const anchorDay = billingDate.getDate()
          const currentPeriodStart = new Date(billingDate)

          let monthsToAdd
          switch (billingCycle) {
               case 'MONTHLY':
                    monthsToAdd = 1
                    break
               case 'QUARTERLY':
                    monthsToAdd = 3
                    break
               case 'HALF_YEARLY':
                    monthsToAdd = 6
                    break
               case 'YEARLY':
                    monthsToAdd = 12
                    break
               default:
                    throw new Error(`Invalid billing cycle: ${billingCycle}`)
          }

          const currentPeriodEnd = addMonthsWithFallback(currentPeriodStart, monthsToAdd, anchorDay)

          const nextBillingDate = new Date(currentPeriodEnd)

          return {
               currentPeriodStart,
               currentPeriodEnd,
               nextBillingDate
          }
     }
}
