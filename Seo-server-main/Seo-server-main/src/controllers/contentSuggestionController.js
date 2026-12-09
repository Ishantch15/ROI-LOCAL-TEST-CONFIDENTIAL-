import SitemapUrl from '../model/sitemapUrlModel.js'
import Keyword from '../model/keywordModel.js'
import * as sitemapService from '../services/sitemapService.js'
import * as openaiService from '../services/openaiService.js'

const runSitemapAnalysis = async (req, res) => {
     try {
          const { projectId } = req.body

          if (!projectId) {
               return res.status(400).json({
                    success: false,
                    error: 'projectId is required'
               })
          }

          const sitemapRecords = await SitemapUrl.find({ projectId })

          if (sitemapRecords.length === 0) {
               return res.status(400).json({
                    success: false,
                    error: 'Please save sitemap URLs in Project Settings first'
               })
          }

          let allPageUrls = []

          for (const record of sitemapRecords) {
               const urls = await sitemapService.fetchAndParseSitemap(record.url)
               allPageUrls = allPageUrls.concat(urls)
          }

          if (allPageUrls.length === 0) {
               return res.status(400).json({
                    success: false,
                    error: 'No URLs found in the sitemap. Please check the sitemap URL.'
               })
          }

          const domain = new URL(sitemapRecords[0].url).hostname

          const suggestionTitles = await openaiService.generateContentSuggestions(domain, allPageUrls)

          const missingKeywordsRaw = await openaiService.findMissingKeywords(domain, allPageUrls)

          const savedKeywords = []

          for (const item of missingKeywordsRaw) {
               const keywordText = typeof item === 'string' ? item : item?.keyword

               if (!keywordText) continue

               const exists = await Keyword.findOne({ projectId, keyword: keywordText })

               if (!exists) {
                    const saved = await Keyword.create({
                         projectId,
                         keyword: keywordText,
                         source: 'sitemap_analysis',
                         searchVolume: typeof item === 'object' ? item.searchVolume || null : null,
                         difficulty: typeof item === 'object' ? item.difficulty || null : null
                    })

                    savedKeywords.push(saved)
               }
          }

          return res.json({
               success: true,
               message: 'Analysis complete. Results below.',
               data: {
                    pageUrlsFetched: allPageUrls.length,
                    contentSuggestions: suggestionTitles,
                    missingKeywordsFound: savedKeywords.length,
                    missingKeywords: savedKeywords
               }
          })
     } catch (err) {
          return res.status(500).json({
               success: false,
               error: err.message
          })
     }
}

const getMissingKeywords = async (req, res) => {
     try {
          const { projectId } = req.params

          if (!projectId) {
               return res.status(400).json({
                    success: false,
                    error: 'projectId is required'
               })
          }

          const keywords = await Keyword.find({
               projectId,
               source: 'sitemap_analysis'
          }).sort({ createdAt: -1 })

          return res.json({
               success: true,
               data: keywords
          })
     } catch (err) {
          return res.status(500).json({
               success: false,
               error: err.message
          })
     }
}

const runRedditAnalysis = async (req, res) => {
     try {
          const { projectId, keywords, webhookUrl } = req.body

          if (!webhookUrl) {
               return res.status(400).json({
                    success: false,
                    error: 'webhookUrl is required for proxying'
               })
          }

          const response = await fetch(webhookUrl, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ projectId, keywords })
          })

          const textResponse = await response.text()
          let data

          try {
               data = textResponse ? JSON.parse(textResponse) : {}
          } catch {
               // N8n returns plain text "Workflow got started." by default
               data = { topics: [textResponse || `Success status: ${response.status}`] }
          }

          if (!response.ok) {
               return res.status(response.status).json({
                    success: false,
                    error: `Webhook returned status ${response.status}`,
                    details: data
               })
          }

          return res.json({
               success: true,
               data
          })
     } catch (err) {
          return res.status(500).json({
               success: false,
               error: err.message
          })
     }
}

export { runSitemapAnalysis, getMissingKeywords, runRedditAnalysis }
