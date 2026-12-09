// controllers/googleConsoleController.js
import { google } from 'googleapis'
import googleOAuthUtils, { RefreshTokenExpiredError } from '../util/googleOAuthUtils.js'
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import responseMessage from '../constant/responseMessage.js'
import Project from '../model/projectModel.js'

// Helper function to convert relative date strings to YYYY-MM-DD format
function convertDateString(dateString) {
     if (!dateString) return null

     const today = new Date()

     // If it's already in YYYY-MM-DD format, return as is
     if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
          return dateString
     }

     let targetDate = new Date()

     switch (dateString.toLowerCase()) {
          case 'today':
               targetDate = today
               break
          case 'yesterday':
               targetDate = new Date(today.getTime() - 24 * 60 * 60 * 1000)
               break
          case '7daysago':
               targetDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
               break
          case '30daysago':
               targetDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
               break
          case '90daysago':
               targetDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
               break
          default: {
               // Try to parse as a number of days ago (e.g., "14daysago")
               const daysMatch = dateString.match(/^(\d+)daysago$/i)
               if (daysMatch) {
                    const days = parseInt(daysMatch[1])
                    targetDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000)
               } else {
                    // If we can't parse it, try to create a Date object
                    targetDate = new Date(dateString)
                    if (isNaN(targetDate.getTime())) {
                         throw new Error(`Invalid date format: ${dateString}`)
                    }
               }
               break
          }
     }

     // Format as YYYY-MM-DD
     return targetDate.toISOString().split('T')[0]
}
// Helper function to fetch search analytics data to reduce redundancy
async function fetchSearchAnalyticsData(searchConsole, siteUrl, requestBody) {
     // Convert date strings to proper format
     const convertedRequestBody = { ...requestBody }
     if (convertedRequestBody.startDate) {
          convertedRequestBody.startDate = convertDateString(convertedRequestBody.startDate)
     }
     if (convertedRequestBody.endDate) {
          convertedRequestBody.endDate = convertDateString(convertedRequestBody.endDate)
     }

     const response = await searchConsole.searchanalytics.query({
          siteUrl,
          requestBody: {
               ...convertedRequestBody,
               dataState: 'final' // Ensure data is final
          }
     })
     return response.data
}

export default {
     /**
      * Get Search Console verified sites for selection
      * @route GET /google/console/sites
      */
     getConsoleSites: async (req, res, next) => {
          try {
               const { projectId } = req.query

               if (!projectId) {
                    return httpError(next, new Error(responseMessage.OAUTH_PROJECT_ID_MISSING), req, 400)
               }

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleConsoleAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               // Ensure valid token
               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')

               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({
                    version: 'v1',
                    auth: oauth2Client
               })

               // Fetch all verified sites
               const { data } = await searchConsole.sites.list()

               if (!data.siteEntry || data.siteEntry.length === 0) {
                    return httpResponse(req, res, 404, responseMessage.GOOGLE_CONSOLE_NO_SITES_FOUND)
               }

               // Format sites data
               const sites = data.siteEntry.map((site) => ({
                    siteUrl: site.siteUrl,
                    permissionLevel: site.permissionLevel
               }))

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_SITES_RETRIEVED, {
                    sites,
                    connectedEmail: project.googleConsoleAuth.email
               })
          } catch (error) {
               // Handle refresh token expiration specifically
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Save selected Search Console property for project
      * @route POST /google/console/save
      */
     saveConsoleProperty: async (req, res, next) => {
          try {
               const { projectId, siteUrl } = req.body

               if (!projectId || !siteUrl) {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Required fields')), req, 400)
               }

               const project = await Project.findOne({
                    _id: projectId
               })

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               if (!project.googleConsoleAuth) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               // Save selected property
               project.googleSearchConsoleProperty = {
                    siteUrl,
                    verified: true,
                    email: project.googleConsoleAuth.email
               }

               await project.save()

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_PROPERTY_SAVED, {
                    property: project.googleSearchConsoleProperty
               })
          } catch (error) {
               // Handle refresh token expiration specifically
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Get Search Console data for saved property (device and country only - pages removed)
      * @route GET /google/console/data/:projectId
      */
     getConsoleData: async (req, res, next) => {
          try {
               const { projectId } = req.params

               let {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    dimensions = ['device', 'country'], // Removed 'page' from default
                    rowLimit = 1000,
                    dataType = 'web'
               } = req.query

               // Handle dimensions parameter
               if (typeof dimensions === 'string') {
                    dimensions = dimensions.split(',').map((dim) => dim.trim())
               } else if (!Array.isArray(dimensions)) {
                    dimensions = [dimensions]
               }

               // Allowed dimensions (removed 'page')
               const allowedDimensions = ['device', 'country', 'date', 'searchAppearance']
               dimensions = dimensions.filter((dim) => allowedDimensions.includes(dim))
               if (dimensions.length === 0) dimensions = ['device']

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (!project.googleSearchConsoleProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')
               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({ version: 'v1', auth: oauth2Client })

               // Convert dates to proper format
               const convertedStartDate = convertDateString(startDate)
               const convertedEndDate = convertDateString(endDate)

               // Fetch primary data
               const mainData = await fetchSearchAnalyticsData(searchConsole, project.googleSearchConsoleProperty.siteUrl, {
                    startDate: convertedStartDate,
                    endDate: convertedEndDate,
                    dimensions,
                    rowLimit: parseInt(rowLimit),
                    type: dataType
               })

               const response = {
                    siteUrl: project.googleSearchConsoleProperty.siteUrl,
                    dateRange: {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         originalStartDate: startDate,
                         originalEndDate: endDate
                    },
                    dimensions,
                    rows: mainData.rows || [],
                    responseAggregationType: mainData.responseAggregationType
               }

               // Fetch comparison data if dates are provided
               if (compareStartDate && compareEndDate) {
                    const convertedCompareStartDate = convertDateString(compareStartDate)
                    const convertedCompareEndDate = convertDateString(compareEndDate)

                    const comparisonData = await fetchSearchAnalyticsData(searchConsole, project.googleSearchConsoleProperty.siteUrl, {
                         startDate: convertedCompareStartDate,
                         endDate: convertedCompareEndDate,
                         dimensions,
                         rowLimit: parseInt(rowLimit),
                         type: dataType
                    })

                    response.comparisonData = {
                         dateRange: {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              originalStartDate: compareStartDate,
                              originalEndDate: compareEndDate
                         },
                         rows: comparisonData.rows || [],
                         responseAggregationType: comparisonData.responseAggregationType
                    }
               }

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_DATA_FETCHED, response)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Get Search Console top pages with pagination
      * @route GET /google/console/top-pages/:projectId
      */
     getTopPages: async (req, res, next) => {
          try {
               const { projectId } = req.params

               let {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    page = 1,
                    limit = 25,
                    sortBy = 'clicks', // clicks, impressions, ctr, position
                    sortOrder = 'desc' // desc, asc
               } = req.query

               // Convert to numbers
               const pageNum = parseInt(page)
               const limitNum = parseInt(limit)
               const offset = (pageNum - 1) * limitNum

               // Validate sort parameters
               const validSortFields = ['clicks', 'impressions', 'ctr', 'position']
               const validSortOrders = ['asc', 'desc']

               if (!validSortFields.includes(sortBy)) sortBy = 'clicks'
               if (!validSortOrders.includes(sortOrder)) sortOrder = 'desc'

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (!project.googleSearchConsoleProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')
               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({ version: 'v1', auth: oauth2Client })
               const siteUrl = project.googleSearchConsoleProperty.siteUrl

               // Convert dates to proper format
               const convertedStartDate = convertDateString(startDate)
               const convertedEndDate = convertDateString(endDate)

               // Fetch pages data with larger limit for proper sorting
               const pagesData = await fetchSearchAnalyticsData(searchConsole, siteUrl, {
                    startDate: convertedStartDate,
                    endDate: convertedEndDate,
                    dimensions: ['page'],
                    rowLimit: 1000, // Get more data for proper sorting
                    type: 'web'
               })

               // Process and sort pages
               const processedPages = (pagesData.rows || [])
                    .map((row) => ({
                         page: row.keys?.[0] || '',
                         clicks: row.clicks || 0,
                         impressions: row.impressions || 0,
                         ctr: row.ctr || 0,
                         position: row.position || 0
                    }))
                    .filter((page) => page.page) // Remove empty pages
                    .sort((a, b) => {
                         const aValue = a[sortBy]
                         const bValue = b[sortBy]

                         if (sortOrder === 'desc') {
                              return bValue - aValue
                         } else {
                              return aValue - bValue
                         }
                    })

               // Calculate total count
               const totalPages = processedPages.length
               const totalPagesCount = Math.ceil(totalPages / limitNum)

               // Apply pagination
               const paginatedPages = processedPages.slice(offset, offset + limitNum)

               const response = {
                    pages: paginatedPages,
                    pagination: {
                         currentPage: pageNum,
                         totalPages: totalPagesCount,
                         totalItems: totalPages,
                         itemsPerPage: limitNum,
                         hasNextPage: pageNum < totalPagesCount,
                         hasPreviousPage: pageNum > 1
                    },
                    sorting: {
                         sortBy,
                         sortOrder
                    },
                    dateRange: {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         originalStartDate: startDate,
                         originalEndDate: endDate
                    },
                    siteUrl
               }

               // Fetch comparison data if dates are provided
               if (compareStartDate && compareEndDate) {
                    const convertedCompareStartDate = convertDateString(compareStartDate)
                    const convertedCompareEndDate = convertDateString(compareEndDate)

                    const comparisonPagesData = await fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: convertedCompareStartDate,
                         endDate: convertedCompareEndDate,
                         dimensions: ['page'],
                         rowLimit: 1000,
                         type: 'web'
                    })

                    // Process comparison data into a map for easy lookup
                    const comparisonMap = {}
                    ;(comparisonPagesData.rows || []).forEach((row) => {
                         const page = row.keys?.[0]
                         if (page) {
                              comparisonMap[page] = {
                                   clicks: row.clicks || 0,
                                   impressions: row.impressions || 0,
                                   ctr: row.ctr || 0,
                                   position: row.position || 0
                              }
                         }
                    })

                    response.comparisonData = {
                         dateRange: {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              originalStartDate: compareStartDate,
                              originalEndDate: compareEndDate
                         },
                         pagesMap: comparisonMap
                    }
               }

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_DATA_FETCHED, response)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Get Search Console performance data
      * @route GET /google/console/performance/:projectId
      */
     getPerformanceData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { startDate = '30daysAgo', endDate = 'today', compareStartDate, compareEndDate } = req.query

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (!project.googleSearchConsoleProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')
               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({ version: 'v1', auth: oauth2Client })
               const siteUrl = project.googleSearchConsoleProperty.siteUrl

               // Convert dates to proper format
               const convertedStartDate = convertDateString(startDate)
               const convertedEndDate = convertDateString(endDate)

               // Fetch main performance data
               const [performanceResponse, topQueriesResponse, topPagesResponse] = await Promise.all([
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         dimensions: ['date'],
                         type: 'web',
                         aggregationType: 'byProperty'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         dimensions: ['query'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         dimensions: ['page'],
                         rowLimit: 10,
                         type: 'web'
                    })
               ])
               const calculateSummary = (rows) => {
                    const totalClicks = rows?.reduce((sum, row) => sum + (row.clicks || 0), 0) || 0
                    const totalImpressions = rows?.reduce((sum, row) => sum + (row.impressions || 0), 0) || 0
                    const averageCtr = rows?.reduce((sum, row) => sum + (row.ctr || 0), 0) / (rows?.length || 1) || 0
                    const averagePosition = rows?.reduce((sum, row) => sum + (row.position || 0), 0) / (rows?.length || 1) || 0
                    return { totalClicks, totalImpressions, averageCtr, averagePosition }
               }

               const performanceData = {
                    siteUrl,
                    dateRange: {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         originalStartDate: startDate,
                         originalEndDate: endDate
                    },
                    dailyPerformance: performanceResponse.rows || [],
                    topQueries: topQueriesResponse.rows || [],
                    topPages: topPagesResponse.rows || [],
                    summary: calculateSummary(performanceResponse.rows)
               }

               // Fetch comparison data if dates are provided
               if (compareStartDate && compareEndDate) {
                    const convertedCompareStartDate = convertDateString(compareStartDate)
                    const convertedCompareEndDate = convertDateString(compareEndDate)

                    const [comparePerformance, compareTopQueries, compareTopPages] = await Promise.all([
                         fetchSearchAnalyticsData(searchConsole, siteUrl, {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              dimensions: ['date'],
                              type: 'web',
                              aggregationType: 'byProperty'
                         }),
                         fetchSearchAnalyticsData(searchConsole, siteUrl, {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              dimensions: ['query'],
                              rowLimit: 10,
                              type: 'web'
                         }),
                         fetchSearchAnalyticsData(searchConsole, siteUrl, {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              dimensions: ['page'],
                              rowLimit: 10,
                              type: 'web'
                         })
                    ])

                    performanceData.comparisonData = {
                         dateRange: {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              originalStartDate: compareStartDate,
                              originalEndDate: compareEndDate
                         },
                         dailyPerformance: comparePerformance.rows || [],
                         topQueries: compareTopQueries.rows || [],
                         topPages: compareTopPages.rows || [],
                         summary: calculateSummary(comparePerformance.rows)
                    }
               }

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_DATA_FETCHED, performanceData)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },
     /**
      * Get Search Console top queries with pagination
      * @route GET /google/console/top-queries/:projectId
      */
     getTopQueries: async (req, res, next) => {
          try {
               const { projectId } = req.params

               let {
                    startDate = '30daysAgo',
                    endDate = 'today',
                    compareStartDate,
                    compareEndDate,
                    page = 1,
                    limit = 25,
                    sortBy = 'clicks', // clicks, impressions, ctr, position
                    sortOrder = 'desc' // desc, asc
               } = req.query

               // Convert to numbers
               const pageNum = parseInt(page)
               const limitNum = parseInt(limit)
               const offset = (pageNum - 1) * limitNum

               // Validate sort parameters
               const validSortFields = ['clicks', 'impressions', 'ctr', 'position']
               const validSortOrders = ['asc', 'desc']

               if (!validSortFields.includes(sortBy)) sortBy = 'clicks'
               if (!validSortOrders.includes(sortOrder)) sortOrder = 'desc'

               const project = await Project.findOne({
                    _id: projectId
               }).select('+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate')

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (!project.googleSearchConsoleProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')
               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({ version: 'v1', auth: oauth2Client })
               const siteUrl = project.googleSearchConsoleProperty.siteUrl

               // Convert dates to proper format
               const convertedStartDate = convertDateString(startDate)
               const convertedEndDate = convertDateString(endDate)

               // Fetch queries data with larger limit for proper sorting
               const queriesData = await fetchSearchAnalyticsData(searchConsole, siteUrl, {
                    startDate: convertedStartDate,
                    endDate: convertedEndDate,
                    dimensions: ['query'],
                    rowLimit: 1000, // Get more data for proper sorting
                    type: 'web'
               })

               // Process and sort queries
               const processedQueries = (queriesData.rows || [])
                    .map((row) => ({
                         query: row.keys?.[0] || '',
                         clicks: row.clicks || 0,
                         impressions: row.impressions || 0,
                         ctr: row.ctr || 0,
                         position: row.position || 0
                    }))
                    .filter((query) => query.query) // Remove empty queries
                    .sort((a, b) => {
                         const aValue = a[sortBy]
                         const bValue = b[sortBy]

                         if (sortOrder === 'desc') {
                              return bValue - aValue
                         } else {
                              return aValue - bValue
                         }
                    })

               // Calculate total count
               const totalQueries = processedQueries.length
               const totalPages = Math.ceil(totalQueries / limitNum)

               // Apply pagination
               const paginatedQueries = processedQueries.slice(offset, offset + limitNum)

               const response = {
                    queries: paginatedQueries,
                    pagination: {
                         currentPage: pageNum,
                         totalPages,
                         totalItems: totalQueries,
                         itemsPerPage: limitNum,
                         hasNextPage: pageNum < totalPages,
                         hasPreviousPage: pageNum > 1
                    },
                    sorting: {
                         sortBy,
                         sortOrder
                    },
                    dateRange: {
                         startDate: convertedStartDate,
                         endDate: convertedEndDate,
                         originalStartDate: startDate,
                         originalEndDate: endDate
                    },
                    siteUrl
               }

               // Fetch comparison data if dates are provided
               if (compareStartDate && compareEndDate) {
                    const convertedCompareStartDate = convertDateString(compareStartDate)
                    const convertedCompareEndDate = convertDateString(compareEndDate)

                    const comparisonQueriesData = await fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: convertedCompareStartDate,
                         endDate: convertedCompareEndDate,
                         dimensions: ['query'],
                         rowLimit: 1000,
                         type: 'web'
                    })

                    // Process comparison data into a map for easy lookup
                    const comparisonMap = {}
                    ;(comparisonQueriesData.rows || []).forEach((row) => {
                         const query = row.keys?.[0]
                         if (query) {
                              comparisonMap[query] = {
                                   clicks: row.clicks || 0,
                                   impressions: row.impressions || 0,
                                   ctr: row.ctr || 0,
                                   position: row.position || 0
                              }
                         }
                    })

                    response.comparisonData = {
                         dateRange: {
                              startDate: convertedCompareStartDate,
                              endDate: convertedCompareEndDate,
                              originalStartDate: compareStartDate,
                              originalEndDate: compareEndDate
                         },
                         queriesMap: comparisonMap
                    }
               }

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_DATA_FETCHED, response)
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     },

     /**
      * Period-over-period comparison (7 / 30 / 90 days)
      * Last N days  vs  the N days before that — auto-calculated, no manual dates needed
      * @route GET /google/console/compare/:projectId?period=7|30|90
      */
     getComparisonData: async (req, res, next) => {
          try {
               const { projectId } = req.params
               let { period = '30' } = req.query

               // Validate period — only 7, 30, 90 allowed
               const allowedPeriods = [7, 30, 90]
               const periodDays = parseInt(period)
               if (!allowedPeriods.includes(periodDays)) {
                    return httpError(next, new Error(`Invalid period. Allowed values: 7, 30, 90`), req, 400)
               }

               const project = await Project.findOne({ _id: projectId }).select(
                    '+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate'
               )

               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }
               if (!project.googleSearchConsoleProperty) {
                    return httpError(next, new Error(responseMessage.GOOGLE_CONSOLE_NOT_CONNECTED), req, 400)
               }

               const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')
               googleOAuthUtils.setCredentials({
                    access_token: accessToken,
                    refresh_token: project.googleConsoleAuth.refreshToken
               })

               const oauth2Client = googleOAuthUtils.getOAuth2Client()
               const searchConsole = google.searchconsole({ version: 'v1', auth: oauth2Client })
               const siteUrl = project.googleSearchConsoleProperty.siteUrl

               // ── Auto-calculate date ranges ────────────────────────────────
               // Current period  : yesterday back N days
               // Previous period : day before current start, back another N days
               const pad = (d) => d.toISOString().split('T')[0]
               const today = new Date()

               const currentEnd = new Date(today)
               currentEnd.setDate(today.getDate() - 1)
               const currentStart = new Date(today)
               currentStart.setDate(today.getDate() - periodDays)
               const prevEnd = new Date(today)
               prevEnd.setDate(today.getDate() - periodDays - 1)
               const prevStart = new Date(today)
               prevStart.setDate(today.getDate() - periodDays * 2)

               const currentStartStr = pad(currentStart)
               const currentEndStr = pad(currentEnd)
               const prevStartStr = pad(prevStart)
               const prevEndStr = pad(prevEnd)

               // ── Fetch ALL 10 datasets for both periods in ONE parallel batch ──
               const [
                    currentPerf,
                    currentQueries,
                    currentPages,
                    currentDevices,
                    currentCountries,
                    prevPerf,
                    prevQueries,
                    prevPages,
                    prevDevices,
                    prevCountries
               ] = await Promise.all([
                    // ── Current period ──────────────────────────────────────
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: currentStartStr,
                         endDate: currentEndStr,
                         dimensions: ['date'],
                         type: 'web',
                         aggregationType: 'byProperty'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: currentStartStr,
                         endDate: currentEndStr,
                         dimensions: ['query'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: currentStartStr,
                         endDate: currentEndStr,
                         dimensions: ['page'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: currentStartStr,
                         endDate: currentEndStr,
                         dimensions: ['device'],
                         rowLimit: 100,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: currentStartStr,
                         endDate: currentEndStr,
                         dimensions: ['country'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    // ── Previous period ─────────────────────────────────────
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: prevStartStr,
                         endDate: prevEndStr,
                         dimensions: ['date'],
                         type: 'web',
                         aggregationType: 'byProperty'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: prevStartStr,
                         endDate: prevEndStr,
                         dimensions: ['query'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: prevStartStr,
                         endDate: prevEndStr,
                         dimensions: ['page'],
                         rowLimit: 10,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: prevStartStr,
                         endDate: prevEndStr,
                         dimensions: ['device'],
                         rowLimit: 100,
                         type: 'web'
                    }),
                    fetchSearchAnalyticsData(searchConsole, siteUrl, {
                         startDate: prevStartStr,
                         endDate: prevEndStr,
                         dimensions: ['country'],
                         rowLimit: 10,
                         type: 'web'
                    })
               ])

               // ── Helpers ───────────────────────────────────────────────────
               const buildSummary = (rows = []) => ({
                    totalClicks: rows.reduce((s, r) => s + (r.clicks || 0), 0),
                    totalImpressions: rows.reduce((s, r) => s + (r.impressions || 0), 0),
                    averageCtr: rows.length ? rows.reduce((s, r) => s + (r.ctr || 0), 0) / rows.length : 0,
                    averagePosition: rows.length ? rows.reduce((s, r) => s + (r.position || 0), 0) / rows.length : 0
               })

               // % change helper
               // Returns null when previous = 0 (new entry — no meaningful % exists)
               // Returns 100 only for overall summary KPIs where 0→something is meaningful
               const pctChange = (current, previous, treatZeroAsNew = false) => {
                    if (previous === 0) return treatZeroAsNew ? null : current === 0 ? 0 : 100
                    return parseFloat((((current - previous) / previous) * 100).toFixed(2))
               }

               // Build a lookup map keyed by the first dimension key (device / country / query / page)
               const toMap = (rows = []) => {
                    const map = {}
                    rows.forEach((r) => {
                         const k = r.keys?.[0]
                         if (k) map[k] = r
                    })
                    return map
               }

               // Produce a { current, previous, delta, isNew } block for any row pair
               // isNew = true means this entry did not exist in the previous period
               const rowDelta = (curr, prev) => {
                    const isNew = !prev.clicks && !prev.impressions && !prev.position
                    return {
                         isNew, // frontend can show a "NEW" badge instead of % arrows
                         current: {
                              clicks: curr.clicks || 0,
                              impressions: curr.impressions || 0,
                              ctr: parseFloat(((curr.ctr || 0) * 100).toFixed(2)),
                              position: parseFloat((curr.position || 0).toFixed(2))
                         },
                         previous: {
                              clicks: prev.clicks || 0,
                              impressions: prev.impressions || 0,
                              ctr: parseFloat(((prev.ctr || 0) * 100).toFixed(2)),
                              position: parseFloat((prev.position || 0).toFixed(2))
                         },
                         delta: {
                              // null = new entry, no previous data to compare against
                              clicksPct: isNew ? null : pctChange(curr.clicks || 0, prev.clicks || 0),
                              impressionsPct: isNew ? null : pctChange(curr.impressions || 0, prev.impressions || 0),
                              ctrPct: isNew ? null : pctChange(curr.ctr || 0, prev.ctr || 0),
                              // position: inverted (lower number = better rank)
                              // null when new entry (position went from 0 = didn't exist)
                              positionPct: isNew ? null : pctChange(prev.position || 0, curr.position || 0)
                         }
                    }
               }

               const cSummary = buildSummary(currentPerf.rows)
               const pSummary = buildSummary(prevPerf.rows)

               // ── Top-level metric deltas ───────────────────────────────────
               const delta = {
                    clicks: {
                         current: cSummary.totalClicks,
                         previous: pSummary.totalClicks,
                         change: cSummary.totalClicks - pSummary.totalClicks,
                         changePct: pctChange(cSummary.totalClicks, pSummary.totalClicks)
                    },
                    impressions: {
                         current: cSummary.totalImpressions,
                         previous: pSummary.totalImpressions,
                         change: cSummary.totalImpressions - pSummary.totalImpressions,
                         changePct: pctChange(cSummary.totalImpressions, pSummary.totalImpressions)
                    },
                    ctr: {
                         current: parseFloat((cSummary.averageCtr * 100).toFixed(2)),
                         previous: parseFloat((pSummary.averageCtr * 100).toFixed(2)),
                         change: parseFloat(((cSummary.averageCtr - pSummary.averageCtr) * 100).toFixed(2)),
                         changePct: pctChange(cSummary.averageCtr, pSummary.averageCtr)
                    },
                    position: {
                         current: parseFloat(cSummary.averagePosition.toFixed(2)),
                         previous: parseFloat(pSummary.averagePosition.toFixed(2)),
                         change: parseFloat((cSummary.averagePosition - pSummary.averagePosition).toFixed(2)),
                         // Inverted: improvement = position number went DOWN
                         changePct: pctChange(pSummary.averagePosition, cSummary.averagePosition)
                    }
               }

               // ── Top Queries with delta ─────────────────────────────────
               const prevQueriesMap = toMap(prevQueries.rows)
               const topQueriesWithDelta = (currentQueries.rows || []).map((r) => ({
                    query: r.keys?.[0] || '',
                    ...rowDelta(r, prevQueriesMap[r.keys?.[0]] || {})
               }))

               // ── Top Pages with delta ───────────────────────────────────────
               const prevPagesMap = toMap(prevPages.rows)
               const topPagesWithDelta = (currentPages.rows || []).map((r) => ({
                    page: r.keys?.[0] || '',
                    ...rowDelta(r, prevPagesMap[r.keys?.[0]] || {})
               }))

               // ── Devices with delta (MOBILE / DESKTOP / TABLET) ────────────
               const prevDevicesMap = toMap(prevDevices.rows)
               const devicesWithDelta = (currentDevices.rows || []).map((r) => ({
                    device: r.keys?.[0] || '',
                    ...rowDelta(r, prevDevicesMap[r.keys?.[0]] || {})
               }))

               // ── Top Countries with delta ───────────────────────────────────
               const prevCountriesMap = toMap(prevCountries.rows)
               const countriesWithDelta = (currentCountries.rows || []).map((r) => ({
                    country: r.keys?.[0] || '', // e.g. "ind", "usa", "gbr"
                    ...rowDelta(r, prevCountriesMap[r.keys?.[0]] || {})
               }))

               httpResponse(req, res, 200, responseMessage.GOOGLE_CONSOLE_DATA_FETCHED, {
                    siteUrl,
                    period: periodDays,
                    currentPeriod: { startDate: currentStartStr, endDate: currentEndStr },
                    previousPeriod: { startDate: prevStartStr, endDate: prevEndStr },
                    // Overall KPI cards with % change
                    delta,
                    // Daily chart for both periods
                    dailyPerformance: {
                         current: currentPerf.rows || [],
                         previous: prevPerf.rows || []
                    },
                    // Top 10 queries with before/after comparison
                    topQueries: topQueriesWithDelta,
                    // Top 10 pages with before/after comparison
                    topPages: topPagesWithDelta,
                    // Device breakdown (MOBILE / DESKTOP / TABLET) with comparison
                    devices: devicesWithDelta,
                    // Top 10 countries with comparison
                    countries: countriesWithDelta
               })
          } catch (error) {
               if (error instanceof RefreshTokenExpiredError) {
                    return httpError(next, new Error(responseMessage.GOOGLE_SEARCH_CONSOLE_CONNECTION_EXPIRED), req, 401)
               }
               httpError(next, error, req)
          }
     }
}
