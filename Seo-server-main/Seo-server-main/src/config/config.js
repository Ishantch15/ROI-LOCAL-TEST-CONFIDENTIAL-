import dotenvFlow from 'dotenv-flow'
dotenvFlow.config()

export default {
     ENV: process.env.ENV,
     PORT: process.env.PORT,
     SERVER_URL: process.env.SERVER_URL,
     DATABASE_URL: process.env.DATABASE_URL,
     CLIENT_URL: process.env.CLIENT_URL,
     LOGO_URL: process.env.LOGO_URL,
     LOGO_URL_WITH_WHITE_TEXT: process.env.LOGO_URL_WITH_WHITE_TEXT,

     RATE_LIMIT: {
          DURATION: process.env.RATE_LIMIT_DURATION_IN_SECONDS,
          REQUEST_PER_DURETION: process.env.REQUEST_PER_DURATION
     },

     STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
     STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,

     ACCESS_TOKEN: {
          SECRET: process.env.ACCESS_TOKEN_SECRET,
          EXPIRY: 3600
     },
     REFRESH_TOKEN: {
          SECRET: process.env.REFRESH_TOKEN_SECRET,
          EXPIRY: 3600 * 24 * 30
     },
     INVITATION_TOKEN: {
          SECRET: process.env.INVITATION_TOKEN_SECRET,
          EXPIRY: 24 * 60 * 60 * 1000 // 24 hours
     },
     RESEND_API_KEY: process.env.RESEND_API_KEY,
     RESEND_MAIL_FROM: process.env.RESEND_MAIL_FROM,
     SEO_REVIEW_BASE_URL: process.env.SEO_REVIEW_BASE_URL,
     SEO_REVIEW_API_KEY: process.env.SEO_REVIEW_API_KEY,
     TRIAL_DAYS: process.env.TRIAL_DAYS ? parseInt(process.env.TRIAL_DAYS, 10) : 0,

     // Google Analytics
     GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
     GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
     GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,

     // Updated MONTHLY_REPORTS configuration for batch email sending
     MONTHLY_REPORTS: {
          // Service enablement
          ENABLE_SERVICE: process.env.ENABLE_MONTHLY_REPORTS !== 'false',

          // Batch email configuration (Resend batch API limits)
          MAX_EMAILS_PER_BATCH: parseInt(process.env.MAX_EMAILS_PER_BATCH) || 100, // Resend batch API limit
          MAX_EMAILS_PER_HOUR: parseInt(process.env.MAX_EMAILS_PER_HOUR) || 1000, // Hourly rate limit

          // Processing batch configuration
          BATCH_SIZE: parseInt(process.env.BATCH_SIZE) || 20, // Projects per processing batch (increased for efficiency)
          MAX_CONCURRENT_JOBS: parseInt(process.env.MAX_CONCURRENT_JOBS) || 3, // Parallel processing limit

          // Retry configuration
          MAX_RETRIES: parseInt(process.env.MAX_RETRIES) || 3,
          RETRY_DELAY_MS: parseInt(process.env.RETRY_DELAY_MS) || 30000, // 30 seconds

          // Timing configuration
          DELAY_BETWEEN_BATCHES: parseInt(process.env.DELAY_BETWEEN_BATCHES) || 30000, // 30 seconds (reduced due to batching)

          // Feature toggles
          ENABLE_RETRIES: process.env.ENABLE_RETRIES !== 'false',
          ENABLE_PARALLEL_PROCESSING: process.env.ENABLE_PARALLEL_PROCESSING !== 'false'
     },
     KEYWORD_EVERY_WHERE_API_KEY: process.env.KEYWORD_EVERY_WHERE_API_KEY,
     KEYWORD_EVERY_WHERE_BASE_URL: process.env.KEYWORD_EVERY_WHERE_BASE_URL,
     RAPIDAPI_KEY: process.env.RAPIDAPI_KEY,

     // Twilio WhatsApp
     TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
     TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
     TWILIO_WHATSAPP_NUMBER: process.env.TWILIO_WHATSAPP_NUMBER,
     TWILIO_MESSAGING_SERVICE_SID: process.env.TWILIO_MESSAGING_SERVICE_SID,

     PROJECT_KICKOFF: process.env.PROJECT_KICKOFF,
     MEETING_INVITATION: process.env.MEETING_INVITATION,
     MEETING_RESCHEDULE: process.env.MEETING_RESCHEDULE,
     MEETING_CANCELLED: process.env.MEETING_CANCELLED,
     MEETING_COMPLETED: process.env.MEETING_COMPLETED,
     NEW_RAISE_REQUEST: process.env.NEW_RAISE_REQUEST,
     RAISE_REQUEST_REPLY: process.env.RAISE_REQUEST_REPLY,
     MONTHLY_REPORT: process.env.MONTHLY_REPORT,

     // OneSignal Push Notifications
     ONESIGNAL: {
          APP_ID: process.env.ONESIGNAL_APP_ID,
          REST_API_KEY: process.env.ONESIGNAL_REST_API_KEY,
          ANDROID_ENABLED: process.env.ONESIGNAL_ANDROID_ENABLED !== 'false',
          IOS_ENABLED: process.env.ONESIGNAL_IOS_ENABLED === 'true'
     },

     // PubNub Real-time Chat
     PUBNUB: {
          PUBLISH_KEY: process.env.PUBNUB_PUBLISH_KEY,
          SUBSCRIBE_KEY: process.env.PUBNUB_SUBSCRIBE_KEY,
          SECRET_KEY: process.env.PUBNUB_SECRET_KEY
     }

     // Logtail configuration
     // LOGTAIL_SOURCE_TOKEN: process.env.LOGTAIL_SOURCE_TOKEN,
     // LOGTAIL_INGESTION_HOST: process.env.LOGTAIL_INGESTION_HOST
}
