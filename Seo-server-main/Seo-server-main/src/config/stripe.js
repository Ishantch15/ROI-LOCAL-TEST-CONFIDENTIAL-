import Stripe from 'stripe'
import config from './config.js'

const stripe = new Stripe(config.STRIPE_SECRET_KEY)

export default stripe
