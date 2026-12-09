import express from 'express'
import { runSitemapAnalysis, getMissingKeywords, runRedditAnalysis } from '../controllers/contentSuggestionController.js'

const router = express.Router()

// Called when user clicks "Analysis for Sitemap" button
router.post('/run-sitemap-analysis', runSitemapAnalysis) // POST /api/content-suggestions/run-sitemap-analysis

// Forward n8n Reddit request via Backend to avoid CORS
router.post('/run-reddit-analysis', runRedditAnalysis)

// Fetch saved missing keywords on page reload
router.get('/:projectId', getMissingKeywords) // GET /api/content-suggestions/:projectId

export default router
