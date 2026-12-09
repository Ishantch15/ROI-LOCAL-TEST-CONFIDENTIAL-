// src/services/emailServices.js
import config from '../config/config.js'
import { Resend } from 'resend'

const resend = new Resend(config.RESEND_API_KEY)

export const EmailService = async (emailFrom, emailTo, sub, content) => {
     try {
          const result = await resend.emails.send({
               from: emailFrom,
               to: emailTo,
               subject: sub,
               html: content
          })

          return result
     } catch (error) {
          return {
               data: null,
               error: {
                    message: error.message,
                    statusCode: 500
               }
          }
     }
}
