// routes/googleRoutes.js
import express from 'express'
import googleOAuthController from '../controllers/googleOAuthController.js'
import googleAnalyticsController from '../controllers/googleAnalyticsController.js'
import googleConsoleController from '../controllers/googleConsoleController.js'
import googleBusinessController from '../controllers/googleBusinessController.js'
import reportingController from '../controllers/reportingController.js'
import authMiddleware from '../middleware/authMiddleware.js'
const router = express.Router()

// ===== OAuth Routes (Shared) =====
// OAuth callback
router.get('/auth/google/callback', authMiddleware.authenticate, googleOAuthController.oauthCallback)
// Initiate OAuth flow
router.get('/auth/google/:type', authMiddleware.authenticate, googleOAuthController.authorize)
// Remove connection
router.delete('/auth/google/:type/:projectId', authMiddleware.authenticate, googleOAuthController.removeConnection)

// ===== Google Analytics Routes =====
// Get Analytics accounts and properties
router.get('/google/analytics/accounts', authMiddleware.authenticate, googleAnalyticsController.getAnalyticsAccounts)
// Save selected Analytics property
router.post('/google/analytics/save', authMiddleware.authenticate, googleAnalyticsController.saveAnalyticsProperty)
// Get Analytics data
router.get('/google/analytics/data/:projectId', authMiddleware.authenticate, googleAnalyticsController.getAnalyticsData)
// Get real-time Analytics data
router.get('/google/analytics/realtime/:projectId', authMiddleware.authenticate, googleAnalyticsController.getRealtimeData)
// Traffic Sources Data Routes
router.get('/projects/:projectId/google/analytics/traffic-sources', authMiddleware.authenticate, googleAnalyticsController.getTrafficSourcesByType)
// Audience Data Routes
router.get('/projects/:projectId/google/analytics/audience', authMiddleware.authenticate, googleAnalyticsController.getAudienceData)
// Pages Data Routes
router.get('/projects/:projectId/google/analytics/pages', authMiddleware.authenticate, googleAnalyticsController.getPagesData)
// Conversions Data Routes
router.get('/projects/:projectId/google/analytics/conversions', authMiddleware.authenticate, googleAnalyticsController.getConversionsData)
router.post('/projects/:projectId/google/analytics/sources/sync', authMiddleware.authenticate, reportingController.syncAnalyticsSources)
router.post('/projects/:projectId/google/analytics/verify-tracking', authMiddleware.authenticate, reportingController.verifyTracking)
router.get('/projects/:projectId/google/analytics/tracking-health', authMiddleware.authenticate, reportingController.getTrackingHealth)
router.get('/projects/:projectId/google/analytics/lead-events', authMiddleware.authenticate, reportingController.getLeadEvents)
router.put('/projects/:projectId/google/analytics/service-areas', authMiddleware.authenticate, reportingController.saveServiceAreas)
router.get('/projects/:projectId/google/analytics/local-performance', authMiddleware.authenticate, reportingController.getLocalPerformance)
router.put('/projects/:projectId/google/analytics/lead-events', authMiddleware.authenticate, reportingController.saveLeadEvents)
router.post('/projects/:projectId/google/analytics/lead-events/sync', authMiddleware.authenticate, reportingController.syncLeadEvents)
router.post('/projects/:projectId/google/analytics/cities/sync', authMiddleware.authenticate, reportingController.syncCities)
router.put('/projects/:projectId/google/analytics/funnel', authMiddleware.authenticate, reportingController.saveFunnel)
router.put('/projects/:projectId/google/analytics/bigquery', authMiddleware.authenticate, reportingController.saveBigQueryLink)

// ===== Google Search Console Routes =====
// Get Search Console sites
router.get('/google/console/sites', authMiddleware.authenticate, googleConsoleController.getConsoleSites)
// Save selected Console property
router.post('/google/console/save', authMiddleware.authenticate, googleConsoleController.saveConsoleProperty)
// Get Console data
router.get('/google/console/data/:projectId', authMiddleware.authenticate, googleConsoleController.getConsoleData)
// Get Console performance data
router.get('/google/console/performance/:projectId', authMiddleware.authenticate, googleConsoleController.getPerformanceData)
// Get Top Queries with pagination
router.get('/google/console/top-queries/:projectId', authMiddleware.authenticate, googleConsoleController.getTopQueries)
// Get Top Pages with pagination
router.get('/google/console/top-pages/:projectId', authMiddleware.authenticate, googleConsoleController.getTopPages)
// Period-over-period comparison: last N days vs previous N days (period=7|30|90)
router.get('/google/console/compare/:projectId', authMiddleware.authenticate, googleConsoleController.getComparisonData)
router.post('/projects/:projectId/search-console/sync', authMiddleware.authenticate, reportingController.syncSearchConsole)
router.get('/projects/:projectId/search-console/queries', authMiddleware.authenticate, reportingController.getSearchQueries)
router.put('/projects/:projectId/search-console/tracked-keywords', authMiddleware.authenticate, reportingController.saveTrackedKeyword)
router.get('/projects/:projectId/search-console/tracked-keywords', authMiddleware.authenticate, reportingController.getKeywordRankings)
router.post('/projects/:projectId/search-console/inspect', authMiddleware.authenticate, reportingController.inspectUrl)
router.put('/projects/:projectId/search-console/brand-terms', authMiddleware.authenticate, reportingController.saveBrandTerms)
router.post('/projects/:projectId/search-console/ai-visibility', authMiddleware.authenticate, reportingController.uploadAiVisibility)
router.get('/projects/:projectId/search-console/ai-visibility', authMiddleware.authenticate, reportingController.getAiVisibility)
router.post('/projects/:projectId/search-console/tracked-keywords/sync', authMiddleware.authenticate, reportingController.syncTrackedKeywords)
router.post('/projects/:projectId/search-console/sitemaps/sync', authMiddleware.authenticate, reportingController.syncSitemaps)
router.get('/projects/:projectId/search-console/index-coverage', authMiddleware.authenticate, reportingController.getIndexCoverage)
router.put('/projects/:projectId/search-console/key-pages', authMiddleware.authenticate, reportingController.saveKeyPages)
router.post('/projects/:projectId/search-console/brand-split/sync', authMiddleware.authenticate, reportingController.syncBrandSplit)
router.get('/projects/:projectId/search-console/brand-split', authMiddleware.authenticate, reportingController.getBrandSplit)
router.post('/projects/:projectId/search-console/ai-visibility/preview', authMiddleware.authenticate, reportingController.previewAiVisibility)
router.put('/projects/:projectId/google/analytics/ai-source-rules', authMiddleware.authenticate, reportingController.saveAiSourceRules)
router.get('/projects/:projectId/reporting/setup', authMiddleware.authenticate, reportingController.getReportingSetup)

// ===== Google My Business Routes =====
// Get My Business profiles
router.get('/google/business/profiles', authMiddleware.authenticate, googleBusinessController.getBusinessProfiles)
// Save selected Business profile
router.post('/google/business/save', authMiddleware.authenticate, googleBusinessController.saveBusinessProfile)

// Get visibility/impressions data
router.get('/google/business/visibility/:projectId', authMiddleware.authenticate, googleBusinessController.getVisibilityData)
// Get engagement data (clicks, calls, directions, messages)
router.get('/google/business/engagement/:projectId', authMiddleware.authenticate, googleBusinessController.getEngagementData)
// Get customer actions data (bookings, orders, menu clicks)
router.get('/google/business/actions/:projectId', authMiddleware.authenticate, googleBusinessController.getCustomerActionsData)
// Get search keywords data
router.get('/google/business/keywords/:projectId', authMiddleware.authenticate, googleBusinessController.getKeywordData)
// Get insights data (limited - most deprecated)
// router.get('/google/business/insights/:projectId', authMiddleware.authenticate, googleBusinessController.getInsightsData)
// Get reviews data
router.get('/google/business/reviews/:projectId', authMiddleware.authenticate, googleBusinessController.getReviewData)

// Search for businesses using RapidAPI
router.get('/google/business/places', authMiddleware.authenticate, googleBusinessController.searchBusinessPlaces)

export default router
