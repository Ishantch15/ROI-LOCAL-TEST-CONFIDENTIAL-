import { RateLimiterMongo } from 'rate-limiter-flexible'
import config from './config.js'

export let rateLimiterMongo = null

const DURATION = config.RATE_LIMIT.DURATION | 60
const POINTS = config.RATE_LIMIT.REQUEST_PER_DURETION | 100
export const initRateLimiter = (mongooseConnection) => {
     rateLimiterMongo = new RateLimiterMongo({
          storeClient: mongooseConnection,
          points: POINTS,
          duration: DURATION
     })
}
