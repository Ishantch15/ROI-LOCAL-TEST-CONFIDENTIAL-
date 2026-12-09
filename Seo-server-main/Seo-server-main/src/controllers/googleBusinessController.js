// controllers/googleBusinessController.js - CORRECTED VERSION

import { google } from 'googleapis'
import googleOAuthUtils, { RefreshTokenExpiredError } from '../util/googleOAuthUtils.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'
import config from '../config/config.js'

// Helper function to get date range
const getDateRange = (range = '30d') => {
     const endDate = new Date()
     const startDate = new Date()

     switch (range) {
          case '7d':
               startDate.setDate(endDate.getDate() - 7)
               break
          case '30d':
               startDate.setDate(endDate.getDate() - 30)
               break
          case '90d':
               startDate.setDate(endDate.getDate() - 90)
               break
          case '1y':
               startDate.setFullYear(endDate.getFullYear() - 1)
               break
          default:
               startDate.setDate(endDate.getDate() - 30)
     }

     return { startDate, endDate }
}

// Helper function to format date for API
const formatDateForAPI = (date) => {
     return {
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          day: date.getDate()
     }
}

// Helper function to build query parameters for fetchMultiDailyMetricsTimeSeries
const buildDailyMetricsQueryParams = (startDate, endDate, metrics) => {
     const params = new URLSearchParams()

     // Add date range
     params.append('dailyRange.startDate.year', startDate.year.toString())
     params.append('dailyRange.startDate.month', startDate.month.toString())
     params.append('dailyRange.startDate.day', startDate.day.toString())
     params.append('dailyRange.endDate.year', endDate.year.toString())
     params.append('dailyRange.endDate.month', endDate.month.toString())
     params.append('dailyRange.endDate.day', endDate.day.toString())

     // Add metrics
     metrics.forEach((metric) => {
          params.append('dailyMetrics', metric)
     })

     return params.toString()
}

// Helper function to make authenticated requests to Business Profile Performance API
const makePerformanceApiRequest = async (oauth2Client, endpoint, method = 'GET') => {
     const baseUrl = 'https://businessprofileperformance.googleapis.com/v1'
     const url = `${baseUrl}/${endpoint}`

     const headers = {
          Authorization: `Bearer ${oauth2Client.credentials.access_token}`,
          'Content-Type': 'application/json'
     }

     const config = {
          method,
          headers
     }

     const response = await fetch(url, config)

     if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorText}`)
     }

     const result = await response.json()
     return result
}

export default {
     // ===== EXISTING WORKING METHODS =====
     getBusinessProfiles: async (req, res, next) => {
          try {
               const { projectId } = req.query

               if (!projectId) {
                    return httpError(next, new Error(responseMessage.OAUTH_PROJECT_ID_MISSING), req, 400)
               }

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleBusinessAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleBusinessAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()

               const accountManagement = google.mybusinessaccountmanagement({
                    version: 'v1',
                    auth: oauth2Client
               })

               const businessInformation = google.mybusinessbusinessinformation({
                    version: 'v1',
                    auth: oauth2Client
               })

               // Fetch all accounts
               const { data: accountsData } = await accountManagement.accounts.list()

               if (!accountsData.accounts || accountsData.accounts.length === 0) {
                    return httpResponse(req, res, 404, responseMessage.GOOGLE_BUSINESS_NO_ACCOUNTS_FOUND || 'No business accounts found')
               }

               // Fetch locations for each account
               const accountsWithLocations = await Promise.all(
                    accountsData.accounts.map(async (account) => {
                         const accountName = account.name
                         const accountId = accountName.split('/')[1]

                         try {
                              const locationsData = await businessInformation.accounts.locations.list({
                                   parent: accountName,
                                   pageSize: 100,
                                   readMask: 'name,title'
                              })
                              const locations = locationsData.data.locations
                                   ? locationsData.data.locations.map((location) => {
                                          const locationId = location.name.split('/')[1]
                                          return {
                                               locationId,
                                               businessName: location.title || 'Unnamed Business'
                                          }
                                     })
                                   : []

                              return {
                                   accountId,
                                   accountName: account.accountName || 'Unnamed Account',
                                   locations
                              }
                              // eslint-disable-next-line no-unused-vars
                         } catch (locationError) {
                              return {
                                   accountId,
                                   accountName: account.accountName || 'Unnamed Account',
                                   locations: []
                              }
                         }
                    })
               )

               httpResponse(req, res, 200, responseMessage.GOOGLE_BUSINESS_PROFILES_FETCHED, {
                    accounts: accountsWithLocations,
                    connectedEmail: project.googleBusinessAuth.email
               })
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     saveBusinessProfile: async (req, res, next) => {
          try {
               const { projectId, accountId, locationId, businessName, place_id } = req.body

               if (!projectId || !accountId || !locationId) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Required fields')), req, 400)
               }

               const project = await Project.findOne({ _id: projectId })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleBusinessAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               // Build the business property object
               const businessProperty = {
                    accountId,
                    locationId,
                    businessName: businessName || 'Unnamed Business',
                    email: project.googleBusinessAuth.email
               }

               if (place_id && place_id.trim() !== '') {
                    businessProperty.place_id = place_id
               }

               project.googleBusinessProperty = businessProperty

               await project.save()
               httpResponse(req, res, 200, responseMessage.GOOGLE_BUSINESS_PROFILE_SAVED, {
                    profile: project.googleBusinessProperty
               })
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     searchBusinessPlaces: async (req, res, next) => {
          try {
               const { query, limit = '5', zoom = '13', language = 'en', region = 'us' } = req.query

               // Validate required parameters
               if (!query) {
                    return httpError(next, new Error('Query parameter is required'), req, 400)
               }

               // Prepare API request options
               const options = {
                    method: 'GET',
                    url: 'https://local-business-search.p.rapidapi.com/search',
                    params: {
                         query,
                         limit,
                         zoom,
                         language,
                         region,
                         extract_emails_and_contacts: 'false'
                    },
                    headers: {
                         'x-rapidapi-key': config.RAPIDAPI_KEY,
                         'x-rapidapi-host': 'local-business-search.p.rapidapi.com'
                    }
               }

               // Make API request
               const response = await fetch(options.url + '?' + new URLSearchParams(options.params), {
                    method: options.method,
                    headers: options.headers
               })

               if (!response.ok) {
                    throw new Error(`RapidAPI request failed: ${response.status} ${response.statusText}`)
               }

               const apiData = await response.json()

               // Extract only required fields: place_id, name, full_address
               const extractedData =
                    apiData.data?.map((business) => ({
                         place_id: business.place_id,
                         name: business.name,
                         full_address: business.full_address,
                         rating: business.rating,
                         review_count: business.review_count,
                         business_status: business.business_status,
                         type: business.type,
                         website: business.website,
                         phone_number: business.phone_number
                    })) || []

               const result = {
                    status: apiData.status,
                    total_results: extractedData.length,
                    query_parameters: {
                         query,
                         limit,
                         zoom,
                         language,
                         region
                    },
                    businesses: extractedData
               }

               httpResponse(req, res, 200, 'Business places fetched successfully', result)
          } catch (error) {
               httpError(next, new Error(`Failed to search business places: ${error.message}`), req)
          }
     },

     // ===== CORRECTED VISIBILITY DATA METHOD =====

     getVisibilityData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { dateRange = '30d' } = req.query

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
               )

               if (!project?.googleBusinessProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleBusinessAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const { startDate, endDate } = getDateRange(dateRange)

               // Build query parameters for the API
               const startDateFormatted = formatDateForAPI(startDate)
               const endDateFormatted = formatDateForAPI(endDate)

               const metrics = [
                    'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH',
                    'BUSINESS_IMPRESSIONS_MOBILE_SEARCH',
                    'BUSINESS_IMPRESSIONS_DESKTOP_MAPS',
                    'BUSINESS_IMPRESSIONS_MOBILE_MAPS'
               ]

               const queryParams = buildDailyMetricsQueryParams(startDateFormatted, endDateFormatted, metrics)
               const locationName = `locations/${project.googleBusinessProperty.locationId}`
               const endpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${queryParams}`

               const response = await makePerformanceApiRequest(oauth2Client, endpoint, 'GET')

               // Initialize results
               const trends = []
               const platformBreakdown = [
                    { platform: 'Google Search', impressions: 0, percentage: 0 },
                    { platform: 'Google Maps', impressions: 0, percentage: 0 }
               ]
               const deviceBreakdown = [
                    { device: 'Mobile', impressions: 0, percentage: 0 },
                    { device: 'Desktop', impressions: 0, percentage: 0 }
               ]

               // Process the response based on the ACTUAL structure
               if (
                    response?.multiDailyMetricTimeSeries &&
                    response.multiDailyMetricTimeSeries.length > 0 &&
                    response.multiDailyMetricTimeSeries[0]?.dailyMetricTimeSeries
               ) {
                    const dailyMetricTimeSeries = response.multiDailyMetricTimeSeries[0].dailyMetricTimeSeries

                    const dailyData = {}

                    // Process each metric series
                    dailyMetricTimeSeries.forEach((metricSeries) => {
                         const metricType = metricSeries.dailyMetric

                         if (metricSeries.timeSeries?.datedValues) {
                              metricSeries.timeSeries.datedValues.forEach((dataPoint) => {
                                   const date = dataPoint.date
                                   const dateKey = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`

                                   // Initialize daily data if not exists
                                   if (!dailyData[dateKey]) {
                                        dailyData[dateKey] = {
                                             date: dateKey,
                                             desktopSearch: 0,
                                             mobileSearch: 0,
                                             desktopMaps: 0,
                                             mobileMaps: 0,
                                             totalImpressions: 0,
                                             searchImpressions: 0,
                                             mapsImpressions: 0
                                        }
                                   }

                                   // Parse value (undefined means 0)
                                   const value = dataPoint.value ? parseInt(dataPoint.value) : 0

                                   // Assign to correct metric
                                   switch (metricType) {
                                        case 'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH':
                                             dailyData[dateKey].desktopSearch = value
                                             break
                                        case 'BUSINESS_IMPRESSIONS_MOBILE_SEARCH':
                                             dailyData[dateKey].mobileSearch = value
                                             break
                                        case 'BUSINESS_IMPRESSIONS_DESKTOP_MAPS':
                                             dailyData[dateKey].desktopMaps = value
                                             break
                                        case 'BUSINESS_IMPRESSIONS_MOBILE_MAPS':
                                             dailyData[dateKey].mobileMaps = value
                                             break
                                   }
                              })
                         }
                    })

                    // Calculate totals and create trends
                    const dailyEntries = Object.values(dailyData)
                    dailyEntries.forEach((day) => {
                         day.searchImpressions = day.desktopSearch + day.mobileSearch
                         day.mapsImpressions = day.desktopMaps + day.mobileMaps
                         day.totalImpressions = day.searchImpressions + day.mapsImpressions
                    })

                    trends.push(...dailyEntries.sort((a, b) => a.date.localeCompare(b.date)))

                    // Calculate platform and device breakdowns
                    const totalSearchImpressions = trends.reduce((sum, day) => sum + day.searchImpressions, 0)
                    const totalMapsImpressions = trends.reduce((sum, day) => sum + day.mapsImpressions, 0)
                    const totalMobileImpressions = trends.reduce((sum, day) => sum + day.mobileSearch + day.mobileMaps, 0)
                    const totalDesktopImpressions = trends.reduce((sum, day) => sum + day.desktopSearch + day.desktopMaps, 0)
                    const grandTotal = totalSearchImpressions + totalMapsImpressions

                    if (grandTotal > 0) {
                         platformBreakdown[0].impressions = totalSearchImpressions
                         platformBreakdown[0].percentage = Math.round((totalSearchImpressions / grandTotal) * 100)
                         platformBreakdown[1].impressions = totalMapsImpressions
                         platformBreakdown[1].percentage = Math.round((totalMapsImpressions / grandTotal) * 100)

                         deviceBreakdown[0].impressions = totalMobileImpressions
                         deviceBreakdown[0].percentage = Math.round((totalMobileImpressions / grandTotal) * 100)
                         deviceBreakdown[1].impressions = totalDesktopImpressions
                         deviceBreakdown[1].percentage = Math.round((totalDesktopImpressions / grandTotal) * 100)
                    }
               }

               const result = {
                    trends,
                    platformBreakdown,
                    deviceBreakdown
               }

               httpResponse(req, res, 200, 'Visibility data fetched successfully', result)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, new Error(`Failed to fetch visibility data: ${error.message}`), req)
          }
     },

     getEngagementData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { dateRange = '30d' } = req.query

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
               )

               if (!project?.googleBusinessProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleBusinessAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()

               // Get current period date range
               const { startDate: currentStartDate, endDate: currentEndDate } = getDateRange(dateRange)

               // Calculate previous period date range
               const daysDifference = Math.ceil((currentEndDate - currentStartDate) / (1000 * 60 * 60 * 24))
               const previousEndDate = new Date(currentStartDate)
               previousEndDate.setDate(previousEndDate.getDate() - 1) // End one day before current period starts
               const previousStartDate = new Date(previousEndDate)
               previousStartDate.setDate(previousStartDate.getDate() - daysDifference + 1) // Go back the same number of days

               // Format dates for API
               const currentStartFormatted = formatDateForAPI(currentStartDate)
               const currentEndFormatted = formatDateForAPI(currentEndDate)
               const previousStartFormatted = formatDateForAPI(previousStartDate)
               const previousEndFormatted = formatDateForAPI(previousEndDate)

               const metrics = ['WEBSITE_CLICKS', 'CALL_CLICKS', 'BUSINESS_DIRECTION_REQUESTS', 'BUSINESS_CONVERSATIONS']
               const locationName = `locations/${project.googleBusinessProperty.locationId}`

               // Fetch current period data
               const currentQueryParams = buildDailyMetricsQueryParams(currentStartFormatted, currentEndFormatted, metrics)
               const currentEndpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${currentQueryParams}`
               const currentResponse = await makePerformanceApiRequest(oauth2Client, currentEndpoint, 'GET')

               // Fetch previous period data
               const previousQueryParams = buildDailyMetricsQueryParams(previousStartFormatted, previousEndFormatted, metrics)
               const previousEndpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${previousQueryParams}`
               const previousResponse = await makePerformanceApiRequest(oauth2Client, previousEndpoint, 'GET')

               // Helper function to process response data
               const processResponseData = (response) => {
                    const processedData = {
                         websiteClicks: { total: 0, trend: [] },
                         callClicks: { total: 0, trend: [] },
                         directionRequests: { total: 0, trend: [] },
                         messages: { total: 0, trend: [] },
                         dailyData: {}
                    }

                    if (response.multiDailyMetricTimeSeries && response.multiDailyMetricTimeSeries.length > 0) {
                         const firstElement = response.multiDailyMetricTimeSeries[0]

                         if (firstElement.dailyMetricTimeSeries && firstElement.dailyMetricTimeSeries.length > 0) {
                              firstElement.dailyMetricTimeSeries.forEach((series) => {
                                   const metricType = series.dailyMetric
                                   let currentTotal = 0
                                   const trendData = []

                                   if (series.timeSeries && series.timeSeries.datedValues) {
                                        series.timeSeries.datedValues.forEach((point) => {
                                             // Handle missing value (undefined when no engagements)
                                             const value = point.value ? parseInt(point.value) : 0
                                             currentTotal += value
                                             trendData.push(value)

                                             // For daily breakdown
                                             const date = new Date(point.date.year, point.date.month - 1, point.date.day)
                                             const dayName = date.toLocaleDateString('en', { weekday: 'short' })
                                             const dateKey = `${point.date.year}-${String(point.date.month).padStart(2, '0')}-${String(point.date.day).padStart(2, '0')}`

                                             if (!processedData.dailyData[dateKey]) {
                                                  processedData.dailyData[dateKey] = {
                                                       day: dayName,
                                                       date: dateKey,
                                                       websiteClicks: 0,
                                                       callClicks: 0,
                                                       directionRequests: 0,
                                                       messages: 0
                                                  }
                                             }

                                             switch (metricType) {
                                                  case 'WEBSITE_CLICKS':
                                                       processedData.websiteClicks.total = currentTotal
                                                       processedData.websiteClicks.trend = [...trendData]
                                                       processedData.dailyData[dateKey].websiteClicks = value
                                                       break
                                                  case 'CALL_CLICKS':
                                                       processedData.callClicks.total = currentTotal
                                                       processedData.callClicks.trend = [...trendData]
                                                       processedData.dailyData[dateKey].callClicks = value
                                                       break
                                                  case 'BUSINESS_DIRECTION_REQUESTS':
                                                       processedData.directionRequests.total = currentTotal
                                                       processedData.directionRequests.trend = [...trendData]
                                                       processedData.dailyData[dateKey].directionRequests = value
                                                       break
                                                  case 'BUSINESS_CONVERSATIONS':
                                                       processedData.messages.total = currentTotal
                                                       processedData.messages.trend = [...trendData]
                                                       processedData.dailyData[dateKey].messages = value
                                                       break
                                             }
                                        })
                                   }
                              })
                         }
                    }

                    return processedData
               }

               // Helper function to calculate percentage change
               const calculateChange = (current, previous) => {
                    if (previous === 0) {
                         return current > 0 ? 100 : 0
                    }
                    return Math.round(((current - previous) / previous) * 100)
               }

               // Process both periods
               const currentData = processResponseData(currentResponse)
               const previousData = processResponseData(previousResponse)

               // Build final engagement data with comparisons
               const engagementData = {
                    websiteClicks: {
                         current: currentData.websiteClicks.total,
                         previous: previousData.websiteClicks.total,
                         change: calculateChange(currentData.websiteClicks.total, previousData.websiteClicks.total),
                         trend: currentData.websiteClicks.trend
                    },
                    callClicks: {
                         current: currentData.callClicks.total,
                         previous: previousData.callClicks.total,
                         change: calculateChange(currentData.callClicks.total, previousData.callClicks.total),
                         trend: currentData.callClicks.trend
                    },
                    directionRequests: {
                         current: currentData.directionRequests.total,
                         previous: previousData.directionRequests.total,
                         change: calculateChange(currentData.directionRequests.total, previousData.directionRequests.total),
                         trend: currentData.directionRequests.trend
                    },
                    messages: {
                         current: currentData.messages.total,
                         previous: previousData.messages.total,
                         change: calculateChange(currentData.messages.total, previousData.messages.total),
                         trend: currentData.messages.trend
                    },
                    weeklyData: []
               }

               // Group current period data by day of week for weekly breakdown
               const weeklyGrouped = {}
               Object.values(currentData.dailyData).forEach((day) => {
                    if (!weeklyGrouped[day.day]) {
                         weeklyGrouped[day.day] = {
                              day: day.day,
                              websiteClicks: 0,
                              callClicks: 0,
                              directionRequests: 0,
                              messages: 0,
                              count: 0
                         }
                    }

                    weeklyGrouped[day.day].websiteClicks += day.websiteClicks
                    weeklyGrouped[day.day].callClicks += day.callClicks
                    weeklyGrouped[day.day].directionRequests += day.directionRequests
                    weeklyGrouped[day.day].messages += day.messages
                    weeklyGrouped[day.day].count++
               })

               // Convert to array and average
               engagementData.weeklyData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                    const dayData = weeklyGrouped[day]
                    if (dayData && dayData.count > 0) {
                         return {
                              day,
                              websiteClicks: Math.round(dayData.websiteClicks / dayData.count),
                              callClicks: Math.round(dayData.callClicks / dayData.count),
                              directionRequests: Math.round(dayData.directionRequests / dayData.count),
                              messages: Math.round(dayData.messages / dayData.count)
                         }
                    }
                    return { day, websiteClicks: 0, callClicks: 0, directionRequests: 0, messages: 0 }
               })

               httpResponse(req, res, 200, 'Engagement data fetched successfully', engagementData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, new Error(`Failed to fetch engagement data: ${error.message}`), req)
          }
     },

     getCustomerActionsData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { dateRange = '30d', metrics: requestedMetrics } = req.query

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
               )

               if (!project?.googleBusinessProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleBusinessAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const { startDate, endDate } = getDateRange(dateRange)

               // Build query parameters for the API
               const startDateFormatted = formatDateForAPI(startDate)
               const endDateFormatted = formatDateForAPI(endDate)

               // Define ALL available metrics from Google My Business Performance API
               const availableMetrics = {
                    BUSINESS_DIRECTION_REQUESTS: 'directionRequests',
                    BUSINESS_BOOKINGS: 'bookings',
                    BUSINESS_FOOD_ORDERS: 'foodOrders',
                    BUSINESS_FOOD_MENU_CLICKS: 'menuClicks'
               }

               // Determine which metrics to fetch
               let metricsToFetch = []

               if (requestedMetrics) {
                    // Parse requested metrics from query parameter (comma-separated)
                    const requested = Array.isArray(requestedMetrics) ? requestedMetrics : requestedMetrics.split(',').map((m) => m.trim())

                    // Filter to only include valid/available metrics
                    metricsToFetch = requested
                         .filter((metric) => Object.keys(availableMetrics).includes(metric.toUpperCase()))
                         .map((metric) => metric.toUpperCase())
               }

               // If no specific metrics requested, fetch ALL available metrics
               if (metricsToFetch.length === 0) {
                    metricsToFetch = Object.keys(availableMetrics)
               }

               const queryParams = buildDailyMetricsQueryParams(startDateFormatted, endDateFormatted, metricsToFetch)
               const locationName = `locations/${project.googleBusinessProperty.locationId}`
               const endpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${queryParams}`

               const response = await makePerformanceApiRequest(oauth2Client, endpoint, 'GET')

               // Initialize actionsData dynamically based on requested metrics
               const rawActionsData = {}
               metricsToFetch.forEach((metric) => {
                    const key = availableMetrics[metric]
                    if (key) {
                         rawActionsData[key] = { current: 0, previous: 0, change: 0 }
                    }
               })

               if (response.multiDailyMetricTimeSeries && response.multiDailyMetricTimeSeries.length > 0) {
                    const firstElement = response.multiDailyMetricTimeSeries[0]

                    if (firstElement.dailyMetricTimeSeries && firstElement.dailyMetricTimeSeries.length > 0) {
                         firstElement.dailyMetricTimeSeries.forEach((series) => {
                              const metricType = series.dailyMetric
                              const actionKey = availableMetrics[metricType]

                              if (actionKey && rawActionsData[actionKey]) {
                                   let currentTotal = 0
                                   let hasData = false

                                   if (series.timeSeries && series.timeSeries.datedValues) {
                                        series.timeSeries.datedValues.forEach((point) => {
                                             // Handle missing value (undefined when no actions)
                                             const value = point.value ? parseInt(point.value) : 0
                                             currentTotal += value

                                             // Check if this metric has any actual data
                                             if (value > 0) {
                                                  hasData = true
                                             }
                                        })
                                   }

                                   rawActionsData[actionKey].current = currentTotal
                                   rawActionsData[actionKey].hasData = hasData
                              }
                         })
                    }
               }

               // Filter out metrics with no data before returning to client
               const actionsData = {}
               Object.entries(rawActionsData).forEach(([key, data]) => {
                    // Only include metrics that have data (current > 0 or hasData flag is true)
                    if (data.current > 0 || data.hasData) {
                         actionsData[key] = {
                              current: data.current,
                              previous: data.previous,
                              change: data.change
                         }
                    }
               })

               // Group metrics by category for better organization
               const categorizedData = {
                    interactions: {},
                    business_actions: {}
               }

               // Categorize the data
               Object.entries(actionsData).forEach(([key, data]) => {
                    if (key === 'directionRequests') {
                         categorizedData.interactions[key] = data
                    } else {
                         categorizedData.business_actions[key] = data
                    }
               })

               // Remove empty categories
               Object.keys(categorizedData).forEach((category) => {
                    if (Object.keys(categorizedData[category]).length === 0) {
                         delete categorizedData[category]
                    }
               })

               // Add metadata about what metrics were processed
               const responseData = {
                    ...categorizedData,
                    _metadata: {
                         totalMetricsRequested: metricsToFetch.length,
                         metricsWithData: Object.keys(actionsData).length,
                         metricsRequested: metricsToFetch,
                         availableMetrics: Object.keys(availableMetrics),
                         dateRange,
                         startDate: startDateFormatted,
                         endDate: endDateFormatted
                    }
               }

               // If no categories have data, return flat structure
               if (Object.keys(categorizedData).length === 0) {
                    responseData.message = 'No metric data available for the requested period'
               }

               httpResponse(req, res, 200, 'Customer actions data fetched successfully', responseData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, new Error(`Failed to fetch customer actions data: ${error.message}`), req)
          }
     },
     getKeywordData: async (req, res, next) => {
          try {
               const { projectId } = req.params

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
               )

               if (!project?.googleBusinessProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleBusinessAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()

               // Get current month and previous months for keywords
               const endDate = new Date()
               const startDate = new Date()
               startDate.setMonth(endDate.getMonth() - 3) // Get last 3 months

               const params = new URLSearchParams({
                    'monthlyRange.startMonth.year': startDate.getFullYear().toString(),
                    'monthlyRange.startMonth.month': (startDate.getMonth() + 1).toString(),
                    'monthlyRange.endMonth.year': endDate.getFullYear().toString(),
                    'monthlyRange.endMonth.month': (endDate.getMonth() + 1).toString()
               })

               const locationName = `locations/${project.googleBusinessProperty.locationId}`
               const endpoint = `${locationName}/searchkeywords/impressions/monthly?${params}`

               const response = await makePerformanceApiRequest(oauth2Client, endpoint, 'GET')

               const keywordData = {
                    keywords: []
               }

               if (response.searchKeywordsCounts && response.searchKeywordsCounts.length > 0) {
                    keywordData.keywords = response.searchKeywordsCounts
                         .map((item) => {
                              const query = item.searchKeyword || 'Unknown'
                              let impressions = 0
                              let isThreshold = false // Add this flag

                              // Handle different possible response structures
                              if (item.insightsValue) {
                                   if (item.insightsValue.value) {
                                        // If there's a direct value
                                        impressions = parseInt(item.insightsValue.value)
                                        isThreshold = false
                                   } else if (item.insightsValue.threshold) {
                                        // If there's a threshold (means actual value is below threshold)
                                        // Use the threshold value as an estimate
                                        impressions = parseInt(item.insightsValue.threshold)
                                        isThreshold = true // Mark as threshold
                                   }
                              }

                              return {
                                   query,
                                   impressions,
                                   isThreshold, // Pass this to frontend
                                   change: 0 // TODO: Calculate change from previous period
                              }
                         })
                         .sort((a, b) => b.impressions - a.impressions) // Sort by impressions descending
               }

               httpResponse(req, res, 200, 'Keyword data fetched successfully', keywordData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, new Error(`Failed to fetch keyword data: ${error.message}`), req)
          }
     },

     // getInsightsData: async (req, res, next) => {
     //      try {

     //           // Most insights data is deprecated, return minimal structure
     //           const insightsData = {
     //                geographic: null, // Deprecated
     //                peakTimes: null // Deprecated
     //           }

     //           httpResponse(req, res, 200, 'Insights data fetched successfully', insightsData)
     //      } catch (error) {
     //           httpError(next, error, req)
     //      }
     // },

     getReviewData: async (req, res, next) => {
          try {
               const { projectId } = req.params

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
               )

               if (!project?.googleBusinessProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_NOT_CONNECTED), req, 400)
               }

               // Check if we have a place_id to fetch reviews
               if (!project.googleBusinessProperty.place_id) {
                    // Return empty structure when no place_id is available
                    const emptyReviewData = {
                         totalReviews: 0,
                         averageRating: 0,
                         previousTotalReviews: 0,
                         previousAverageRating: 0,
                         responseRate: 0,
                         avgResponseTime: '—',
                         ratingDistribution: {
                              five: 0,
                              four: 0,
                              three: 0,
                              two: 0,
                              one: 0,
                              fiveCount: 0,
                              fourCount: 0,
                              threeCount: 0,
                              twoCount: 0,
                              oneCount: 0
                         },
                         monthlyTrends: [],
                         recentReviews: []
                    }

                    return httpResponse(req, res, 200, 'No place_id available for review data', emptyReviewData)
               }

               const placeId = project.googleBusinessProperty.place_id

               // Prepare RapidAPI request for business details
               const options = {
                    method: 'GET',
                    url: 'https://local-business-search.p.rapidapi.com/business-details',
                    params: {
                         business_id: placeId,
                         language: 'en',
                         region: 'us',
                         extract_emails_and_contacts: false,
                         extract_share_link: false
                    },
                    headers: {
                         'x-rapidapi-key': config.RAPIDAPI_KEY,
                         'x-rapidapi-host': 'local-business-search.p.rapidapi.com'
                    }
               }

               // Make API request
               const response = await fetch(options.url + '?' + new URLSearchParams(options.params), {
                    method: options.method,
                    headers: options.headers
               })

               if (!response.ok) {
                    throw new Error(`RapidAPI business details request failed: ${response.status} ${response.statusText}`)
               }

               const apiData = await response.json()
               // Extract business data (API returns array, we need first item)
               const businessData = apiData.data && apiData.data.length > 0 ? apiData.data[0] : null

               if (!businessData) {
                    return httpError(next, new Error('Business data not found'), req, 404)
               }

               // Extract data directly from API response
               const totalReviews = businessData.review_count || 0
               const averageRating = businessData.rating || 0
               const reviewsPerRating = businessData.reviews_per_rating || {}
               const reviewsSample = businessData.reviews_sample || []

               // Calculate rating distribution percentages and counts from reviews_per_rating
               const ratingDistribution = {
                    five: 0,
                    four: 0,
                    three: 0,
                    two: 0,
                    one: 0,
                    fiveCount: reviewsPerRating['5'] || 0,
                    fourCount: reviewsPerRating['4'] || 0,
                    threeCount: reviewsPerRating['3'] || 0,
                    twoCount: reviewsPerRating['2'] || 0,
                    oneCount: reviewsPerRating['1'] || 0
               }

               // Calculate percentages
               if (totalReviews > 0) {
                    ratingDistribution.five = Math.round((ratingDistribution.fiveCount / totalReviews) * 100)
                    ratingDistribution.four = Math.round((ratingDistribution.fourCount / totalReviews) * 100)
                    ratingDistribution.three = Math.round((ratingDistribution.threeCount / totalReviews) * 100)
                    ratingDistribution.two = Math.round((ratingDistribution.twoCount / totalReviews) * 100)
                    ratingDistribution.one = Math.round((ratingDistribution.oneCount / totalReviews) * 100)
               }

               // Calculate response rate from available reviews
               let totalResponses = 0
               const processedReviews = reviewsSample.slice(0, 10) // Only take first 10 reviews

               processedReviews.forEach((review) => {
                    if (review.owner_response_text && review.owner_response_text.trim() !== '') {
                         totalResponses++
                    }
               })

               const responseRate = processedReviews.length > 0 ? Math.round((totalResponses / processedReviews.length) * 100) : 0

               // Process monthly trends from available reviews (limited data)
               const monthlyTrends = {}

               processedReviews.forEach((review) => {
                    const reviewDate = new Date(review.review_datetime_utc || review.review_timestamp * 1000)
                    const rating = parseInt(review.rating) || 0

                    const monthKey = `${reviewDate.getFullYear()}-${String(reviewDate.getMonth() + 1).padStart(2, '0')}`
                    if (!monthlyTrends[monthKey]) {
                         monthlyTrends[monthKey] = {
                              month: monthKey,
                              reviews: 0,
                              totalRating: 0
                         }
                    }
                    monthlyTrends[monthKey].reviews++
                    monthlyTrends[monthKey].totalRating += rating
               })

               // Prepare monthly trends array
               const monthlyTrendsArray = Object.values(monthlyTrends)
                    .map((month) => ({
                         month: month.month,
                         reviews: month.reviews,
                         averageRating: month.reviews > 0 ? +(month.totalRating / month.reviews).toFixed(1) : 0
                    }))
                    .sort((a, b) => a.month.localeCompare(b.month))
                    .slice(-6) // Last 6 months (limited by sample data)

               // Prepare response data
               const reviewData = {
                    totalReviews: totalReviews,
                    averageRating: +averageRating.toFixed(1),
                    previousTotalReviews: 0, // Not available from this API
                    previousAverageRating: 0, // Not available from this API
                    responseRate: responseRate,
                    avgResponseTime: '—', // Not available from this API
                    ratingDistribution: ratingDistribution,
                    monthlyTrends: monthlyTrendsArray,
                    recentReviews: processedReviews.map((review) => ({
                         reviewId: review.review_id,
                         reviewer: review.author_name || 'Anonymous',
                         rating: parseInt(review.rating) || 0,
                         comment: review.review_text || '',
                         createTime: review.review_datetime_utc,
                         updateTime: review.review_datetime_utc,
                         reply: review.owner_response_text || null,
                         replyTime: review.owner_response_datetime_utc || null,
                         source: 'Google', // Business details API primarily returns Google reviews
                         likeCount: review.like_count || 0,
                         authorPhotoUrl: review.author_photo_url || null,
                         reviewPhotos: review.review_photos || null
                    }))
               }

               httpResponse(req, res, 200, 'Review data fetched successfully', reviewData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_BUSINESS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, new Error(`Failed to fetch review data: ${error.message}`), req)
          }
     }
}
