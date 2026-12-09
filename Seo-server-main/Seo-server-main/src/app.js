import express from 'express'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import path from 'path'
import router from './routes/apiRouter.js'
import serviceRouter from './routes/serviceRouter.js'
import stripeRouter from './routes/paymentRouter.js'
import authRoute from './routes/authRoute.js'
import projectRoute from './routes/projectRouter.js'
import campaignRoute from './routes/campaignRoute.js'
import webhookRoute from './routes/webhookRouter.js'
import couponRoute from './routes/couponAndDiscountRouter.js'
import adminAuthRouter from './routes/admin/authRouter.js'
import adminUserRouter from './routes/admin/userRouter.js'
import adminProjectRouter from './routes/admin/projectRouter.js'
import adminBillingRouter from './routes/admin/billingRouter.js'
import seoReportRoute from './routes/seoReportRoute.js'
import activityRouter from './routes/activityRouter.js'
import googleRoute from './routes/googleRoutes.js'
import projectLogRouter from './routes/projectLogRouter.js'
import globalErrorHandler from './middleware/globalErrorHandler.js'
import responseMessage from './constant/responseMessage.js'
import httpError from './util/httpError.js'
import helmet from 'helmet'
import cors from 'cors'
import config from './config/config.js'
import cookieParser from 'cookie-parser'
import managerProjectRouter from './routes/manager/projectRouter.js'
import raiseRequestRouter from './routes/raiseRequestRouter.js'
import meetingRouter from './routes/meetingRouter.js'
import preConfiguredServiceRouter from './routes/admin/preConfiguredServiceRouter.js'
import userPreConfiguredServiceRouter from './routes/preConfiguredServiceRouter.js'
import adminWeeklyReportRouter from './routes/admin/weeklyReportRouter.js'
import monthlyReportRouter from './routes/monthlyReportRouter.js'
import defaultCategoryRouter from './routes/defaultCategoryRouter.js'
import billingRouter from './routes/billingRouter.js'
import documentRoutes from './routes/documentRouter.js'
import chatRouter from './routes/chatRouter.js'
import sitemapRoutes from './routes/sitemapRouter.js'
import contentSuggestionRoutes from './routes/contentSuggestionRouter.js'
import reminderRouter from './routes/reminderRouter.js'
import startReminderJob from './jobs/reminderJob.js'

const app = express()
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// middleware
app.set('trust proxy', 1)
app.use(
     cors({
          origin: [config.CLIENT_URL, 'http://localhost:5173'],
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
          credentials: true,
          optionsSuccessStatus: 200,
          allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With', 'User-Timezone'],
          exposedHeaders: ['Set-Cookie']
     })
)

app.use(
     helmet({
          crossOriginResourcePolicy: { policy: 'cross-origin' }
     })
)
app.use(cookieParser())

app.use('/api/v1/webhook', express.raw({ type: 'application/json' }), webhookRoute)

app.use(express.json())
app.use(express.static(path.join(__dirname, '../', 'public')))

// routes
app.use('/', router)
app.use('/api/v1', authRoute)
app.use('/api/v1', serviceRouter)
app.use('/api/v1', stripeRouter)
app.use('/api/v1', projectRoute)
app.use('/api/v1', campaignRoute)
app.use('/api/v1', couponRoute)
app.use('/api/v1/admin', adminAuthRouter)
app.use('/api/v1/admin', adminUserRouter)
app.use('/api/v1/admin', adminProjectRouter)
app.use('/api/v1/admin', adminBillingRouter)
app.use('/api/v1', seoReportRoute)
app.use('/api/v1', googleRoute)
app.use('/api/v1', projectLogRouter)
app.use('/api/v1/manager', managerProjectRouter)
app.use('/api/v1', raiseRequestRouter)
app.use('/api/v1', meetingRouter)
app.use('/api/v1', activityRouter)
app.use('/api/v1/admin/pre-configured-services', preConfiguredServiceRouter)
app.use('/api/v1/pre-configured-services', userPreConfiguredServiceRouter)
app.use('/api/v1/admin/weekly-report', adminWeeklyReportRouter)
app.use('/api/v1/admin/reports', monthlyReportRouter)
app.use('/api/v1', defaultCategoryRouter)
app.use('/api/v1/billings', billingRouter)
app.use('/api/v1', documentRoutes)
app.use('/api/v1', chatRouter)
app.use('/api/sitemap', sitemapRoutes)
app.use('/api/content-suggestions', contentSuggestionRoutes)
app.use('/api/v1', reminderRouter)

// 404 Handler
app.use((req, _, next) => {
     try {
          throw new Error(responseMessage.NOT_FOUND('route'))
     } catch (error) {
          httpError(next, error, req, 404)
     }
})

// Global error handler
app.use(globalErrorHandler)
startReminderJob()

export default app
