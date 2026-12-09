// constants/enums.js
import config from '../config/config.js'
const ENUMS = {
     BILLING_CYCLE_MAPPINGS: {
          MONTHLY: 'month',
          QUARTERLY: 'month', // Will be 3 months
          HALF_YEARLY: 'month', // Will be 6 months
          YEARLY: 'year'
     },

     BILLING_CYCLE_INTERVALS: {
          MONTHLY: 1,
          QUARTERLY: 3,
          HALF_YEARLY: 6,
          YEARLY: 1
     },

     STATUS_MAPPING: {
          active: 'ACTIVE',
          past_due: 'PAST_DUE',
          canceled: 'CANCELLED',
          unpaid: 'UNPAID'
     },

     TWILIO_CONTENT_TEMPLATES: {
          PROJECT_KICKOFF: config.PROJECT_KICKOFF,
          MEETING_INVITATION: config.MEETING_INVITATION,
          MEETING_RESCHEDULE: config.MEETING_RESCHEDULE,
          MEETING_CANCELLED: config.MEETING_CANCELLED,
          MEETING_COMPLETED: config.MEETING_COMPLETED,
          NEW_RAISE_REQUEST: config.NEW_RAISE_REQUEST,
          RAISE_REQUEST_REPLY: config.RAISE_REQUEST_REPLY,
          MONTHLY_REPORT: config.MONTHLY_REPORT
     }
}
export default ENUMS
