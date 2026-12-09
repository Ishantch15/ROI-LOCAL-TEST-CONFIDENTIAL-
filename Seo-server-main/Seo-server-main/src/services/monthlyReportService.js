// services/monthlyReportService.js
import { google } from 'googleapis'
import cron from 'node-cron'
import config from '../config/config.js'
import googleOAuthUtils, { RefreshTokenExpiredError } from '../util/googleOAuthUtils.js'
import Project from '../model/projectModel.js'
import { MonthlyActivity } from '../model/activityAndReportModel.js'
import { createMonthlyReportEmail } from '../views/monthly-report-template.js'
import whatsappService from '../services/whatsappService.js'
import quicker from '../util/quicker.js'
import { Resend } from 'resend'
import pushNotificationService from '../services/pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'
/* eslint-disable no-console */

const resend = new Resend(config.RESEND_API_KEY)

class MonthlyReportService {
     constructor() {
          this.isRunning = false

          // Configuration from config file
          this.config = {
               // Rate limiting for email service (batch API has different limits)
               maxEmailsPerBatch: config.MONTHLY_REPORTS?.MAX_EMAILS_PER_BATCH || 100, // Resend batch limit
               maxEmailsPerHour: config.MONTHLY_REPORTS?.MAX_EMAILS_PER_HOUR || 1000,

               // Batch processing
               batchSize: config.MONTHLY_REPORTS?.BATCH_SIZE || 20, // Increased for batch sending
               maxConcurrentJobs: config.MONTHLY_REPORTS?.MAX_CONCURRENT_JOBS || 3,

               // Retry configuration
               maxRetries: config.MONTHLY_REPORTS?.MAX_RETRIES || 3,
               retryDelayMs: config.MONTHLY_REPORTS?.RETRY_DELAY_MS || 30000,

               // Delays
               delayBetweenBatches: config.MONTHLY_REPORTS?.DELAY_BETWEEN_BATCHES || 30000, // Reduced since we're batching

               // Enable/disable features
               enableRetries: config.MONTHLY_REPORTS?.ENABLE_RETRIES !== false,
               enableParallelProcessing: config.MONTHLY_REPORTS?.ENABLE_PARALLEL_PROCESSING !== false
          }

          this.rateLimit = {
               hour: {
                    count: 0,
                    resetTime: Date.now()
               }
          }

          this.metrics = {
               totalProcessed: 0,
               totalSuccessful: 0,
               totalFailed: 0,
               totalRetries: 0,
               lastRunStats: null
          }
     }

     /**
      * Initialize the daily cron job - 12:00 AM UTC
      */
     initDailyCronJob() {
          if (!config.MONTHLY_REPORTS?.ENABLE_SERVICE) {
               console.log('Monthly Report Service is disabled in configuration')
               return
          }

          // Schedule to run daily at 12:00 AM UTC
          cron.schedule(
               '15 0 * * *',
               async () => {
                    console.log('🚀 Starting daily monthly report generation at 12:15 AM UTC...')
                    await this.runDailyReportGeneration()
               },
               {
                    scheduled: true,
                    timezone: 'UTC'
               }
          )

          console.log('✅ Daily monthly report cron job initialized - will run at 12:15 AM UTC daily')
     }

     /**
      * Main daily report generation with scalable processing
      */
     async runDailyReportGeneration() {
          if (this.isRunning) {
               console.log('⚠️ Monthly report generation already running, skipping...')
               return
          }

          const startTime = Date.now()
          this.isRunning = true

          try {
               console.log('🚀 Starting scalable daily report generation...')

               // Find all projects that need reports
               const projectIds = await this.findYesterdayCompletedActivities()

               if (projectIds.length === 0) {
                    console.log('✅ No monthly activities completed yesterday')
                    return { success: true, processed: 0, message: 'No reports to send' }
               }

               console.log(`📊 Found ${projectIds.length} projects requiring monthly reports`)

               // Process projects with scalable batch processing
               const result = await this.processProjectsWithBatchEmail(projectIds)

               // Calculate final metrics
               const processingTime = Date.now() - startTime
               this.metrics.lastRunStats = {
                    ...result,
                    processingTimeMs: processingTime,
                    timestamp: new Date().toISOString()
               }

               console.log('🎉 Daily report generation completed:', result)
               return result
          } catch (error) {
               console.error('❌ Error in daily report generation:', error)
               throw error
          } finally {
               this.isRunning = false
          }
     }
     /**
      * Generate reports for a specific date
      * @param {string} targetDate - The date to generate reports for (YYYY-MM-DD format)
      */
     async runReportGenerationByDate(targetDate) {
          if (this.isRunning) {
               console.log('⚠️ Monthly report generation already running, skipping...')
               return { success: false, message: 'Service is already running' }
          }
          this.isRunning = true

          try {
               // Parse the target date
               const parsedDate = new Date(targetDate + 'T00:00:00.000Z')

               if (isNaN(parsedDate.getTime())) {
                    throw new Error('Invalid date format. Please use YYYY-MM-DD format.')
               }

               console.log(`🚀 Starting monthly report generation for date: ${targetDate}`)

               // Find all projects that need reports for the specified date
               const projectIds = await this.findCompletedActivitiesByDate(parsedDate)

               if (projectIds.length === 0) {
                    console.log(`✅ No monthly activities completed on ${targetDate}`)
                    return {
                         success: true,
                         processed: 0,
                         message: `No reports to send for ${targetDate}`,
                         targetDate: targetDate
                    }
               }

               console.log(`📊 Found ${projectIds.length} projects requiring monthly reports for ${targetDate}`)

               // Process projects with scalable batch processing
               const result = await this.processProjectsWithBatchEmail(projectIds)

               console.log(`🎉 Report generation completed for ${targetDate}:`, result)
               return {
                    ...result,
                    targetDate: targetDate
               }
          } catch (error) {
               console.error(`❌ Error in report generation for date ${targetDate}:`, error)
               throw error
          } finally {
               this.isRunning = false
          }
     }

     /**
      * Find all MonthlyActivity records that ended on a specific date (UTC)
      * @param {Date} targetDate - The target date to search for
      */
     async findCompletedActivitiesByDate(targetDate) {
          // Set to start and end of the target date (UTC)
          const startOfDay = new Date(targetDate)
          startOfDay.setUTCHours(0, 0, 0, 0)

          const endOfDay = new Date(targetDate)
          endOfDay.setUTCHours(23, 59, 59, 999)

          console.log(`🔍 Searching for activities with periodEnd between ${startOfDay.toISOString()} and ${endOfDay.toISOString()} (UTC)`)

          try {
               const completedActivities = await MonthlyActivity.find({
                    periodEnd: {
                         $gte: startOfDay,
                         $lte: endOfDay
                    }
               }).distinct('project')

               console.log(
                    `📋 Found ${completedActivities.length} unique projects with completed monthly activities on ${targetDate.toISOString().split('T')[0]}`
               )
               return completedActivities
          } catch (error) {
               console.error(`❌ Error finding completed activities for date ${targetDate.toISOString().split('T')[0]}:`, error)
               throw error
          }
     }

     /**
      * Process projects with batch email sending
      */
     async processProjectsWithBatchEmail(projectIds) {
          const totalProjects = projectIds.length
          const batches = this.createBatches(projectIds, this.config.batchSize)

          console.log(`📦 Processing ${totalProjects} projects in ${batches.length} batches of ${this.config.batchSize}`)

          let totalSuccessful = 0
          let totalFailed = 0

          for (let i = 0; i < batches.length; i++) {
               const batch = batches[i]
               const batchNumber = i + 1

               console.log(`📤 Processing batch ${batchNumber}/${batches.length} (${batch.length} projects)`)

               try {
                    // Check rate limits before processing
                    await this.checkAndWaitForRateLimit()

                    const batchResult = await this.processBatchWithEmail(batch, batchNumber)

                    totalSuccessful += batchResult.successful
                    totalFailed += batchResult.failed

                    console.log(`✅ Batch ${batchNumber} completed: ${batchResult.successful} success, ${batchResult.failed} failed`)

                    // Update rate limit counter
                    this.updateRateLimitCounters(batchResult.successful)

                    // Delay between batches (except for last batch)
                    if (i < batches.length - 1) {
                         console.log(`⏳ Waiting ${this.config.delayBetweenBatches}ms before next batch...`)
                         await this.delay(this.config.delayBetweenBatches)
                    }
               } catch (error) {
                    console.error(`❌ Error processing batch ${batchNumber}:`, error)
                    totalFailed += batch.length
               }
          }

          // Update global metrics
          this.metrics.totalProcessed += totalProjects
          this.metrics.totalSuccessful += totalSuccessful
          this.metrics.totalFailed += totalFailed

          return {
               success: totalSuccessful > 0,
               totalProjects,
               successful: totalSuccessful,
               failed: totalFailed,
               successRate: ((totalSuccessful / totalProjects) * 100).toFixed(2) + '%'
          }
     }

     /**
      * Process a batch and send emails using batch API
      */
     async processBatchWithEmail(projectIds, batchNumber) {
          console.log(`🔄 Generating report data for batch ${batchNumber}...`)

          // Step 1: Generate all report data for the batch
          const emailData = []
          const failedProjects = []

          for (const projectId of projectIds) {
               try {
                    const reportEmail = await this.generateReportDataForProject(projectId)
                    if (reportEmail) {
                         emailData.push(reportEmail)

                         // Send WhatsApp notification to project owner with real data
                         try {
                              await this.sendWhatsAppReportNotification(projectId, reportEmail.reportData)
                         } catch (whatsappError) {
                              // Silent fail for WhatsApp - don't affect email processing
                              console.log(`📱 WhatsApp notification failed for project ${projectId} (silent): ${whatsappError.message}`)
                         }

                         // Send push notification to project owner
                         // Note: Project owners should have role='user'
                         // Use already available userId from reportEmail.metadata (line 651)
                         try {
                              // Fetch user to check role (minimal query)
                              const projectOwner = await Project.findById(projectId).select('userId').populate('userId', 'role')

                              if (projectOwner && projectOwner.userId && projectOwner.userId.role === 'user') {
                                   await pushNotificationService.sendPushNotification(projectOwner.userId, {
                                        title: '📊 Monthly Report Ready',
                                        message: `Your ${reportEmail.reportData.websiteUrl} monthly report is ready`,
                                        data: {
                                             type: notificationTypes.REPORTS,
                                             entityId: projectId.toString()
                                        }
                                   })
                              }
                         } catch (pushError) {
                              // Silent fail for push notifications
                              console.log(`🔔 Push notification failed for project ${projectId} (silent): ${pushError.message}`)
                         }
                    }
               } catch (error) {
                    console.error(`❌ Error generating report for project ${projectId}:`, error.message)
                    failedProjects.push(projectId)
               }
          }

          if (emailData.length === 0) {
               console.log(`⚠️ No valid email data generated for batch ${batchNumber}`)
               return {
                    batchNumber,
                    successful: 0,
                    failed: projectIds.length,
                    projectIds
               }
          }

          // Step 2: Send emails in batch
          console.log(`📧 Sending ${emailData.length} emails in batch ${batchNumber}...`)

          try {
               const batchResult = await this.sendEmailBatch(emailData)

               console.log(`✅ Batch email sent successfully for batch ${batchNumber}:`, batchResult.data?.length || 0, 'emails')

               return {
                    batchNumber,
                    successful: emailData.length,
                    failed: failedProjects.length,
                    projectIds,
                    batchEmailResult: batchResult
               }
          } catch (error) {
               console.error(`❌ Error sending batch emails for batch ${batchNumber}:`, error.message)

               // If batch sending fails, all emails in this batch are considered failed
               return {
                    batchNumber,
                    successful: 0,
                    failed: projectIds.length,
                    projectIds,
                    error: error.message
               }
          }
     }

     /**
      * Send WhatsApp report notification to project owner
      * Updated to ensure real data is passed
      */
     async sendWhatsAppReportNotification(projectId, reportData) {
          try {
               console.log(`📱 Starting WhatsApp notification for project: ${projectId}`)
               console.log(`📊 Report data keys available: ${Object.keys(reportData)}`)

               // Get project with user data
               const project = await Project.findById(projectId).populate('userId', 'fullName phoneNumber')

               if (!project || !project.userId) {
                    console.log(`⚠️ Project or user not found for project ${projectId}`)
                    return
               }

               const user = project.userId
               const normalizedPhone = quicker.normalizePhoneNumber(user?.phoneNumber?.internationalNumber)

               if (!normalizedPhone) {
                    console.log(`⚠️ No valid phone number for project ${projectId}`)
                    return
               }

               console.log(`📱 Sending WhatsApp to: ${normalizedPhone}`)
               console.log(`👤 User: ${user.fullName}`)
               console.log(`🌐 Website: ${project.websiteUrl}`)

               // Generate WhatsApp summary with real data
               const whatsappSummary = this.generateWhatsAppSummary(reportData, projectId)

               console.log(`📝 WhatsApp summary generated:`, whatsappSummary)

               // Verify that we have real data, not sample data
               if (whatsappSummary.userName === 'User' && whatsappSummary.websiteUrl === 'your website') {
                    console.log(`⚠️ WARNING: Using fallback data for project ${projectId}`)
                    console.log(`📊 Original reportData:`, JSON.stringify(reportData, null, 2))
               }

               // Send WhatsApp message with real data
               await whatsappService.sendMessage(normalizedPhone, 'MONTHLY_REPORT', whatsappSummary)

               console.log(`✅ WhatsApp report notification sent successfully to project owner: ${project.websiteUrl}`)
          } catch (error) {
               // Silent fail - don't throw error to avoid affecting email batch
               console.error(`❌ WhatsApp notification failed for project ${projectId}:`, error.message)
               console.error(`📊 Report data that failed:`, JSON.stringify(reportData, null, 2))
          }
     }

     /**
      * Generate WhatsApp summary from report data
      * Updated to return NUMBERED variables for Twilio compatibility
      */
     generateWhatsAppSummary(reportData, projectId) {
          console.log('🔄 Generating WhatsApp summary with real data for project:', projectId)
          console.log('📊 Report data received:', JSON.stringify(reportData, null, 2))

          const { userName, websiteUrl, analyticsData, consoleData, businessData } = reportData

          // Helper function to calculate percentage change with arrow
          const formatTrend = (current, previous, isPosition = false) => {
               if (!previous || previous === 0) {
                    return current > 0 ? '↗️' : ''
               }

               const change = ((current - previous) / previous) * 100
               const absChange = Math.abs(change).toFixed(0)

               if (change > 0) {
                    return isPosition ? `↘️${absChange}%` : `↗️${absChange}%` // Position improvement means lower number
               } else if (change < 0) {
                    return isPosition ? `↗️${absChange}%` : `↘️${absChange}%`
               } else {
                    return '→'
               }
          }

          // Helper function to format numbers
          const formatNumber = (num) => {
               if (num === null || num === undefined) return '0'
               if (num >= 1000) {
                    return (num / 1000).toFixed(1) + 'K'
               }
               return new Intl.NumberFormat().format(Math.round(num))
          }

          // Build numbered variables for Twilio WhatsApp (must be numbered, not named)
          const variables = {}

          // {{1}} = websiteUrl - Use actual website URL
          variables['1'] = websiteUrl || 'your website'

          // {{2}} = userName - Use actual user name
          variables['2'] = userName || 'User'

          // {{3}} = analyticsData - Analytics section with real data
          if (analyticsData && analyticsData.current) {
               console.log('📈 Processing analytics data:', analyticsData.current)

               const sessions = formatNumber(analyticsData.current.sessions || 0)
               const sessionsTrend = formatTrend(analyticsData.current.sessions || 0, analyticsData.previous?.sessions || 0)
               const newUsers = formatNumber(analyticsData.current.newUsers || 0)
               const engagementRate = `${((analyticsData.current.engagementRate || 0) * 100).toFixed(1)}%`
               const conversions = formatNumber(analyticsData.current.conversions || 0)

               variables['3'] =
                    `${sessions} sessions ${sessionsTrend} | ${newUsers} new users | ${engagementRate} engagement | ${conversions} conversions`
          } else {
               console.log('⚠️ No analytics data available')
               variables['3'] = 'No analytics data available'
          }

          // {{4}} = consoleData - Search Console section with real data
          if (consoleData && consoleData.current) {
               console.log('🔍 Processing console data:', consoleData.current)

               const clicks = formatNumber(consoleData.current.clicks || 0)
               const clicksTrend = formatTrend(consoleData.current.clicks || 0, consoleData.previous?.clicks || 0)
               const impressions = formatNumber(consoleData.current.impressions || 0)
               const avgPosition = (consoleData.current.position || 0).toFixed(1)
               const avgPositionTrend = formatTrend(consoleData.current.position || 0, consoleData.previous?.position || 0, true)

               variables['4'] = `${clicks} clicks ${clicksTrend} | ${impressions} impressions | Pos: ${avgPosition} ${avgPositionTrend}`
          } else {
               console.log('⚠️ No search console data available')
               variables['4'] = 'No search console data available'
          }

          // {{5}} = businessData - Business Profile section with real data
          if (businessData && businessData.visibility) {
               console.log('🏪 Processing business data:', businessData)

               const businessImpressions = formatNumber(businessData.visibility.totalImpressions || 0)

               // Calculate total customer actions from real data
               const websiteClicks = businessData.engagement?.websiteClicks || 0
               const callClicks = businessData.engagement?.callClicks || 0
               const directionRequests = businessData.engagement?.directionRequests || 0
               const messages = businessData.engagement?.messages || 0
               const totalActions = websiteClicks + callClicks + directionRequests + messages

               variables['5'] =
                    `${businessImpressions} impressions | ${formatNumber(totalActions)} actions (${formatNumber(websiteClicks)} clicks, ${formatNumber(callClicks)} calls, ${formatNumber(directionRequests)} directions)`
          } else {
               console.log('⚠️ No business profile data available')
               variables['5'] = 'No business profile data available'
          }

          // {{6}} = customerReviews - Rating info with real data
          if (businessData && businessData.reviews && businessData.reviews.averageRating) {
               console.log('⭐ Processing review data:', businessData.reviews)

               variables['6'] =
                    `⭐ ${businessData.reviews.averageRating.toFixed(1)} stars (${formatNumber(businessData.reviews.totalReviews || 0)} reviews)`
          } else {
               console.log('⚠️ No review data available')
               variables['6'] = 'No review data available'
          }

          // {{7}} = overallPerformance - Generate trend message with real data
          variables['7'] = this.generateOverallTrendMessage(analyticsData, consoleData, businessData)

          // {{8}} = projectId - Use actual project ID
          variables['8'] = projectId.toString()

          console.log('✅ WhatsApp NUMBERED variables generated:', variables)
          return variables
     }

     /**
      * Generate overall trend message for WhatsApp
      */
     generateOverallTrendMessage(analyticsData, consoleData, businessData) {
          const trends = []

          if (analyticsData && analyticsData.current && analyticsData.previous && analyticsData.current.sessions > analyticsData.previous.sessions) {
               trends.push('website traffic growing')
          }

          if (consoleData && consoleData.current && consoleData.previous && consoleData.current.clicks > consoleData.previous.clicks) {
               trends.push('search performance improving')
          }

          if (businessData && businessData.visibility && businessData.visibility.totalImpressions > 0) {
               trends.push('strong local presence')
          }

          if (trends.length === 0) {
               return 'Focus on optimization for better results! 💪'
          } else if (trends.length === 1) {
               return `Great job - ${trends[0]}! 🚀`
          } else {
               return `Excellent progress - ${trends.join(' & ')}! 🎉`
          }
     }

     /**
      * Generate report data for a project (without sending email)
      */
     async generateReportDataForProject(projectId, retryCount = 0) {
          try {
               // Calculate date ranges - last 30 days vs previous 30 days
               const today = new Date()
               const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
               const sixtyDaysAgo = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)

               const currentStartDate = thirtyDaysAgo.toISOString().split('T')[0]
               const currentEndDate = today.toISOString().split('T')[0]
               const compareStartDate = sixtyDaysAgo.toISOString().split('T')[0]
               const compareEndDate = thirtyDaysAgo.toISOString().split('T')[0]

               // Get project with user data
               const project = await Project.findById(projectId)
                    .select(
                         '+googleConsoleAuth.accessToken +googleConsoleAuth.refreshToken +googleConsoleAuth.expiryDate +googleAnalyticsAuth.accessToken +googleAnalyticsAuth.refreshToken +googleAnalyticsAuth.expiryDate +googleBusinessAuth.accessToken +googleBusinessAuth.refreshToken +googleBusinessAuth.expiryDate'
                    )
                    .populate('userId', 'fullName email role')

               if (!project) {
                    throw new Error(`Project not found: ${projectId}`)
               }

               if (!project.userId) {
                    throw new Error(`Project user not found for project: ${projectId}`)
               }

               console.log(`📊 Generating report data for project: ${project.websiteUrl}`)

               // Fetch Analytics data
               let analyticsData = null
               if (project.googleAnalyticsProperty && project.googleAnalyticsAuth) {
                    try {
                         analyticsData = await this.fetchAnalyticsReportData(
                              project,
                              currentStartDate,
                              currentEndDate,
                              compareStartDate,
                              compareEndDate
                         )
                         console.log('📊 Analytics data fetched successfully')
                    } catch (error) {
                         console.error('⚠️ Error fetching Analytics data:', error.message)
                    }
               }

               // Fetch Search Console data
               let consoleData = null
               if (project.googleSearchConsoleProperty && project.googleConsoleAuth) {
                    try {
                         consoleData = await this.fetchConsoleReportData(project, currentStartDate, currentEndDate, compareStartDate, compareEndDate)
                         console.log('🔍 Search Console data fetched successfully')
                    } catch (error) {
                         console.error('⚠️ Error fetching Search Console data:', error.message)
                    }
               }

               // Fetch Google Business data
               let businessData = null
               if (project.googleBusinessProperty && project.googleBusinessAuth) {
                    try {
                         businessData = await this.fetchBusinessReportData(project)
                         console.log('🏪 Google Business data fetched successfully')
                    } catch (error) {
                         console.error('⚠️ Error fetching Google Business data:', error.message)
                    }
               }

               // Prepare report data
               const reportData = {
                    userName: project.userId.fullName,
                    websiteUrl: project.websiteUrl,
                    reportPeriod: {
                         start: currentStartDate,
                         end: currentEndDate
                    },
                    comparePeriod: {
                         start: compareStartDate,
                         end: compareEndDate
                    },
                    analyticsData,
                    consoleData,
                    businessData
               }

               // Create email object for batch sending
               const emailObject = createMonthlyReportEmail(project.userId.email, `📊 Monthly Website Report - ${project.websiteUrl}`, reportData)

               // Add metadata for tracking
               emailObject.metadata = {
                    projectId: projectId.toString(),
                    websiteUrl: project.websiteUrl,
                    userId: project.userId._id.toString()
               }

               // Add report data for WhatsApp processing
               emailObject.reportData = reportData

               return emailObject
          } catch (error) {
               console.error(`❌ Error generating report data for project ${projectId} (attempt ${retryCount + 1}):`, error.message)

               // Retry logic
               if (this.config.enableRetries && retryCount < this.config.maxRetries) {
                    console.log(`🔄 Retrying project ${projectId} in ${this.config.retryDelayMs}ms... (${retryCount + 1}/${this.config.maxRetries})`)
                    await this.delay(this.config.retryDelayMs)
                    this.metrics.totalRetries++
                    return this.generateReportDataForProject(projectId, retryCount + 1)
               }

               if (error instanceof RefreshTokenExpiredError) {
                    console.error(`🔑 Google connection expired for project ${projectId}. Please reconnect accounts.`)
               }

               throw error
          }
     }

     /**
      * Send emails using Resend batch API
      */
     async sendEmailBatch(emailData) {
          try {
               console.log(`📧 Sending batch of ${emailData.length} emails...`)

               // Resend batch API has a limit, so we might need to split large batches
               const maxBatchSize = this.config.maxEmailsPerBatch
               const batches = this.createBatches(emailData, maxBatchSize)

               const allResults = []

               for (let i = 0; i < batches.length; i++) {
                    const batch = batches[i]
                    console.log(`📧 Sending sub-batch ${i + 1}/${batches.length} (${batch.length} emails)...`)

                    const result = await resend.batch.send(batch)
                    allResults.push(result)

                    // Small delay between sub-batches if needed
                    if (i < batches.length - 1) {
                         await this.delay(1000) // 1 second delay
                    }
               }

               // Combine all results
               const combinedResult = {
                    data: allResults.flatMap((result) => result.data || []),
                    totalBatches: batches.length,
                    totalEmails: emailData.length
               }

               console.log(`✅ All email batches sent successfully. Total emails: ${combinedResult.totalEmails}`)
               return combinedResult
          } catch (error) {
               console.error('❌ Error sending email batch:', error)
               throw error
          }
     }

     /**
      * Enhanced rate limiting for batch sending
      */
     async checkAndWaitForRateLimit() {
          const now = Date.now()

          // Reset hour counter
          if (now - this.rateLimit.hour.resetTime >= 3600000) {
               this.rateLimit.hour.count = 0
               this.rateLimit.hour.resetTime = now
          }

          // Check hour limit
          if (this.rateLimit.hour.count >= this.config.maxEmailsPerHour) {
               const waitTime = 3600000 - (now - this.rateLimit.hour.resetTime)
               console.log(`⏱️ Hourly rate limit reached, waiting ${waitTime}ms...`)
               await this.delay(waitTime)
               this.rateLimit.hour.count = 0
               this.rateLimit.hour.resetTime = Date.now()
          }
     }

     /**
      * Update rate limit counters for batch sending
      */
     updateRateLimitCounters(emailCount) {
          this.rateLimit.hour.count += emailCount
     }

     /**
      * Find all MonthlyActivity records that ended yesterday (UTC)
      */
     async findYesterdayCompletedActivities() {
          // Calculate yesterday's date in UTC
          const today = new Date()
          const yesterday = new Date(today)
          yesterday.setUTCDate(today.getUTCDate() - 1)

          // Set to start and end of yesterday (UTC)
          const startOfYesterday = new Date(yesterday)
          startOfYesterday.setUTCHours(0, 0, 0, 0)

          const endOfYesterday = new Date(yesterday)
          endOfYesterday.setUTCHours(23, 59, 59, 999)

          console.log(
               `🔍 Searching for activities with periodEnd between ${startOfYesterday.toISOString()} and ${endOfYesterday.toISOString()} (UTC)`
          )

          try {
               const completedActivities = await MonthlyActivity.find({
                    periodEnd: {
                         $gte: startOfYesterday,
                         $lte: endOfYesterday
                    }
               }).distinct('project')

               console.log(`📋 Found ${completedActivities.length} unique projects with completed monthly activities yesterday`)
               return completedActivities
          } catch (error) {
               console.error('❌ Error finding yesterday completed activities:', error)
               throw error
          }
     }

     /**
      * Create batches from array
      */
     createBatches(array, batchSize) {
          const batches = []
          for (let i = 0; i < array.length; i += batchSize) {
               batches.push(array.slice(i, i + batchSize))
          }
          return batches
     }

     /**
      * Get service status
      */
     getStatus() {
          return {
               isRunning: this.isRunning,
               config: this.config,
               metrics: this.metrics,
               lastRun: this.metrics.lastRunStats
          }
     }

     /**
      * Helper function to fetch Analytics data for report
      */
     async fetchAnalyticsReportData(project, currentStart, currentEnd, compareStart, compareEnd) {
          const accessToken = await googleOAuthUtils.ensureValidToken(project, 'analytics')

          googleOAuthUtils.setCredentials({
               access_token: accessToken,
               refresh_token: project.googleAnalyticsAuth.refreshToken
          })

          const oauth2Client = googleOAuthUtils.getOAuth2Client()
          const analyticsData = google.analyticsdata({
               version: 'v1beta',
               auth: oauth2Client
          })

          const propertyPath = `properties/${project.googleAnalyticsProperty.propertyId}`

          const metrics = [
               { name: 'sessions' },
               { name: 'engagedSessions' },
               { name: 'newUsers' },
               { name: 'totalUsers' },
               { name: 'screenPageViews' },
               { name: 'averageSessionDuration' },
               { name: 'engagementRate' },
               { name: 'conversions' }
          ]

          const [
               currentMetrics,
               compareMetrics,
               organicTraffic,
               paidTraffic,
               referralTraffic,
               socialTraffic,
               searchEngines,
               topPages,
               countryData,
               deviceData,
               conversionData
          ] = await Promise.all([
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         metrics
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: compareStart, endDate: compareEnd }],
                         metrics
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'sessionDefaultChannelGroup' }],
                         metrics,
                         dimensionFilter: {
                              filter: {
                                   fieldName: 'sessionDefaultChannelGroup',
                                   stringFilter: { matchType: 'EXACT', value: 'Organic Search' }
                              }
                         }
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'sessionDefaultChannelGroup' }],
                         metrics,
                         dimensionFilter: {
                              filter: {
                                   fieldName: 'sessionDefaultChannelGroup',
                                   stringFilter: { matchType: 'EXACT', value: 'Paid Search' }
                              }
                         }
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'sessionDefaultChannelGroup' }],
                         metrics,
                         dimensionFilter: {
                              filter: {
                                   fieldName: 'sessionDefaultChannelGroup',
                                   stringFilter: { matchType: 'EXACT', value: 'Referral' }
                              }
                         }
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'sessionDefaultChannelGroup' }],
                         metrics,
                         dimensionFilter: {
                              filter: {
                                   fieldName: 'sessionDefaultChannelGroup',
                                   stringFilter: { matchType: 'EXACT', value: 'Organic Social' }
                              }
                         }
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'firstUserSource' }],
                         metrics: [{ name: 'sessions' }],
                         dimensionFilter: {
                              filter: {
                                   fieldName: 'sessionDefaultChannelGroup',
                                   stringFilter: { matchType: 'EXACT', value: 'Organic Search' }
                              }
                         },
                         orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
                         limit: 5
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'pagePath' }],
                         metrics: [{ name: 'screenPageViews' }, { name: 'sessions' }],
                         orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
                         limit: 10
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'country' }],
                         metrics: [{ name: 'sessions' }, { name: 'totalUsers' }],
                         orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
                         limit: 5
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         dimensions: [{ name: 'deviceCategory' }],
                         metrics: [{ name: 'sessions' }, { name: 'totalUsers' }],
                         orderBys: [{ metric: { metricName: 'sessions' }, desc: true }]
                    }
               }),
               analyticsData.properties.runReport({
                    property: propertyPath,
                    requestBody: {
                         dateRanges: [{ startDate: currentStart, endDate: currentEnd }],
                         metrics: [{ name: 'conversions' }, { name: 'totalRevenue' }]
                    }
               })
          ])

          return {
               current: this.processAnalyticsMetrics(currentMetrics.data),
               previous: this.processAnalyticsMetrics(compareMetrics.data),
               trafficSources: {
                    organic: this.processTrafficSourceMetrics(organicTraffic.data),
                    paid: this.processTrafficSourceMetrics(paidTraffic.data),
                    referral: this.processTrafficSourceMetrics(referralTraffic.data),
                    social: this.processTrafficSourceMetrics(socialTraffic.data),
                    searchEngines: searchEngines.data.rows || []
               },
               topPages: topPages.data.rows || [],
               audience: {
                    countries: countryData.data.rows || [],
                    devices: deviceData.data.rows || []
               },
               conversions: this.processConversionMetrics(conversionData.data)
          }
     }

     async fetchConsoleReportData(project, currentStart, currentEnd, compareStart, compareEnd) {
          const accessToken = await googleOAuthUtils.ensureValidToken(project, 'console')

          googleOAuthUtils.setCredentials({
               access_token: accessToken,
               refresh_token: project.googleConsoleAuth.refreshToken
          })

          const oauth2Client = googleOAuthUtils.getOAuth2Client()
          const searchConsole = google.searchconsole({
               version: 'v1',
               auth: oauth2Client
          })

          const siteUrl = project.googleSearchConsoleProperty.siteUrl

          const convertDateString = (dateString) => {
               if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
                    return dateString
               }
               return new Date(dateString).toISOString().split('T')[0]
          }

          const [currentMetrics, compareMetrics, topQueries, topPages] = await Promise.all([
               searchConsole.searchanalytics.query({
                    siteUrl,
                    requestBody: {
                         startDate: convertDateString(currentStart),
                         endDate: convertDateString(currentEnd),
                         dataState: 'final'
                    }
               }),
               searchConsole.searchanalytics.query({
                    siteUrl,
                    requestBody: {
                         startDate: convertDateString(compareStart),
                         endDate: convertDateString(compareEnd),
                         dataState: 'final'
                    }
               }),
               searchConsole.searchanalytics.query({
                    siteUrl,
                    requestBody: {
                         startDate: convertDateString(currentStart),
                         endDate: convertDateString(currentEnd),
                         dimensions: ['query'],
                         rowLimit: 10,
                         dataState: 'final'
                    }
               }),
               searchConsole.searchanalytics.query({
                    siteUrl,
                    requestBody: {
                         startDate: convertDateString(currentStart),
                         endDate: convertDateString(currentEnd),
                         dimensions: ['page'],
                         rowLimit: 10,
                         dataState: 'final'
                    }
               })
          ])

          return {
               current: this.processConsoleMetrics(currentMetrics.data),
               previous: this.processConsoleMetrics(compareMetrics.data),
               topQueries: topQueries.data.rows || [],
               topPages: topPages.data.rows || []
          }
     }

     /**
      * Helper function to fetch Google Business data for report
      */
     async fetchBusinessReportData(project) {
          const accessToken = await googleOAuthUtils.ensureValidToken(project, 'business')

          googleOAuthUtils.setCredentials({
               access_token: accessToken,
               refresh_token: project.googleBusinessAuth.refreshToken
          })

          const oauth2Client = googleOAuthUtils.getOAuth2Client()

          // Helper function to make Business Profile Performance API requests
          const makePerformanceApiRequest = async (endpoint, method = 'GET') => {
               const baseUrl = 'https://businessprofileperformance.googleapis.com/v1'
               const url = `${baseUrl}/${endpoint}`

               const headers = {
                    Authorization: `Bearer ${oauth2Client.credentials.access_token}`,
                    'Content-Type': 'application/json'
               }

               const config = {
                    method,
                    headers
               }

               const response = await fetch(url, config)

               if (!response.ok) {
                    const errorText = await response.text()
                    throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorText}`)
               }

               const result = await response.json()
               return result
          }

          // Helper function to get date range (last 30 days)
          const getDateRange = () => {
               const endDate = new Date()
               const startDate = new Date()
               startDate.setDate(endDate.getDate() - 30)
               return { startDate, endDate }
          }

          // Helper function to format date for API
          const formatDateForAPI = (date) => {
               return {
                    year: date.getFullYear(),
                    month: date.getMonth() + 1,
                    day: date.getDate()
               }
          }

          // Helper function to build query parameters
          const buildDailyMetricsQueryParams = (startDate, endDate, metrics) => {
               const params = new URLSearchParams()

               // Add date range
               params.append('dailyRange.startDate.year', startDate.year.toString())
               params.append('dailyRange.startDate.month', startDate.month.toString())
               params.append('dailyRange.startDate.day', startDate.day.toString())
               params.append('dailyRange.endDate.year', endDate.year.toString())
               params.append('dailyRange.endDate.month', endDate.month.toString())
               params.append('dailyRange.endDate.day', endDate.day.toString())

               // Add metrics
               metrics.forEach((metric) => {
                    params.append('dailyMetrics', metric)
               })

               return params.toString()
          }

          const locationName = `locations/${project.googleBusinessProperty.locationId}`
          const { startDate, endDate } = getDateRange()
          const startDateFormatted = formatDateForAPI(startDate)
          const endDateFormatted = formatDateForAPI(endDate)

          try {
               // Fetch visibility data
               const visibilityMetrics = [
                    'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH',
                    'BUSINESS_IMPRESSIONS_MOBILE_SEARCH',
                    'BUSINESS_IMPRESSIONS_DESKTOP_MAPS',
                    'BUSINESS_IMPRESSIONS_MOBILE_MAPS'
               ]
               const visibilityQueryParams = buildDailyMetricsQueryParams(startDateFormatted, endDateFormatted, visibilityMetrics)
               const visibilityEndpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${visibilityQueryParams}`
               const visibilityResponse = await makePerformanceApiRequest(visibilityEndpoint)

               // Fetch engagement data (current period only, no previous data)
               const engagementMetrics = ['WEBSITE_CLICKS', 'CALL_CLICKS', 'BUSINESS_DIRECTION_REQUESTS', 'BUSINESS_CONVERSATIONS']
               const engagementQueryParams = buildDailyMetricsQueryParams(startDateFormatted, endDateFormatted, engagementMetrics)
               const engagementEndpoint = `${locationName}:fetchMultiDailyMetricsTimeSeries?${engagementQueryParams}`
               const engagementResponse = await makePerformanceApiRequest(engagementEndpoint)

               // Fetch keyword data (last 3 months)
               const keywordEndDate = new Date()
               const keywordStartDate = new Date()
               keywordStartDate.setMonth(keywordEndDate.getMonth() - 3)

               const keywordParams = new URLSearchParams({
                    'monthlyRange.startMonth.year': keywordStartDate.getFullYear().toString(),
                    'monthlyRange.startMonth.month': (keywordStartDate.getMonth() + 1).toString(),
                    'monthlyRange.endMonth.year': keywordEndDate.getFullYear().toString(),
                    'monthlyRange.endMonth.month': (keywordEndDate.getMonth() + 1).toString()
               })

               const keywordEndpoint = `${locationName}/searchkeywords/impressions/monthly?${keywordParams}`
               const keywordResponse = await makePerformanceApiRequest(keywordEndpoint)

               // Fetch review data using place_id
               let reviewData = null
               if (project.googleBusinessProperty.place_id && config.RAPIDAPI_KEY) {
                    try {
                         const reviewResponse = await fetch(
                              'https://local-business-search.p.rapidapi.com/business-details?' +
                                   new URLSearchParams({
                                        business_id: project.googleBusinessProperty.place_id,
                                        language: 'en',
                                        region: 'us',
                                        extract_emails_and_contacts: false,
                                        extract_share_link: false
                                   }),
                              {
                                   method: 'GET',
                                   headers: {
                                        'x-rapidapi-key': config.RAPIDAPI_KEY,
                                        'x-rapidapi-host': 'local-business-search.p.rapidapi.com'
                                   }
                              }
                         )

                         if (reviewResponse.ok) {
                              const reviewApiData = await reviewResponse.json()
                              const businessData = reviewApiData.data && reviewApiData.data.length > 0 ? reviewApiData.data[0] : null
                              if (businessData) {
                                   reviewData = {
                                        totalReviews: businessData.review_count || 0,
                                        averageRating: businessData.rating || 0,
                                        reviewsPerRating: businessData.reviews_per_rating || {},
                                        recentReviews: (businessData.reviews_sample || []).slice(0, 5)
                                   }
                              }
                         }
                    } catch (reviewError) {
                         console.error('Error fetching review data:', reviewError.message)
                    }
               }

               // Process the data for the report
               return {
                    visibility: this.processVisibilityData(visibilityResponse),
                    engagement: this.processEngagementData(engagementResponse),
                    keywords: this.processKeywordData(keywordResponse),
                    reviews: reviewData
               }
          } catch (error) {
               console.error('Error fetching Google Business data:', error.message)
               throw error
          }
     }

     /**
      * Process visibility data for report
      */
     processVisibilityData(response) {
          const platformBreakdown = [
               { platform: 'Google Search', impressions: 0, percentage: 0 },
               { platform: 'Google Maps', impressions: 0, percentage: 0 }
          ]
          const deviceBreakdown = [
               { device: 'Mobile', impressions: 0, percentage: 0 },
               { device: 'Desktop', impressions: 0, percentage: 0 }
          ]

          let totalImpressions = 0

          if (response?.multiDailyMetricTimeSeries?.length > 0) {
               const dailyMetricTimeSeries = response.multiDailyMetricTimeSeries[0]?.dailyMetricTimeSeries

               if (dailyMetricTimeSeries) {
                    let searchImpressions = 0
                    let mapsImpressions = 0
                    let mobileImpressions = 0
                    let desktopImpressions = 0

                    dailyMetricTimeSeries.forEach((metricSeries) => {
                         const metricType = metricSeries.dailyMetric
                         let metricTotal = 0

                         if (metricSeries.timeSeries?.datedValues) {
                              metricSeries.timeSeries.datedValues.forEach((dataPoint) => {
                                   const value = dataPoint.value ? parseInt(dataPoint.value) : 0
                                   metricTotal += value
                              })
                         }

                         switch (metricType) {
                              case 'BUSINESS_IMPRESSIONS_DESKTOP_SEARCH':
                                   searchImpressions += metricTotal
                                   desktopImpressions += metricTotal
                                   break
                              case 'BUSINESS_IMPRESSIONS_MOBILE_SEARCH':
                                   searchImpressions += metricTotal
                                   mobileImpressions += metricTotal
                                   break
                              case 'BUSINESS_IMPRESSIONS_DESKTOP_MAPS':
                                   mapsImpressions += metricTotal
                                   desktopImpressions += metricTotal
                                   break
                              case 'BUSINESS_IMPRESSIONS_MOBILE_MAPS':
                                   mapsImpressions += metricTotal
                                   mobileImpressions += metricTotal
                                   break
                         }
                    })

                    totalImpressions = searchImpressions + mapsImpressions

                    if (totalImpressions > 0) {
                         platformBreakdown[0].impressions = searchImpressions
                         platformBreakdown[0].percentage = Math.round((searchImpressions / totalImpressions) * 100)
                         platformBreakdown[1].impressions = mapsImpressions
                         platformBreakdown[1].percentage = Math.round((mapsImpressions / totalImpressions) * 100)

                         deviceBreakdown[0].impressions = mobileImpressions
                         deviceBreakdown[0].percentage = Math.round((mobileImpressions / totalImpressions) * 100)
                         deviceBreakdown[1].impressions = desktopImpressions
                         deviceBreakdown[1].percentage = Math.round((desktopImpressions / totalImpressions) * 100)
                    }
               }
          }

          return {
               totalImpressions,
               platformBreakdown,
               deviceBreakdown
          }
     }

     /**
      * Process engagement data for report (current period only)
      */
     processEngagementData(response) {
          const engagementData = {
               websiteClicks: 0,
               callClicks: 0,
               directionRequests: 0,
               messages: 0
          }

          if (response?.multiDailyMetricTimeSeries?.length > 0) {
               const firstElement = response.multiDailyMetricTimeSeries[0]

               if (firstElement?.dailyMetricTimeSeries?.length > 0) {
                    firstElement.dailyMetricTimeSeries.forEach((series) => {
                         const metricType = series.dailyMetric
                         let currentTotal = 0

                         if (series.timeSeries?.datedValues) {
                              series.timeSeries.datedValues.forEach((point) => {
                                   const value = point.value ? parseInt(point.value) : 0
                                   currentTotal += value
                              })
                         }

                         switch (metricType) {
                              case 'WEBSITE_CLICKS':
                                   engagementData.websiteClicks = currentTotal
                                   break
                              case 'CALL_CLICKS':
                                   engagementData.callClicks = currentTotal
                                   break
                              case 'BUSINESS_DIRECTION_REQUESTS':
                                   engagementData.directionRequests = currentTotal
                                   break
                              case 'BUSINESS_CONVERSATIONS':
                                   engagementData.messages = currentTotal
                                   break
                         }
                    })
               }
          }

          return engagementData
     }

     /**
      * Process keyword data for report
      */
     processKeywordData(response) {
          const keywords = []

          if (response?.searchKeywordsCounts?.length > 0) {
               response.searchKeywordsCounts.forEach((item) => {
                    const query = item.searchKeyword || 'Unknown'
                    let impressions = 0
                    let isThreshold = false

                    if (item.insightsValue) {
                         if (item.insightsValue.value) {
                              impressions = parseInt(item.insightsValue.value)
                              isThreshold = false
                         } else if (item.insightsValue.threshold) {
                              impressions = parseInt(item.insightsValue.threshold)
                              isThreshold = true
                         }
                    }

                    keywords.push({
                         query,
                         impressions,
                         isThreshold
                    })
               })

               keywords.sort((a, b) => b.impressions - a.impressions)
          }

          return keywords.slice(0, 10) // Top 10 keywords
     }

     processAnalyticsMetrics(data) {
          if (!data.rows || data.rows.length === 0) {
               return {
                    sessions: 0,
                    engagedSessions: 0,
                    newUsers: 0,
                    users: 0,
                    pageViews: 0,
                    avgSessionDuration: 0,
                    engagementRate: 0,
                    conversions: 0
               }
          }

          const row = data.rows[0]
          return {
               sessions: parseInt(row.metricValues[0]?.value || 0),
               engagedSessions: parseInt(row.metricValues[1]?.value || 0),
               newUsers: parseInt(row.metricValues[2]?.value || 0),
               users: parseInt(row.metricValues[3]?.value || 0),
               pageViews: parseInt(row.metricValues[4]?.value || 0),
               avgSessionDuration: parseFloat(row.metricValues[5]?.value || 0),
               engagementRate: parseFloat(row.metricValues[6]?.value || 0),
               conversions: parseInt(row.metricValues[7]?.value || 0)
          }
     }

     processTrafficSourceMetrics(data) {
          if (!data.rows || data.rows.length === 0) {
               return {
                    sessions: 0,
                    engagedSessions: 0,
                    newUsers: 0,
                    users: 0,
                    pageViews: 0,
                    avgSessionDuration: 0,
                    engagementRate: 0,
                    conversions: 0
               }
          }

          const row = data.rows[0]
          return {
               sessions: parseInt(row.metricValues[0]?.value || 0),
               engagedSessions: parseInt(row.metricValues[1]?.value || 0),
               newUsers: parseInt(row.metricValues[2]?.value || 0),
               users: parseInt(row.metricValues[3]?.value || 0),
               pageViews: parseInt(row.metricValues[4]?.value || 0),
               avgSessionDuration: parseFloat(row.metricValues[5]?.value || 0),
               engagementRate: parseFloat(row.metricValues[6]?.value || 0),
               conversions: parseInt(row.metricValues[7]?.value || 0)
          }
     }

     processConversionMetrics(data) {
          if (!data.rows || data.rows.length === 0) {
               return {
                    conversions: 0,
                    goalValue: 0
               }
          }

          const row = data.rows[0]
          return {
               conversions: parseInt(row.metricValues[0]?.value || 0),
               goalValue: parseFloat(row.metricValues[1]?.value || 0)
          }
     }

     processConsoleMetrics(data) {
          if (!data.rows || data.rows.length === 0) {
               return {
                    clicks: 0,
                    impressions: 0,
                    ctr: 0,
                    position: 0
               }
          }

          const totals = data.rows.reduce(
               (acc, row) => ({
                    clicks: acc.clicks + (row.clicks || 0),
                    impressions: acc.impressions + (row.impressions || 0),
                    ctr: acc.ctr + (row.ctr || 0),
                    position: acc.position + (row.position || 0)
               }),
               { clicks: 0, impressions: 0, ctr: 0, position: 0 }
          )

          return {
               clicks: totals.clicks,
               impressions: totals.impressions,
               ctr: data.rows.length > 0 ? totals.ctr / data.rows.length : 0,
               position: data.rows.length > 0 ? totals.position / data.rows.length : 0
          }
     }

     delay(ms) {
          return new Promise((resolve) => setTimeout(resolve, ms))
     }
}

// Export singleton instance
const monthlyReportService = new MonthlyReportService()
export default monthlyReportService
