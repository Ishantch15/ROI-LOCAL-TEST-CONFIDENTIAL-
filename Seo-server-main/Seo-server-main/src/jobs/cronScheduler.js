import cron from 'node-cron'
import { runDailyBillingJob } from './dailyBillingJob.js'

/**
 * Initialize all cron jobs
 * Daily Billing Job runs at 2 AM and includes:
 * 1. Processing overdue subscriptions (marks BANK_TRANSFER subscriptions as PAST_DUE)
 * 2. Activating pending payment methods (switches from BANK_TRANSFER to CARD)
 */
export const initializeCronJobs = () => {
     // Daily billing job - runs at 2 AM
     cron.schedule('0 2 * * *', async () => {
          await runDailyBillingJob()
     })
}
