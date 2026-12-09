import os from 'os'
import config from '../config/config.js'
import jwt from 'jsonwebtoken'
import stripe from '../config/stripe.js'
import { getTimezonesForCountry } from 'countries-and-timezones'
import { parsePhoneNumber } from 'libphonenumber-js/min'
import PreConfiguredService from '../model/preConfiguredServiceModel.js'

export default {
     getSystemHealth: () => {
          return {
               cpuUsage: os.loadavg(),
               totalmemory: `${(os.totalmem() / 1024 / 1024).toFixed(2)} MB`,
               freeMemory: `${(os.freemem() / 1024 / 1024).toFixed(2)} MB`
          }
     },
     getApplictionHealth: () => {
          return {
               environment: config.ENV,
               upTime: `${process.uptime().toFixed(2)} Seconds`,
               memoryusage: {
                    heapTotal: `${(process.memoryUsage().heapTotal / 1024 / 1024).toFixed(2)} MB`,
                    heapUsed: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`
               }
          }
     },
     generateToken: (payload, secret, expiry) => {
          return jwt.sign(payload, secret, {
               expiresIn: expiry
          })
     },
     verifyToken: (token, secret) => {
          return jwt.verify(token, secret, function (err, decoded) {
               if (err) {
                    return {
                         error: err,
                         name: err.name,
                         message: err.message
                    }
               }
               return decoded
          })
     },
     getDomainFromUrl: (url) => {
          try {
               const parsedUrl = new URL(url)
               return parsedUrl.hostname
          } catch (err) {
               throw err
          }
     },

     parsePhoneNumbers: (phoneNumber) => {
          try {
               const parsedContactNumber = parsePhoneNumber(phoneNumber)
               if (parsedContactNumber) {
                    return {
                         countryCode: parsedContactNumber.countryCallingCode,
                         isoCode: parsedContactNumber.country || null,
                         internationalNumber: parsedContactNumber.formatInternational()
                    }
               }

               return {
                    countryCode: null,
                    isoCode: null,
                    internationalNumber: null
               }
               // eslint-disable-next-line no-unused-vars
          } catch (err) {
               return {
                    countryCode: null,
                    isoCode: null,
                    internationalNumber: null
               }
          }
     },
     countryTimezone: (isoCode) => {
          return getTimezonesForCountry(isoCode)
     },

     createStripeCustomer: async (req, next, user) => {
          try {
               const customer = await stripe.customers.create({
                    email: user.email,
                    name: user.fullName,
                    metadata: {
                         userId: user._id.toString()
                    },
                    invoice_settings: {
                         custom_fields: null,
                         footer: 'Thank you for your business!',
                         rendering_options: {
                              amount_tax_display: 'include_inclusive_tax'
                         }
                    },
                    preferred_locales: ['en']
               })

               return customer
          } catch (error) {
               return error
          }
     },
     // Helper function to check if an admin role has access over another role
     hasAuthorityOver: (accessTo, accessOver) => {
          const roleHierarchy = {
               admin: ['admin', 'manager', 'team-lead', 'executive'],
               manager: ['team-lead', 'executive'],
               'team-lead': ['executive'],
               executive: []
          }

          return roleHierarchy[accessTo]?.includes(accessOver) || false
     },
     formattedDate: (date) => {
          return date.toLocaleDateString('en-us', {
               weekday: 'long',
               year: 'numeric',
               month: 'long',
               day: 'numeric'
          })
     },
     formattedTime: (date) => {
          return date.toLocaleTimeString('en-us', {
               hour: '2-digit',
               minute: '2-digit'
          })
     },
     formatMeetingDate: (date) => {
          const meetingDate = new Date(date)

          const options = {
               year: 'numeric',
               month: 'short',
               day: 'numeric',
               hour: 'numeric',
               minute: '2-digit',
               hour12: true
          }

          return meetingDate.toLocaleDateString('en-US', options).replace(',', ' at')
     },
     getPreConfiguredServicesData: async (preConfigServiceId) => {
          try {
               const preConfigService = await PreConfiguredService.findById(preConfigServiceId)

               if (!preConfigService) {
                    throw new Error('Pre-configured service not found')
               }

               // Convert the single service object to array format expected by selectedServices
               return [
                    {
                         service: preConfigService.services.service._id,
                         defaultCategories: preConfigService.services.defaultCategories,
                         activityCategories: preConfigService.services.activityCategories.map((ac) => ({
                              category: ac.category._id,
                              subCategories: ac.subCategories.map((sc) => ({
                                   subCategory: sc.subCategory._id,
                                   selectedItems: sc.selectedItems.map((si) => ({
                                        item: si.item._id,
                                        quantity: si.quantity
                                   }))
                              }))
                         }))
                    }
               ]
          } catch (error) {
               throw error
          }
     },
     mapStripeStatusToProjectStatus: (stripeStatus) => {
          switch (stripeStatus.toUpperCase()) {
               case 'ACTIVE':
                    return 'ONGOING'
               case 'INCOMPLETE':
                    return 'PENDING'
               default:
                    return stripeStatus.toUpperCase()
          }
     },
     normalizePhoneNumber: (phoneNumber) => {
          if (typeof phoneNumber !== 'string') return ''
          return phoneNumber.replace(/\s+/g, '')
     }
}
