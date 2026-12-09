import mongoose from 'mongoose'

const sitemapUrlSchema = new mongoose.Schema(
    {
        projectId: {
            type: String,
            required: true,
            trim: true
        },
        url: {
            type: String,
            required: true,
            trim: true
        }
    },
    { timestamps: true }
)

// Prevents saving the same URL twice for the same project
sitemapUrlSchema.index({ projectId: 1, url: 1 }, { unique: true })

const SitemapUrl = mongoose.model('SitemapUrl', sitemapUrlSchema)
export default SitemapUrl
