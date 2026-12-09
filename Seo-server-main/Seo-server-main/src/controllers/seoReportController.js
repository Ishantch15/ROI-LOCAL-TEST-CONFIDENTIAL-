import config from '../config/config.js'
import responseMessage from '../constant/responseMessage.js'
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import axios from 'axios'

export default {
     getSeoReport: async (req, res, next) => {
          try {
               const queryParams = new URLSearchParams({
                    url: req.query.url,
                    key: config.SEO_REVIEW_API_KEY
               }).toString()
               const API_BASE_URL = config.SEO_REVIEW_BASE_URL
               // Extract the API path dynamically
               const basePath = '/api/v1/seo-report'
               const fullPath = req.originalUrl.split('?')[0]
               const dynamicPath = fullPath.replace(basePath, '').replace(/^\/|\/$/g, '') // Ensures no leading/trailing slashes
               const API_URL = `${API_BASE_URL}/${dynamicPath}?${queryParams}`
               const response = await fetch(API_URL)
               if (!response.ok) {
                    throw new Error(`Failed to fetch SEO data. Status: ${response.status}`)
               }
               const data = await response.json()
               if (data.status === 'error') {
                    return httpError(next, new Error(data['error message']), req, 400)
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     getSeoReportByKeywordEveryWhere: async (req, res, next) => {
          try {
               const { endpoint } = req.params
               const API_URL = config.KEYWORD_EVERY_WHERE_BASE_URL
               const API_KEY = config.KEYWORD_EVERY_WHERE_API_KEY

               // Validate endpoint
               const validEndpoints = ['get_domain_keywords', 'get_domain_backlinks']
               if (!validEndpoints.includes(endpoint)) {
                    return httpError(next, new Error(`Invalid endpoint. Supported endpoints: ${validEndpoints.join(', ')}`), req, 400)
               }

               // Extract parameters from request body with defaults
               const { domain, country = '', num = 10, page = 1 } = req.body

               // Build request parameters array
               const requestParams = []

               // Common parameters for all endpoints
               if (domain) {
                    requestParams.push(['domain', domain])
               }
               requestParams.push(['country', country])

               // Endpoint-specific parameters
               switch (endpoint) {
                    case 'get_domain_keywords':
                         // Parameters: domain, country, num
                         requestParams.push(['num', num])
                         break

                    case 'get_domain_backlinks':
                         // Parameters: domain, country, num, page
                         requestParams.push(['num', num])
                         requestParams.push(['page', page])
                         break
               }

               // Validate required parameters
               if (!domain) {
                    return httpError(next, new Error('Domain parameter is required in request body'), req, 400)
               }

               let response
               await fetch(`${API_URL}/v1/${endpoint}`, {
                    method: 'POST',
                    body: new URLSearchParams(requestParams),
                    headers: {
                         Accept: 'application/json',
                         Authorization: `Bearer ${API_KEY}`
                    }
               })
                    .then((res) => res.text())
                    .then((text) => {
                         response = JSON.parse(text)
                    })
                    .catch((error) => {
                         throw error
                    })

               // Check for API errors in response
               if (response && response.status === 'error') {
                    return httpError(
                         next,
                         new Error(response.message || response['error message'] || 'Keywords Everywhere API returned an error'),
                         req,
                         400
                    )
               }

               // // Check for structured error responses with message and description
               if (response && (response.message || response.description)) {
                    return httpResponse(req, res, 200, response.message, {
                         error: true,
                         message: response.message,
                         description: response.description,
                         request_parameters: Object.fromEntries(requestParams)
                    })
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, {
                    endpoint,
                    data: response.data || response,
                    request_parameters: Object.fromEntries(requestParams)
               })
          } catch (error) {
               // console.error('Keywords Everywhere API Error:', error.message)
               return httpError(next, error, req, 500)
          }
     },
     getDomainMetrics: async (req, res, next) => {
          try {
               const { domain } = req.body
               if (!domain) {
                    return httpError(next, new Error('Domain parameter is required in request body'), req, 400)
               }
               const options = {
                    method: 'GET',
                    url: `https://domain-metrics-check.p.rapidapi.com/domain-metrics/${domain}/`,
                    headers: {
                         'x-rapidapi-key': config.RAPIDAPI_KEY,
                         'x-rapidapi-host': 'domain-metrics-check.p.rapidapi.com'
                    }
               }

               const response = await axios.request(options)
               if (response.data.status === 'error') {
                    return httpError(next, new Error(response.data.message || 'Domain Metrics API returned an error'), req, 400)
               }
               return httpResponse(req, res, 200, 'Domain Metrics Fetch Successful', response.data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
