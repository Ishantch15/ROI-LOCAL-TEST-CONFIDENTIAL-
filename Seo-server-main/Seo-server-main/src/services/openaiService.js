import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

const findMissingKeywords = async (domain, pageUrls) => {
    try {
        const urlList = pageUrls.slice(0, 80).join('\n')

        const prompt = `
You are a professional SEO analyst.

Website domain: ${domain}

These are the current pages from the website's sitemap:
${urlList}

Task:
Find 10–15 important SEO keywords this website is missing.

Rules:
- Return only keyword phrases
- No explanations
- No markdown
- JSON array only

Example:
[
"seo tools for beginners",
"technical seo checklist",
"seo audit guide"
]
`

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
            max_tokens: 1000
        })

        const raw = response.choices[0].message.content.trim()
        const clean = raw.replace(/```json|```/g, '').trim()
        const keywords = JSON.parse(clean)

        return keywords
    } catch {
        return []
    }
}

const generateContentSuggestions = async (domain, pageUrls) => {
    try {
        const urlList = pageUrls.slice(0, 80).join('\n')

        const prompt = `
You are an expert SEO strategist.

Website: ${domain}

Existing pages from sitemap:
${urlList}

Suggest 8 new SEO-friendly article titles this website should publish.

Rules:
- Topics must NOT already exist in the sitemap
- JSON array only
- No explanation

Example:
[
"10 Best SEO Strategies for 2026",
"Complete Technical SEO Checklist",
"How to Improve Core Web Vitals"
]
`

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.5,
            max_tokens: 800
        })

        const raw = response.choices[0].message.content.trim()
        const clean = raw.replace(/```json|```/g, '').trim()

        return JSON.parse(clean)
    } catch {
        return [
            '10 Best SEO Strategies for 2026',
            'How to Improve Core Web Vitals',
            'Complete Guide to Technical SEO Audits',
            'Long-tail Keywords: Finding Hidden Opportunities',
            'Content Clusters vs Pillar Pages Explained'
        ]
    }
}

export { findMissingKeywords, generateContentSuggestions }
