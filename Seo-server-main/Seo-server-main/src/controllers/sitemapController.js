import SitemapUrl from '../model/sitemapUrlModel.js'
import mongoose from 'mongoose'

const isValidUrl = (str) => {
    try {
        new URL(str)
        return true
    } catch {
        return false
    }
}

const saveSitemapUrls = async (req, res) => {
    try {
        const { projectId, urls } = req.body

        if (!projectId || !Array.isArray(urls) || urls.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Both projectId and urls are required'
            })
        }

        const cleaned = urls.map((u) => u.trim()).filter(Boolean)

        const invalid = cleaned.filter((u) => !isValidUrl(u))
        if (invalid.length > 0) {
            return res.status(400).json({
                success: false,
                error: `Invalid URLs detected: ${invalid.join(', ')}`
            })
        }

        await SitemapUrl.deleteMany({ projectId })

        const docs = cleaned.map((url) => ({ projectId, url }))

        const inserted = await SitemapUrl.insertMany(docs, { ordered: false })

        const count = inserted.length
        return res.status(200).json({
            success: true,
            message: `${count} sitemap ${count === 1 ? 'URL' : 'URLs'} saved successfully`,
            data: inserted
        })
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message })
    }
}

const getSitemapUrls = async (req, res) => {
    try {
        const { projectId } = req.params

        if (!projectId) {
            return res.status(400).json({
                success: false,
                error: 'projectId is required'
            })
        }

        const urls = await SitemapUrl.find({ projectId }).sort({ createdAt: -1 })

        return res.json({ success: true, data: urls })
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message })
    }
}

const deleteSitemapUrl = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, error: 'Invalid URL id' })
        }

        const deleted = await SitemapUrl.findByIdAndDelete(id)

        if (!deleted) {
            return res.status(404).json({ success: false, error: 'URL not found' })
        }

        return res.json({ success: true, message: 'URL deleted successfully' })
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message })
    }
}

export { saveSitemapUrls, getSitemapUrls, deleteSitemapUrl }
