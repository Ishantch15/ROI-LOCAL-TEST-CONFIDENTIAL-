import axios from 'axios'
import xml2js from 'xml2js'

/**
 * Fetches a sitemap XML and returns all unique page URLs found inside it.
 * Supports standard sitemaps and sitemap indexes (recursive).
 *
 * @param {string} sitemapUrl - URL of the sitemap to fetch
 * @param {Set} visited - Tracks already-fetched sitemaps to prevent infinite loops
 * @param {number} depth - Current recursion depth (max 5)
 */
const fetchAndParseSitemap = async (sitemapUrl, visited = new Set(), depth = 0) => {
    if (depth > 5) return []
    if (visited.has(sitemapUrl)) return []

    visited.add(sitemapUrl)

    try {
        const { data: xml } = await axios.get(sitemapUrl, {
            timeout: 15000,
            headers: { 'User-Agent': 'ROISpectrum-Bot/1.0' }
        })

        const parser = new xml2js.Parser({ explicitArray: false })
        const result = await parser.parseStringPromise(xml)

        let pageUrls = []

        if (result.sitemapindex) {
            const list = result.sitemapindex.sitemap
            const sitemaps = Array.isArray(list) ? list : [list]

            const results = await Promise.allSettled(sitemaps.filter((s) => s?.loc).map((s) => fetchAndParseSitemap(s.loc, visited, depth + 1)))

            for (const r of results) {
                if (r.status === 'fulfilled') {
                    pageUrls = pageUrls.concat(r.value)
                }
            }
        } else if (result.urlset) {
            const list = result.urlset.url
            const urls = Array.isArray(list) ? list : [list]

            for (const u of urls) {
                if (u?.loc && isValidUrl(u.loc)) {
                    pageUrls.push(u.loc)
                }
            }
        }

        return [...new Set(pageUrls)]
    } catch {
        return []
    }
}

const isValidUrl = (str) => {
    try {
        new URL(str)
        return true
    } catch {
        return false
    }
}

export { fetchAndParseSitemap }
