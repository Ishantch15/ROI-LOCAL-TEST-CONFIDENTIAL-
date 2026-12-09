export default {
     /**
      * Formats duration from seconds to 'Xm Ys' or 'Xs'.
      */
     formatDuration(seconds) {
          const secs = parseInt(seconds, 10)
          if (isNaN(secs)) return '0s'
          if (secs < 60) return `${secs}s`
          const mins = Math.floor(secs / 60)
          const remainingSecs = secs % 60
          return `${mins}m ${remainingSecs}s`
     },
     /**
      * Formats a fractional value (0 to 1) into 'X.YY%'.
      */
     formatPercentage(value) {
          const floatValue = parseFloat(value)
          if (isNaN(floatValue)) return '0.00%'
          return `${(floatValue * 100).toFixed(2)}%`
     },
     /**
      * Formats numbers using 'K' for thousands, 'M' for millions.
      */
     formatNumberK(numStr) {
          const num = parseFloat(numStr)
          if (isNaN(num)) return '0'

          if (Math.abs(num) >= 1000000) {
               return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
          }
          if (Math.abs(num) >= 1000) {
               return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
          }
          return Math.round(num).toString()
     },
     /**
      * Calculates change between current and previous values.
      * Returns percentage change for numbers, and percentage point change for rates.
      */
     calculateChange(current, previous, isRate = false) {
          const currentVal = parseFloat(current)
          const previousVal = parseFloat(previous)

          if (isNaN(currentVal) || isNaN(previousVal)) {
               return { change: '0.0', direction: 'none' }
          }

          let change
          if (isRate) {
               change = (currentVal - previousVal) * 100 // Percentage point change
          } else if (previousVal === 0) {
               change = currentVal > 0 ? 100.0 : 0.0 // % change (handle division by zero)
          } else {
               change = ((currentVal - previousVal) / previousVal) * 100 // % change
          }

          // Avoid -0.0
          if (change > -0.05 && change < 0.05) change = 0.0

          const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'none'

          return {
               change: change.toFixed(1),
               direction: direction
          }
     },

     /**
      * Helper function to build metric object with comparison
      */
     buildMetricWithComparison(current, previous, formatFunc, percentage = null) {
          const result = {
               value: formatFunc(current)
          }

          if (percentage) {
               result.percentage = percentage
          }

          if (previous !== undefined && previous !== null) {
               const changeInfo = this.calculateChange(current, previous)
               result.previousValue = formatFunc(previous)
               result.change = changeInfo.change
               result.direction = changeInfo.direction
          }

          return result
     },

     /**
      * Processes overall metrics including comparison data.
      */
     processOverallMetricsWithComparison(currentData, previousData) {
          const getMetricValue = (data, index, defaultValue = '0') => {
               return data?.rows?.[0]?.metricValues?.[index]?.value ?? defaultValue
          }

          // Extract current metrics
          const currentMetrics = {
               sessions: getMetricValue(currentData, 0),
               engagedSessions: getMetricValue(currentData, 1),
               newUsers: getMetricValue(currentData, 2),
               totalUsers: getMetricValue(currentData, 3),
               views: getMetricValue(currentData, 4),
               avgSessionDuration: getMetricValue(currentData, 5),
               engagementRate: getMetricValue(currentData, 6),
               conversions: getMetricValue(currentData, 7)
          }

          const hasPreviousData = previousData && previousData.rows && previousData.rows.length > 0

          // Extract previous metrics
          const previousMetrics = {
               sessions: getMetricValue(previousData, 0),
               engagedSessions: getMetricValue(previousData, 1),
               newUsers: getMetricValue(previousData, 2),
               totalUsers: getMetricValue(previousData, 3),
               views: getMetricValue(previousData, 4),
               avgSessionDuration: getMetricValue(previousData, 5),
               engagementRate: getMetricValue(previousData, 6),
               conversions: getMetricValue(previousData, 7)
          }

          // Calculate New User %
          const currentNewUserPercent =
               parseFloat(currentMetrics.totalUsers) === 0 ? 0 : parseFloat(currentMetrics.newUsers) / parseFloat(currentMetrics.totalUsers)
          const previousNewUserPercent = hasPreviousData
               ? parseFloat(previousMetrics.totalUsers) === 0
                    ? 0
                    : parseFloat(previousMetrics.newUsers) / parseFloat(previousMetrics.totalUsers)
               : 0

          // Helper to build the final metric object
          const buildMetric = (current, previous, formatFunc, isRate = false) => {
               const result = { value: formatFunc(current) }
               if (hasPreviousData) {
                    const changeInfo = this.calculateChange(current, previous, isRate)
                    result.previousValue = formatFunc(previous)
                    result.change = changeInfo.change
                    result.direction = changeInfo.direction
               }
               return result
          }

          return {
               sessions: buildMetric(currentMetrics.sessions, previousMetrics.sessions, this.formatNumberK),
               engagedSessions: buildMetric(currentMetrics.engagedSessions, previousMetrics.engagedSessions, this.formatNumberK),
               newUsers: buildMetric(currentNewUserPercent, previousNewUserPercent, this.formatPercentage, true),
               users: buildMetric(currentMetrics.totalUsers, previousMetrics.totalUsers, this.formatNumberK),
               views: buildMetric(currentMetrics.views, previousMetrics.views, this.formatNumberK),
               avgEngagementTime: buildMetric(currentMetrics.avgSessionDuration, previousMetrics.avgSessionDuration, this.formatDuration),
               engagementRate: buildMetric(currentMetrics.engagementRate, previousMetrics.engagementRate, this.formatPercentage, true),
               conversions: buildMetric(currentMetrics.conversions, previousMetrics.conversions, this.formatNumberK)
          }
     },
     /**
      * Helper function to process time series data for a specific metric
      */
     processTimeSeriesDataForMetric(currentData, comparisonData, startDate, endDate, compareStartDate, compareEndDate) {
          const result = {}

          // Helper function to format date range
          const formatDateRange = (start, end) => {
               const formatDate = (dateStr) => {
                    // Convert GA date format (YYYYMMDD or relative dates) to proper date
                    let date
                    if (dateStr.includes('daysAgo') || dateStr === 'today' || dateStr === 'yesterday') {
                         // Handle relative dates
                         const today = new Date()
                         if (dateStr === 'today') {
                              date = today
                         } else if (dateStr === 'yesterday') {
                              date = new Date(today)
                              date.setDate(date.getDate() - 1)
                         } else if (dateStr.includes('daysAgo')) {
                              const days = parseInt(dateStr.replace('daysAgo', ''))
                              date = new Date(today)
                              date.setDate(date.getDate() - days)
                         }
                    } else if (dateStr.length === 8) {
                         // Handle YYYYMMDD format
                         const year = dateStr.substring(0, 4)
                         const month = dateStr.substring(4, 6)
                         const day = dateStr.substring(6, 8)
                         date = new Date(year, month - 1, day)
                    } else {
                         // Handle YYYY-MM-DD format
                         date = new Date(dateStr)
                    }

                    // Format as DD-MMM YYYY
                    const options = { day: '2-digit', month: 'short', year: 'numeric' }
                    return date.toLocaleDateString('en-GB', options).replace(/,/g, '')
               }

               return `${formatDate(start)} - ${formatDate(end)}`
          }

          // Helper function to aggregate data by date
          const aggregateByDate = (rows) => {
               const dateMap = {}

               rows.forEach((row) => {
                    const date = row.dimensionValues[0].value // date dimension
                    const value = parseInt(row.metricValues[0].value, 10) // metric value

                    if (dateMap[date]) {
                         dateMap[date] += value
                    } else {
                         dateMap[date] = value
                    }
               })

               // Convert back to array format, sorted by date
               return Object.entries(dateMap)
                    .map(([date, value]) => ({ date, value }))
                    .sort((a, b) => a.date.localeCompare(b.date))
          }

          // Process current data
          if (currentData && currentData.rows) {
               const currentKey = formatDateRange(startDate, endDate)
               result[currentKey] = aggregateByDate(currentData.rows)
          }

          // Process comparison data
          if (comparisonData && comparisonData.rows && compareStartDate && compareEndDate) {
               const comparisonKey = formatDateRange(compareStartDate, compareEndDate)
               result[comparisonKey] = aggregateByDate(comparisonData.rows)
          }

          return result
     },
     /**
      * Helper function to process channel breakdown with comparison
      */
     processChannelBreakdownWithComparison(currentData, comparisonData) {
          if (!currentData || !currentData.rows) return []

          const validRows = currentData.rows.filter((row) => row.metricValues && row.metricValues.length >= 8)

          // Calculate totals for percentage calculations
          const totalSessions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[0].value, 10), 0)
          const totalEngagedSessions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[1].value, 10), 0)
          const totalNewUsers = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[2].value, 10), 0)
          const totalUsers = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[3].value, 10), 0)
          const totalViews = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[4].value, 10), 0)
          const totalConversions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[7].value, 10), 0)

          // Create a map of comparison data if available
          const comparisonMap = {}
          if (comparisonData && comparisonData.rows) {
               comparisonData.rows.forEach((row) => {
                    if (row.dimensionValues && row.dimensionValues.length > 0 && row.metricValues && row.metricValues.length >= 8) {
                         const channel = row.dimensionValues[0].value
                         comparisonMap[channel] = row.metricValues
                    }
               })
          }

          return validRows.map((row) => {
               const metrics = row.metricValues
               const channel = row.dimensionValues[0].value
               const comparisonMetrics = comparisonMap[channel]

               // Calculate percentages based on totals
               const sessionsValue = parseInt(metrics[0].value, 10)
               const engagedSessionsValue = parseInt(metrics[1].value, 10)
               const newUsersValue = parseInt(metrics[2].value, 10)
               const usersValue = parseInt(metrics[3].value, 10)
               const viewsValue = parseInt(metrics[4].value, 10)
               const conversionsValue = parseInt(metrics[7].value, 10)

               // Build the channel data object
               const channelData = {
                    channel: channel,
                    sessions: this.buildMetricWithComparison(
                         metrics[0].value,
                         comparisonMetrics?.[0]?.value,
                         this.formatNumberK,
                         totalSessions > 0 ? ((sessionsValue / totalSessions) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    engagedSessions: this.buildMetricWithComparison(
                         metrics[1].value,
                         comparisonMetrics?.[1]?.value,
                         this.formatNumberK,
                         totalEngagedSessions > 0 ? ((engagedSessionsValue / totalEngagedSessions) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    newUsers: this.buildMetricWithComparison(
                         metrics[2].value,
                         comparisonMetrics?.[2]?.value,
                         this.formatNumberK,
                         totalNewUsers > 0 ? ((newUsersValue / totalNewUsers) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    users: this.buildMetricWithComparison(
                         metrics[3].value,
                         comparisonMetrics?.[3]?.value,
                         this.formatNumberK,
                         totalUsers > 0 ? ((usersValue / totalUsers) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    views: this.buildMetricWithComparison(
                         metrics[4].value,
                         comparisonMetrics?.[4]?.value,
                         this.formatNumberK,
                         totalViews > 0 ? ((viewsValue / totalViews) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    avgEngagementTime: this.buildMetricWithComparison(metrics[5].value, comparisonMetrics?.[5]?.value, this.formatDuration),
                    engagementRate: this.buildMetricWithComparison(metrics[6].value, comparisonMetrics?.[6]?.value, this.formatPercentage),
                    conversions: this.buildMetricWithComparison(
                         metrics[7].value,
                         comparisonMetrics?.[7]?.value,
                         this.formatNumberK,
                         totalConversions > 0 ? ((conversionsValue / totalConversions) * 100).toFixed(2) + '%' : '0.00%'
                    )
               }

               return channelData
          })
     },
     /**
      * Helper function to process generic breakdown with comparison
      * Works for search engines, sources, campaigns, etc.
      */
     processGenericBreakdownWithComparison(currentData, comparisonData, selectedMetric, breakdownName = 'source') {
          if (!currentData || !currentData.rows) return []
          const validRows = currentData.rows.filter((row) => row.metricValues && row.metricValues.length >= 6)

          // Calculate totals for percentage calculations
          const totalSessions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[0].value, 10), 0)
          const totalEngagedSessions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[1].value, 10), 0)
          const totalNewUsers = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[2].value, 10), 0)
          const totalUsers = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[3].value, 10), 0)
          const totalViews = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[4].value, 10), 0)
          const totalConversions = validRows.reduce((sum, row) => sum + parseInt(row.metricValues[7]?.value, 10), 0)
          const totalRevenue = validRows.reduce((sum, row) => sum + parseFloat(row.metricValues[8]?.value || 0), 0)

          // Create a map of comparison data if available
          const comparisonMap = {}
          if (comparisonData && comparisonData.rows) {
               comparisonData.rows.forEach((row) => {
                    if (row.dimensionValues && row.dimensionValues.length > 0 && row.metricValues && row.metricValues.length >= 8) {
                         const itemName = row.dimensionValues[0].value
                         comparisonMap[itemName] = row.metricValues
                    }
               })
          }

          return validRows.map((row) => {
               const metrics = row.metricValues
               const itemName = row.dimensionValues[0].value
               const comparisonMetrics = comparisonMap[itemName]

               // Calculate percentages based on totals
               const sessionsValue = parseInt(metrics[0].value, 10)
               const engagedSessionsValue = parseInt(metrics[1].value, 10)
               const newUsersValue = parseInt(metrics[2].value, 10)
               const usersValue = parseInt(metrics[3].value, 10)
               const viewsValue = parseInt(metrics[4].value, 10)
               const conversionsValue = parseInt(metrics[7]?.value, 10)
               const revenueValue = parseFloat(metrics[8]?.value || 0)

               // Build the generic data object with dynamic property name
               const itemData = {
                    [breakdownName]: itemName, // Dynamic property: 'searchEngine', 'source', 'campaign', etc.
                    sessions: this.buildMetricWithComparison(
                         metrics[0].value,
                         comparisonMetrics?.[0]?.value,
                         this.formatNumberK,
                         totalSessions > 0 ? ((sessionsValue / totalSessions) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    engagedSessions: this.buildMetricWithComparison(
                         metrics[1].value,
                         comparisonMetrics?.[1]?.value,
                         this.formatNumberK,
                         totalEngagedSessions > 0 ? ((engagedSessionsValue / totalEngagedSessions) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    newUsers: this.buildMetricWithComparison(
                         metrics[2].value,
                         comparisonMetrics?.[2]?.value,
                         this.formatNumberK,
                         totalNewUsers > 0 ? ((newUsersValue / totalNewUsers) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    users: this.buildMetricWithComparison(
                         metrics[3].value,
                         comparisonMetrics?.[3]?.value,
                         this.formatNumberK,
                         totalUsers > 0 ? ((usersValue / totalUsers) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    views: this.buildMetricWithComparison(
                         metrics[4].value,
                         comparisonMetrics?.[4]?.value,
                         this.formatNumberK,
                         totalViews > 0 ? ((viewsValue / totalViews) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    avgEngagementTime: this.buildMetricWithComparison(metrics[5].value, comparisonMetrics?.[5]?.value, this.formatDuration),
                    engagementRate: this.buildMetricWithComparison(metrics[6]?.value, comparisonMetrics?.[6]?.value, this.formatPercentage),
                    conversions: this.buildMetricWithComparison(
                         metrics[7]?.value,
                         comparisonMetrics?.[7]?.value,
                         this.formatNumberK,
                         totalConversions > 0 ? ((conversionsValue / totalConversions) * 100).toFixed(2) + '%' : '0.00%'
                    ),
                    totalRevenue: this.buildMetricWithComparison(
                         metrics[8]?.value,
                         comparisonMetrics?.[8]?.value,
                         this.formatNumberK,
                         totalRevenue > 0 ? ((revenueValue / totalRevenue) * 100).toFixed(2) + '%' : '0.00%'
                    )
               }

               return itemData
          })
     },

     /**
      * Clean overview processor with flexible metric count
      */
     processFlexibleOverviewWithComparison(currentData, previousData) {
          const getMetricValue = (data, index, defaultValue = '0') => {
               return data?.rows?.[0]?.metricValues?.[index]?.value ?? defaultValue
          }

          const hasPreviousData = previousData && previousData.rows && previousData.rows.length > 0
          const metricHeaders = currentData?.metricHeaders?.map((h) => h.name) || []

          const buildMetric = (current, previous, formatFunc, isRate = false) => {
               const result = { value: formatFunc(current) }
               if (hasPreviousData) {
                    const changeInfo = this.calculateChange(current, previous, isRate)
                    result.previousValue = formatFunc(previous)
                    result.change = changeInfo.change
                    result.direction = changeInfo.direction
               }
               return result
          }

          const result = {}

          metricHeaders.forEach((metricName, index) => {
               const currentValue = getMetricValue(currentData, index)
               const previousValue = getMetricValue(previousData, index)

               switch (metricName) {
                    case 'sessions':
                         result.sessions = buildMetric(currentValue, previousValue, this.formatNumberK)
                         break
                    case 'engagedSessions':
                         result.engagedSessions = buildMetric(currentValue, previousValue, this.formatNumberK)
                         break
                    case 'newUsers':
                         result.newUsers = buildMetric(currentValue, previousValue, this.formatNumberK)
                         break
                    case 'totalUsers':
                         result.users = buildMetric(currentValue, previousValue, this.formatNumberK)
                         break
                    case 'conversions':
                         result.conversions = buildMetric(currentValue, previousValue, this.formatNumberK)
                         break
                    case 'totalRevenue':
                         result.goalValue = buildMetric(currentValue, previousValue, (value) => {
                              const num = parseFloat(value) || 0
                              if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
                              if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
                              return num.toFixed(0)
                         })
                         break
               }
          })

          return result
     },
     /**
      * Clean breakdown processor for conversions
      * Add this function to your googleAnalyticsHelper.js
      */
     processConversionsBreakdown(currentData, comparisonData, selectedMetric, breakdownName = 'goal') {
          if (!currentData || !currentData.rows || currentData.rows.length === 0) {
               return []
          }

          const validRows = currentData.rows.filter((row) => row.metricValues && row.metricValues.length > 0)
          if (validRows.length === 0) return []

          // Create comparison map
          const comparisonMap = {}
          if (comparisonData && comparisonData.rows) {
               comparisonData.rows.forEach((row) => {
                    if (row.dimensionValues && row.dimensionValues.length > 0 && row.metricValues && row.metricValues.length > 0) {
                         const itemName = row.dimensionValues[0].value
                         comparisonMap[itemName] = row.metricValues
                    }
               })
          }

          // Calculate totals for percentages
          const totalConversions = validRows.reduce((sum, r) => sum + parseFloat(r.metricValues[0].value), 0)

          return validRows.map((row) => {
               const metrics = row.metricValues
               const itemName = row.dimensionValues[0].value
               const comparisonMetrics = comparisonMap[itemName]
               const conversionsValue = parseFloat(metrics[0].value)

               const itemData = {
                    [breakdownName]: itemName,
                    conversions: this.buildMetricWithComparison(
                         metrics[0].value,
                         comparisonMetrics?.[0]?.value,
                         this.formatNumberK,
                         totalConversions > 0 ? ((conversionsValue / totalConversions) * 100).toFixed(2) + '%' : '0.00%'
                    )
               }

               // Add goal value if available
               if (metrics.length > 1) {
                    itemData.goalValue = this.buildMetricWithComparison(metrics[1].value, comparisonMetrics?.[1]?.value, (value) => {
                         const num = parseFloat(value) || 0
                         if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
                         if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
                         return num.toFixed(0)
                    })
               }

               return itemData
          })
     }
}
