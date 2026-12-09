import express from 'express'
import { saveSitemapUrls, getSitemapUrls, deleteSitemapUrl } from '../controllers/sitemapController.js'

const router = express.Router()

router.post('/save', saveSitemapUrls) // POST   /api/sitemap/save
router.get('/:projectId', getSitemapUrls) // GET    /api/sitemap/:projectId
router.delete('/:id', deleteSitemapUrl) // DELETE /api/sitemap/:id

export default router
