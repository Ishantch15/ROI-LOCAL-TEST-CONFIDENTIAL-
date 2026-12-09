// controllers/monthlyReportController.js
import httpResponse from '../util/httpResponse.js'
import httpError from '../util/httpError.js'
import monthlyReportService from '../services/monthlyReportService.js'
/* eslint-disable no-console */

export default {
     triggerDailyReports: async (req, res, next) => {
          try {
               console.log('📧 Manual trigger of daily report generation...')

               // Run daily report generation
               const result = await monthlyReportService.runDailyReportGeneration()

               httpResponse(req, res, 200, 'Daily report generation completed successfully', {
                    result,
                    triggeredAt: new Date().toISOString(),
                    status: monthlyReportService.getStatus()
               })
          } catch (error) {
               console.error('❌ Error triggering daily reports:', error)
               httpError(next, error, req)
          }
     },
     triggerReportsByDate: async (req, res, next) => {
          try {
               const { date } = req.query

               if (!date) {
                    return httpResponse(req, res, 400, 'Date parameter is required', {
                         error: 'Missing date parameter',
                         example: '/trigger-by-date?date=2025-06-18'
                    })
               }

               if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                    return httpResponse(req, res, 400, 'Invalid date format', {
                         error: 'Date must be in YYYY-MM-DD format',
                         provided: date,
                         example: '2025-06-18'
                    })
               }

               console.log(`📧 Manual trigger of report generation for date: ${date}`)

               const result = await monthlyReportService.runReportGenerationByDate(date)

               const statusCode = result.success ? 200 : 404

               httpResponse(
                    req,
                    res,
                    statusCode,
                    result.success ? `Report generation completed successfully for ${date}` : `No activities found for ${date}`,
                    {
                         result,
                         requestedDate: date,
                         triggeredAt: new Date().toISOString()
                    }
               )
          } catch (error) {
               console.error('❌ Error triggering reports by date:', error)
               httpError(next, error, req)
          }
     }
}
