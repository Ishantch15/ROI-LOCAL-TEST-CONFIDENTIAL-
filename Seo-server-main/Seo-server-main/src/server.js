import config from './config/config.js'
import app from './app.js'
import logger from './util/logger.js'
import databaseService from './services/databaseService.js'
import { initRateLimiter } from './config/rateLimiter.js'
import monthlyReportService from './services/monthlyReportService.js'
import { initializeSubscriptionNotifications } from './services/subscriptionMailServices.js'
import { initializeCronJobs } from './jobs/cronScheduler.js'

const server = app.listen(config.PORT)

;(async () => {
     try {
          // Database connection
          const connection = await databaseService.connect()
          logger.info('DATABASE CONNECTION', {
               meta: {
                    CONNECTION_NAME: connection.name
               }
          })
          // rate limiter
          initRateLimiter(connection)
          logger.info('RATE_LIMITER_INITIATED')

          logger.info('APPLICATION_STARTED', {
               meta: {
                    PORT: config.PORT,
                    SERVER_URL: config.SERVER_URL
               }
          })
          monthlyReportService.initDailyCronJob()
          logger.info('MONTHLY_REPORTS_SERVICE_INITIATED')
          initializeSubscriptionNotifications()
          logger.info('SUBSCRIPTION_MAIL_SERVICE_INITIATED')
          initializeCronJobs()
          logger.info('DAILY_BILLING_CRON_JOB_INITIATED')
     } catch (error) {
          logger.error('APPLICATION_ERROR', { meta: error })
          server.close((err) => {
               logger.error('APPLICATION_ERROR', { meta: err })
          })
          process.exit(1)
     }
})()
