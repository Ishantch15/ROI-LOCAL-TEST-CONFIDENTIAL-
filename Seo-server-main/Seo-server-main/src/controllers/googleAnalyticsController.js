// controllers/googleAnalyticsController.js
import { google } from 'googleapis'
import googleOAuthUtils, { RefreshTokenExpiredError } from '../util/googleOAuthUtils.js' // Add import
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'
import googleAnalyticsHelper from '../util/googleAnalyticsHelper.js'
export default {
     /**
      * Get Analytics accounts and properties for selection
      * @route GET /google/analytics/accounts
      */
     getAnalyticsAccounts: async (req, res, next) => {
          try {
               const { projectId } = req.query

               if (!projectId) {
                    return httpError(next, new Error(responseMessage.OAUTH_PROJECT_ID_MISSING), req, 400)
               }

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsAdmin = google.analyticsadmin({
                    version: 'v1alpha',
                    auth: oauth2Client
               })

               // Fetch all accounts
               const { data } = await analyticsAdmin.accounts.list()

               if (!data.accounts || data.accounts.length === 0) {
                    return httpResponse(req, res, 404, responseMessage.GOOGLE_ANALYTICS_NO_ACCOUNT_FOUND)
               }

               // Fetch properties for each account
               const accountsWithProperties = await Promise.all(
                    data.accounts.map(async (account) => {
                         const accountId = account.name.split('/')[1]

                         try {
                              const propertiesData = await analyticsAdmin.properties.list({
                                   filter: `parent:accounts/${accountId}`
                              })

                              const properties = propertiesData.data.properties
                                   ? propertiesData.data.properties.map((property) => ({
                                          propertyId: property.name.split('/')[1],
                                          propertyName: property.displayName
                                     }))
                                   : []

                              return {
                                   accountId,
                                   accountName: account.displayName,
                                   properties
                              }
                         } catch {
                              return {
                                   accountId,
                                   accountName: account.displayName,
                                   properties: []
                              }
                         }
                    })
               )

               httpResponse(req, res, 200, responseMessage.GOOGLE_ANALYTICS_FETCHED, {
                    accounts: accountsWithProperties,
                    connectedEmail: project.googleAnalyticsAuth.email
               })
          } catch (error) {
               // Handle refresh token expiration specifically
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Save selected Analytics property for project
      * @route POST /google/analytics/save
      */
     saveAnalyticsProperty: async (req, res, next) => {
          try {
               const { projectId, accountId, propertyId, propertyName } = req.body

               if (!projectId || !accountId || !propertyId) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Required fields')), req, 400)
               }

               const project = await Project.findOne({
                    _id: projectId
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Save selected property
               project.googleAnalyticsProperty = {
                    accountId,
                    propertyId,
                    propertyName,
                    email: project.googleAnalyticsAuth.email
               }

               await project.save()

               httpResponse(req, res, 200, responseMessage.GOOGLE_ANALYTICS_PROPERTY_SAVED, {
                    property: project.googleAnalyticsProperty
               })
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Get Analytics data for saved property
      * @route GET /google/analytics/data/:projectId
      */
     getAnalyticsData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { startDate = '30daysAgo', endDate = 'today', metrics, dimensions } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               // Default metrics and dimensions if not provided
               const defaultMetrics = [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'bounceRate' }, { name: 'averageSessionDuration' }]
               const defaultDimensions = [{ name: 'date' }, { name: 'country' }, { name: 'deviceCategory' }]

               const response = await analyticsData.properties.runReport({
                    property: `properties/${project.googleAnalyticsProperty.propertyId}`,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: dimensions ? JSON.parse(dimensions) : defaultDimensions,
                         metrics: metrics ? JSON.parse(metrics) : defaultMetrics,
                         limit: 1000
                    }
               })

               // Process and format the data
               const formattedData = {
                    propertyName: project.googleAnalyticsProperty.propertyName,
                    dateRange: { startDate, endDate },
                    dimensionHeaders: response.data.dimensionHeaders,
                    metricHeaders: response.data.metricHeaders,
                    rows: response.data.rows || [],
                    rowCount: response.data.rowCount || 0,
                    metadata: response.data.metadata
               }

               httpResponse(req, res, 200, responseMessage.GOOGLE_ANALYTICS_DATA_FETCHED, formattedData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Get real-time Analytics data
      * @route GET /google/analytics/realtime/:projectId
      */
     getRealtimeData: async (req, res, next) => {
          try {
               const { projectId } = req.params

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               const response = await analyticsData.properties.runRealtimeReport({
                    property: `properties/${project.googleAnalyticsProperty.propertyId}`,
                    requestBody: {
                         dimensions: [{ name: 'country' }, { name: 'deviceCategory' }, { name: 'unifiedScreenName' }],
                         metrics: [{ name: 'activeUsers' }],
                         limit: 10
                    }
               })

               httpResponse(req, res, 200, responseMessage.GOOGLE_ANALYTICS_DATA_FETCHED, {
                    propertyName: project.googleAnalyticsProperty.propertyName,
                    realtimeData: response.data
               })
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },
     /**
      * Get traffic sources data by type
      * @route GET /projects/:projectId/google/analytics/traffic-sources
      */
     getTrafficSourcesByType: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    selectedMetric = 'sessions',
                    trafficType = 'overview'
               } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               const propertyPath = `properties/${project.googleAnalyticsProperty.propertyId}`

               // Map frontend metric names to GA API metric names
               const metricMapping = {
                    sessions: 'sessions',
                    engagedSessions: 'engagedSessions',
                    newUsers: 'newUsers',
                    users: 'totalUsers',
                    views: 'screenPageViews',
                    avgEngagementTime: 'averageSessionDuration',
                    engagementRate: 'engagementRate',
                    conversions: 'conversions'
               }

               // Get the GA API metric name
               const gaMetricName = metricMapping[selectedMetric] || 'sessions'

               // Define all metrics for the overview cards
               const overviewMetrics = [
                    { name: 'sessions' },
                    { name: 'engagedSessions' },
                    { name: 'newUsers' },
                    { name: 'totalUsers' },
                    { name: 'screenPageViews' },
                    { name: 'averageSessionDuration' },
                    { name: 'engagementRate' },
                    { name: 'conversions' }
               ]

               // Define metrics for time series - only the selected metric
               const timeSeriesMetrics = [{ name: gaMetricName }]

               // --- Configure filters and dimensions based on traffic type ---
               const getTrafficConfig = (type) => {
                    switch (type) {
                         case 'organic':
                              return {
                                   filter: {
                                        filter: {
                                             fieldName: 'sessionDefaultChannelGroup',
                                             stringFilter: {
                                                  matchType: 'EXACT',
                                                  value: 'Organic Search'
                                             }
                                        }
                                   },
                                   breakdownDimension: 'firstUserSource', // Search engines
                                   breakdownName: 'searchEngine',
                                   title: 'Organic Traffic'
                              }

                         case 'paid':
                              return {
                                   filter: {
                                        filter: {
                                             fieldName: 'sessionDefaultChannelGroup',
                                             stringFilter: {
                                                  matchType: 'EXACT',
                                                  value: 'Paid Search'
                                             }
                                        }
                                   },
                                   breakdownDimension: 'firstUserSource', // Ad platforms
                                   breakdownName: 'source',
                                   title: 'Paid Traffic'
                              }

                         case 'social':
                              return {
                                   filter: {
                                        filter: {
                                             fieldName: 'sessionDefaultChannelGroup',
                                             stringFilter: {
                                                  matchType: 'EXACT',
                                                  value: 'Organic Social'
                                             }
                                        }
                                   },
                                   breakdownDimension: 'firstUserSource', // Social platforms
                                   breakdownName: 'source',
                                   title: 'Social Traffic'
                              }

                         case 'referral':
                              return {
                                   filter: {
                                        filter: {
                                             fieldName: 'sessionDefaultChannelGroup',
                                             stringFilter: {
                                                  matchType: 'EXACT',
                                                  value: 'Referral'
                                             }
                                        }
                                   },
                                   breakdownDimension: 'firstUserSource', // Referring websites
                                   breakdownName: 'source',
                                   title: 'Referral Traffic'
                              }

                         case 'overview':
                         default:
                              return {
                                   filter: null, // No filter for overview
                                   breakdownDimension: 'sessionDefaultChannelGroup', // Channels
                                   breakdownName: 'channel',
                                   title: 'Traffic Sources Overview'
                              }
                    }
               }

               const config = getTrafficConfig(trafficType)

               // --- Build GA API Requests ---

               // 1. Current Overall Metrics Request (for overview cards)
               const currentOverallRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         metrics: overviewMetrics,
                         ...(config.filter && { dimensionFilter: config.filter })
                    }
               }

               // 2. Time Series Request (for the selected metric)
               const timeSeriesRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: 'date' }],
                         metrics: timeSeriesMetrics,
                         ...(config.filter && { dimensionFilter: config.filter }),
                         orderBys: [{ dimension: { dimensionName: 'date' } }]
                    }
               }

               // 3. Breakdown Request (all metrics for the table)
               const breakdownRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: config.breakdownDimension }],
                         metrics: overviewMetrics,
                         ...(config.filter && { dimensionFilter: config.filter }),
                         orderBys: [{ metric: { metricName: gaMetricName }, desc: true }], // Sort by selected metric
                         limit: 20 // Limit to top 20 items
                    }
               }

               // Build array of promises
               const requests = [
                    analyticsData.properties.runReport(currentOverallRequest),
                    analyticsData.properties.runReport(timeSeriesRequest),
                    analyticsData.properties.runReport(breakdownRequest)
               ]

               // 4. Comparison requests (if dates provided)
               let comparisonRequests = []
               if (compareStartDate && compareEndDate) {
                    // Comparison overall metrics
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   metrics: overviewMetrics,
                                   ...(config.filter && { dimensionFilter: config.filter })
                              }
                         })
                    )

                    // Comparison time series
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: 'date' }],
                                   metrics: timeSeriesMetrics,
                                   ...(config.filter && { dimensionFilter: config.filter }),
                                   orderBys: [{ dimension: { dimensionName: 'date' } }]
                              }
                         })
                    )

                    // Comparison breakdown
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: config.breakdownDimension }],
                                   metrics: overviewMetrics,
                                   ...(config.filter && { dimensionFilter: config.filter }),
                                   orderBys: [{ metric: { metricName: gaMetricName }, desc: true }],
                                   limit: 20
                              }
                         })
                    )
               }

               // --- Run Requests in Parallel ---
               const [currentOverallResponse, timeSeriesResponse, breakdownResponse, ...comparisonResponses] = await Promise.all([
                    ...requests,
                    ...comparisonRequests
               ])

               // Extract comparison responses if available
               const [comparisonOverallResponse, comparisonTimeSeriesResponse, comparisonBreakdownResponse] =
                    comparisonResponses.length > 0 ? comparisonResponses : [null, null, null]

               // --- Process the data ---

               // Process time series data for the selected metric
               const processedTimeSeries = googleAnalyticsHelper.processTimeSeriesDataForMetric(
                    timeSeriesResponse.data,
                    comparisonTimeSeriesResponse?.data,
                    startDate,
                    endDate,
                    compareStartDate,
                    compareEndDate
               )

               // Process breakdown with comparison - use the appropriate breakdown name
               let processedBreakdown
               if (trafficType === 'overview') {
                    processedBreakdown = googleAnalyticsHelper.processChannelBreakdownWithComparison(
                         breakdownResponse.data,
                         comparisonBreakdownResponse?.data,
                         selectedMetric
                    )
               } else {
                    // For specific traffic types, use the generic breakdown processor
                    processedBreakdown = googleAnalyticsHelper.processGenericBreakdownWithComparison(
                         breakdownResponse.data,
                         comparisonBreakdownResponse?.data,
                         selectedMetric,
                         config.breakdownName
                    )
               }

               const processedData = {
                    overview: googleAnalyticsHelper.processOverallMetricsWithComparison(currentOverallResponse.data, comparisonOverallResponse?.data),
                    timeSeries: processedTimeSeries,
                    breakdown: processedBreakdown,
                    breakdownType: config.breakdownName, // Tell frontend what type of breakdown this is
                    selectedMetric: selectedMetric,
                    trafficType: trafficType,
                    title: config.title,
                    dateRange: { startDate, endDate },
                    compareDateRange: compareStartDate && compareEndDate ? { startDate: compareStartDate, endDate: compareEndDate } : null
               }

               httpResponse(req, res, 200, responseMessage.TRAFFIC_DATA_FETCHED, processedData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },
     /**
      * Get Audience data by type (geography, devices)
      * @route GET /projects/:projectId/google/analytics/audience
      */
     getAudienceData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    selectedMetric = 'sessions',
                    audienceType = 'geography'
               } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               const propertyPath = `properties/${project.googleAnalyticsProperty.propertyId}`

               // Map frontend metric names to GA API metric names
               const metricMapping = {
                    sessions: 'sessions',
                    engagedSessions: 'engagedSessions',
                    newUsers: 'newUsers',
                    users: 'totalUsers',
                    views: 'screenPageViews',
                    avgEngagementTime: 'averageSessionDuration',
                    engagementRate: 'engagementRate',
                    conversions: 'conversions'
               }

               // Define all metrics for the overview cards
               const overviewMetrics = [
                    { name: 'sessions' },
                    { name: 'engagedSessions' },
                    { name: 'newUsers' },
                    { name: 'totalUsers' },
                    { name: 'screenPageViews' },
                    { name: 'averageSessionDuration' },
                    { name: 'engagementRate' },
                    { name: 'conversions' }
               ]

               // --- Configure dimensions based on audience type ---
               const getAudienceConfig = (type) => {
                    switch (type) {
                         case 'geography':
                              return {
                                   breakdownDimension: 'country',
                                   breakdownName: 'country',
                                   title: 'Geography Audience'
                              }

                         case 'devices':
                              return {
                                   breakdownDimension: 'deviceCategory',
                                   breakdownName: 'device',
                                   title: 'Devices Audience'
                              }

                         default:
                              return {
                                   breakdownDimension: 'country',
                                   breakdownName: 'country',
                                   title: 'Geography Audience'
                              }
                    }
               }

               const config = getAudienceConfig(audienceType)

               // --- Build GA API Requests ---
               // We only need overview metrics and breakdown data (no time series)

               // 1. Current Overall Metrics Request (for overview cards)
               const currentOverallRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         metrics: overviewMetrics
                    }
               }

               // 2. Breakdown Request (all metrics for the table and charts)
               const breakdownRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: config.breakdownDimension }],
                         metrics: overviewMetrics,
                         orderBys: [{ metric: { metricName: metricMapping[selectedMetric] || 'sessions' }, desc: true }],
                         limit: 50 // Limit to top 50 items for audience data
                    }
               }

               // Build array of promises
               const requests = [analyticsData.properties.runReport(currentOverallRequest), analyticsData.properties.runReport(breakdownRequest)]

               // 3. Comparison requests (if dates provided)
               let comparisonRequests = []
               if (compareStartDate && compareEndDate) {
                    // Comparison overall metrics
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   metrics: overviewMetrics
                              }
                         })
                    )

                    // Comparison breakdown
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: config.breakdownDimension }],
                                   metrics: overviewMetrics,
                                   orderBys: [{ metric: { metricName: metricMapping[selectedMetric] || 'sessions' }, desc: true }],
                                   limit: 50
                              }
                         })
                    )
               }

               // --- Run Requests in Parallel ---
               const [currentOverallResponse, breakdownResponse, ...comparisonResponses] = await Promise.all([...requests, ...comparisonRequests])

               // Extract comparison responses if available
               const [comparisonOverallResponse, comparisonBreakdownResponse] = comparisonResponses.length > 0 ? comparisonResponses : [null, null]

               // --- Process the data ---

               // Process breakdown with comparison - use the appropriate breakdown name
               const processedBreakdown = googleAnalyticsHelper.processGenericBreakdownWithComparison(
                    breakdownResponse.data,
                    comparisonBreakdownResponse?.data,
                    selectedMetric,
                    config.breakdownName
               )

               const processedData = {
                    overview: googleAnalyticsHelper.processOverallMetricsWithComparison(currentOverallResponse.data, comparisonOverallResponse?.data),
                    breakdown: processedBreakdown,
                    breakdownType: config.breakdownName, // Tell frontend what type of breakdown this is
                    selectedMetric: selectedMetric,
                    audienceType: audienceType,
                    title: config.title,
                    dateRange: { startDate, endDate },
                    compareDateRange: compareStartDate && compareEndDate ? { startDate: compareStartDate, endDate: compareEndDate } : null
               }

               httpResponse(req, res, 200, responseMessage.AUDIENCE_DATA_FETCHED, processedData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },
     /**
      * Get Pages data by type (all-pages, landing-pages)
      * @route GET /projects/:projectId/google/analytics/pages
      */
     getPagesData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    selectedMetric = 'sessions',
                    pageType = 'all-pages'
               } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               const propertyPath = `properties/${project.googleAnalyticsProperty.propertyId}`

               // Map frontend metric names to GA API metric names
               const metricMapping = {
                    sessions: 'sessions',
                    engagedSessions: 'engagedSessions',
                    newUsers: 'newUsers',
                    users: 'totalUsers',
                    views: 'screenPageViews',
                    avgEngagementTime: 'averageSessionDuration',
                    engagementRate: 'engagementRate',
                    conversions: 'conversions'
               }

               // Define all metrics for the overview cards
               const overviewMetrics = [
                    { name: 'sessions' },
                    { name: 'engagedSessions' },
                    { name: 'newUsers' },
                    { name: 'totalUsers' },
                    { name: 'screenPageViews' },
                    { name: 'averageSessionDuration' },
                    { name: 'engagementRate' },
                    { name: 'conversions' }
               ]

               // Get the GA API metric name for time series
               const gaMetricName = metricMapping[selectedMetric] || 'sessions'
               const timeSeriesMetrics = [{ name: gaMetricName }]

               // --- Configure dimensions based on page type ---
               const getPagesConfig = (type) => {
                    switch (type) {
                         case 'all-pages':
                              return {
                                   breakdownDimension: 'pagePath',
                                   breakdownName: 'page',
                                   title: 'All Pages'
                              }

                         case 'landing-pages':
                              return {
                                   breakdownDimension: 'landingPage',
                                   breakdownName: 'page',
                                   title: 'Landing Pages'
                              }

                         default:
                              return {
                                   breakdownDimension: 'pagePath',
                                   breakdownName: 'page',
                                   title: 'All Pages'
                              }
                    }
               }

               const config = getPagesConfig(pageType)

               // --- Build GA API Requests ---

               // 1. Current Overall Metrics Request (for overview cards)
               const currentOverallRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         metrics: overviewMetrics
                    }
               }

               // 2. Time Series Request (for the selected metric)
               const timeSeriesRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: 'date' }],
                         metrics: timeSeriesMetrics,
                         orderBys: [{ dimension: { dimensionName: 'date' } }]
                    }
               }

               // 3. Breakdown Request (all metrics for the table and charts)
               const breakdownRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: config.breakdownDimension }],
                         metrics: overviewMetrics,
                         orderBys: [{ metric: { metricName: gaMetricName }, desc: true }],
                         limit: 50 // Limit to top 50 pages
                    }
               }

               // Build array of promises
               const requests = [
                    analyticsData.properties.runReport(currentOverallRequest),
                    analyticsData.properties.runReport(timeSeriesRequest),
                    analyticsData.properties.runReport(breakdownRequest)
               ]

               // 4. Comparison requests (if dates provided)
               let comparisonRequests = []
               if (compareStartDate && compareEndDate) {
                    // Comparison overall metrics
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   metrics: overviewMetrics
                              }
                         })
                    )

                    // Comparison time series
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: 'date' }],
                                   metrics: timeSeriesMetrics,
                                   orderBys: [{ dimension: { dimensionName: 'date' } }]
                              }
                         })
                    )

                    // Comparison breakdown
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: config.breakdownDimension }],
                                   metrics: overviewMetrics,
                                   orderBys: [{ metric: { metricName: gaMetricName }, desc: true }],
                                   limit: 50
                              }
                         })
                    )
               }

               // --- Run Requests in Parallel ---
               const [currentOverallResponse, timeSeriesResponse, breakdownResponse, ...comparisonResponses] = await Promise.all([
                    ...requests,
                    ...comparisonRequests
               ])

               // Extract comparison responses if available
               const [comparisonOverallResponse, comparisonTimeSeriesResponse, comparisonBreakdownResponse] =
                    comparisonResponses.length > 0 ? comparisonResponses : [null, null, null]

               // --- Process the data ---

               // Process time series data for the selected metric
               const processedTimeSeries = googleAnalyticsHelper.processTimeSeriesDataForMetric(
                    timeSeriesResponse.data,
                    comparisonTimeSeriesResponse?.data,
                    startDate,
                    endDate,
                    compareStartDate,
                    compareEndDate
               )

               // Process breakdown with comparison
               const processedBreakdown = googleAnalyticsHelper.processGenericBreakdownWithComparison(
                    breakdownResponse.data,
                    comparisonBreakdownResponse?.data,
                    selectedMetric,
                    config.breakdownName
               )

               const processedData = {
                    overview: googleAnalyticsHelper.processOverallMetricsWithComparison(currentOverallResponse.data, comparisonOverallResponse?.data),
                    timeSeries: processedTimeSeries,
                    breakdown: processedBreakdown,
                    breakdownType: config.breakdownName,
                    selectedMetric: selectedMetric,
                    pageType: pageType,
                    title: config.title,
                    dateRange: { startDate, endDate },
                    compareDateRange: compareStartDate && compareEndDate ? { startDate: compareStartDate, endDate: compareEndDate } : null
               }

               httpResponse(req, res, 200, responseMessage.PAGES_DATA_FETCHED, processedData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },
     /**
      * Get Conversions data by type (conversions, ads-campaigns)
      * @route GET /projects/:projectId/google/analytics/conversions
      */
     getConversionsData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    selectedMetric = 'conversions',
                    conversionType = 'conversions'
               } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleAnalyticsProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleAnalyticsAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const analyticsData = google.analyticsdata({
                    version: 'v1beta',
                    auth: oauth2Client
               })

               const propertyPath = `properties/${project.googleAnalyticsProperty.propertyId}`

               // Map frontend metric names to GA API metric names
               const metricMapping = {
                    sessions: 'sessions',
                    engagedSessions: 'engagedSessions',
                    newUsers: 'newUsers',
                    users: 'totalUsers',
                    views: 'screenPageViews',
                    avgEngagementTime: 'averageSessionDuration',
                    engagementRate: 'engagementRate',
                    conversions: 'conversions',
                    goalValue: 'totalRevenue'
               }

               // --- Configure dimensions and metrics based on conversion type ---
               const getConversionsConfig = (type) => {
                    switch (type) {
                         case 'conversions':
                              return {
                                   // Get all conversion events without filter
                                   breakdownDimension: 'eventName',
                                   breakdownName: 'goal',
                                   title: 'Conversions',
                                   dimensionFilter: null,
                                   overviewMetrics: [{ name: 'conversions' }, { name: 'totalRevenue' }],
                                   breakdownMetrics: [{ name: 'conversions' }, { name: 'totalRevenue' }]
                              }

                         case 'ads-campaigns':
                              return {
                                   breakdownDimension: 'sessionDefaultChannelGroup',
                                   breakdownName: 'product',
                                   title: 'Ads Campaigns',
                                   dimensionFilter: null,
                                   overviewMetrics: [
                                        { name: 'sessions' },
                                        { name: 'engagedSessions' },
                                        { name: 'newUsers' },
                                        { name: 'totalUsers' },
                                        { name: 'conversions' },
                                        { name: 'totalRevenue' }
                                   ],
                                   breakdownMetrics: [
                                        { name: 'sessions' },
                                        { name: 'engagedSessions' },
                                        { name: 'newUsers' },
                                        { name: 'totalUsers' },
                                        { name: 'screenPageViews' },
                                        { name: 'averageSessionDuration' },
                                        { name: 'engagementRate' },
                                        { name: 'conversions' },
                                        { name: 'totalRevenue' }
                                   ]
                              }

                         default:
                              return {
                                   breakdownDimension: 'eventName',
                                   breakdownName: 'goal',
                                   title: 'Conversions',
                                   dimensionFilter: null,
                                   overviewMetrics: [{ name: 'conversions' }, { name: 'totalRevenue' }],
                                   breakdownMetrics: [{ name: 'conversions' }, { name: 'totalRevenue' }]
                              }
                    }
               }

               const config = getConversionsConfig(conversionType)

               // Get the GA API metric name for time series
               const gaMetricName = metricMapping[selectedMetric] || 'conversions'
               const timeSeriesMetrics = [{ name: gaMetricName }]

               // --- Build GA API Requests ---

               // 1. Current Overall Metrics Request (for overview cards)
               const currentOverallRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         metrics: config.overviewMetrics
                    }
               }

               // 2. Time Series Request (for the selected metric)
               const timeSeriesRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: 'date' }],
                         metrics: timeSeriesMetrics,
                         orderBys: [{ dimension: { dimensionName: 'date' } }]
                    }
               }

               // 3. Breakdown Request (breakdown metrics for the table and charts)
               const breakdownRequest = {
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate, endDate }],
                         dimensions: [{ name: config.breakdownDimension }],
                         metrics: config.breakdownMetrics,
                         ...(config.dimensionFilter && { dimensionFilter: config.dimensionFilter }),
                         orderBys: [{ metric: { metricName: 'conversions' }, desc: true }], // Always sort by conversions for conversion data
                         limit: 50
                    }
               }

               // Build array of promises
               const requests = [
                    analyticsData.properties.runReport(currentOverallRequest),
                    analyticsData.properties.runReport(timeSeriesRequest),
                    analyticsData.properties.runReport(breakdownRequest)
               ]

               // 4. Comparison requests (if dates provided)
               let comparisonRequests = []
               if (compareStartDate && compareEndDate) {
                    // Comparison overall metrics
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   metrics: config.overviewMetrics
                              }
                         })
                    )

                    // Comparison time series
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: 'date' }],
                                   metrics: timeSeriesMetrics,
                                   orderBys: [{ dimension: { dimensionName: 'date' } }]
                              }
                         })
                    )

                    // Comparison breakdown
                    comparisonRequests.push(
                         analyticsData.properties.runReport({
                              property: propertyPath,
                              requestBody: {
                                   dateRanges: [{ startDate: compareStartDate, endDate: compareEndDate }],
                                   dimensions: [{ name: config.breakdownDimension }],
                                   metrics: config.breakdownMetrics,
                                   ...(config.dimensionFilter && { dimensionFilter: config.dimensionFilter }),
                                   orderBys: [{ metric: { metricName: 'conversions' }, desc: true }],
                                   limit: 50
                              }
                         })
                    )
               }

               // --- Run Requests in Parallel ---
               const [currentOverallResponse, timeSeriesResponse, breakdownResponse, ...comparisonResponses] = await Promise.all([
                    ...requests,
                    ...comparisonRequests
               ])

               // Extract comparison responses if available
               const [comparisonOverallResponse, comparisonTimeSeriesResponse, comparisonBreakdownResponse] =
                    comparisonResponses.length > 0 ? comparisonResponses : [null, null, null]

               // --- Process the data ---

               // Process time series data for the selected metric
               const processedTimeSeries = googleAnalyticsHelper.processTimeSeriesDataForMetric(
                    timeSeriesResponse.data,
                    comparisonTimeSeriesResponse?.data,
                    startDate,
                    endDate,
                    compareStartDate,
                    compareEndDate
               )
               // Process breakdown based on conversion type
               let processedBreakdown
               if (conversionType === 'conversions') {
                    processedBreakdown = googleAnalyticsHelper.processConversionsBreakdown(
                         breakdownResponse.data,
                         comparisonBreakdownResponse?.data,
                         selectedMetric,
                         config.breakdownName
                    )
               } else {
                    processedBreakdown = googleAnalyticsHelper.processGenericBreakdownWithComparison(
                         breakdownResponse.data,
                         comparisonBreakdownResponse?.data,
                         selectedMetric,
                         config.breakdownName
                    )
               }

               // Process overview with flexible handling
               const processedOverview = googleAnalyticsHelper.processFlexibleOverviewWithComparison(
                    currentOverallResponse.data,
                    comparisonOverallResponse?.data
               )

               const processedData = {
                    overview: processedOverview,
                    timeSeries: processedTimeSeries,
                    breakdown: processedBreakdown,
                    breakdownType: config.breakdownName,
                    selectedMetric: selectedMetric,
                    conversionType: conversionType,
                    title: config.title,
                    dateRange: { startDate, endDate },
                    compareDateRange: compareStartDate && compareEndDate ? { startDate: compareStartDate, endDate: compareEndDate } : null
               }

               httpResponse(req, res, 200, responseMessage.CONVERSIONS_DATA_FETCHED, processedData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_ANALYTICS_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     }
}
