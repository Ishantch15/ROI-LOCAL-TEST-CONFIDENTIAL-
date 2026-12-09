import mongoose from 'mongoose'

const keywordSchema = new mongoose.Schema(
    {
        projectId: {
            type: String,
            required: true, // Project ID is mandatory
            trim: true
        },
        keyword: {
            type: String,
            required: true, // Keyword text is required
            trim: true
        },
        source: {
            type: String,
            default: 'sitemap_analysis'
        },
        searchVolume: {
            type: Number,
            default: null
        },
        difficulty: {
            type: Number,
            default: null
        }
    },
    { timestamps: true }
)

keywordSchema.index({ projectId: 1, keyword: 1 }, { unique: true })

const Keyword = mongoose.model('Keyword', keywordSchema)

export default Keyword
