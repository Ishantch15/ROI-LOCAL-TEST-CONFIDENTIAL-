import { z } from 'zod'

// eslint-disable-next-line no-useless-escape
const urlRegex = /^(?!:\/\/)([a-zA-Z0-9\-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/

const basic_detils = z
     .object({
          websiteUrl: z
               .string({ required_error: 'Website URL is required.' })
               .min(1, { message: 'Website URL is required.' })
               .regex(urlRegex, { message: `Invalid  website URL format.` }),

          focusKeywords: z
               .array(z.string().min(2, 'Focus keyword must be atleast 2 character'), { required_error: 'Focus keyword is required.' })
               .min(1, 'At least one focus keyword is required.'),

          targetLocations: z
               .array(z.string().min(2, 'Target location must be atleast 2 character'), { required_error: 'Target location is required.' })
               .min(1, 'At least one target location is required.'),

          competitorWebsites: z.array(z.string().regex(urlRegex, { message: `Invalid competitor website URL format.` })).optional(),

          isGoogleAnalyticsInstalled: z.boolean().optional(),

          hasDoneSeoBefore: z.boolean().optional()
     })
     .strict()

export { basic_detils }
