// components/analytics/shared/utils.js
export const formatMetricValue = (metric, metricType) => {
     if (!metric) return '-'

     if (metricType === 'avgEngagementTime') {
          return metric.value || metric
     }

     if (metricType === 'engagementRate' || metricType === 'newUsers') {
          return metric.value || metric
     }

     return metric.value || metric
}

export const formatDate = (dateStr) => {
     if (!dateStr) return dateStr

     let date
     if (dateStr.includes('-')) {
          // YYYY-MM-DD format
          date = new Date(dateStr)
     } else if (dateStr.length === 8) {
          // YYYYMMDD format
          const year = parseInt(dateStr.substring(0, 4))
          const month = parseInt(dateStr.substring(4, 6)) - 1
          const day = parseInt(dateStr.substring(6, 8))
          date = new Date(year, month, day)
     } else {
          return dateStr
     }

     return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
     })
}

export const transformTimeSeriesData = (timeSeries) => {
     if (!timeSeries || Object.keys(timeSeries).length === 0) return { chartData: [], comparisonData: [] }

     const dateRangeKeys = Object.keys(timeSeries)
     const currentPeriodKey = dateRangeKeys[0] // First key is current period
     const comparisonPeriodKey = dateRangeKeys[1] // Second key is comparison period (if exists)

     // Transform current period data
     const currentData = timeSeries[currentPeriodKey] || []
     const comparisonData = comparisonPeriodKey ? timeSeries[comparisonPeriodKey] || [] : []

     // Create chart data by merging both periods
     const chartData = currentData.map((item, index) => {
          const comparisonItem = comparisonData[index] // Get corresponding comparison data point

          // Format dates for display - show both current and comparison dates
          const currentDate = formatDate(item.date)
          const comparisonDate = comparisonItem ? formatDate(comparisonItem.date) : ''

          // Create dual-line date label with explicit newline
          const dateLabel = comparisonDate ? `${currentDate}\n${comparisonDate}` : currentDate

          return {
               date: dateLabel,
               current: item.value,
               comparison: comparisonItem ? comparisonItem.value : undefined,
               rawDate: item.date,
               comparisonDate: comparisonItem ? formatDate(comparisonItem.date) : undefined,
               currentDateOnly: currentDate,
               comparisonDateOnly: comparisonDate
          }
     })

     return {
          chartData,
          currentPeriodLabel: currentPeriodKey,
          comparisonPeriodLabel: comparisonPeriodKey
     }
}
