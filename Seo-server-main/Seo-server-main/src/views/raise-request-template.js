import { Resend } from 'resend'
import config from '../config/config.js'
import quicker from '../util/quicker.js'

const resend = new Resend(config.RESEND_API_KEY)

const appUrl = config.CLIENT_URL

const formatRequestTypeLabel = (type) => {
     if (!type) return 'Request'

     // Already lowercase in this format
     return type
          .split('_')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
}

const emailTemplates = {
     newRequest: async (recipient, requester, request) => {
          const requestTypeLabel = formatRequestTypeLabel(request.raiseRequestTypeId?.name)

          return await resend.emails.send({
               from: config.RESEND_MAIL_FROM,
               to: recipient.email,
               subject: `New ${requestTypeLabel} from ${requester.fullName}`,
               html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Request</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); padding: 30px; text-align: center;">
              <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
              <h1 style="color: white; margin: 0; font-size: 24px;">New ${requestTypeLabel}</h1>
            </div>
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px;">
              <p style="margin-top: 0;">Hello ${recipient.fullName},</p>
              <p>${requester.fullName} has submitted a new ${requestTypeLabel.toLowerCase() === 'other' ? '' : requestTypeLabel + ' '} request that requires your attention.</p>
              
              <div style="background-color: white; padding: 15px; border-radius: 4px; margin-top: 20px; border: 1px solid #eee;">
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Request Type:</span> ${requestTypeLabel}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">From:</span> ${requester.fullName}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Project:</span> ${request.projectId.websiteUrl}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Description:</span> ${request.description}</p>
                ${request.deadline ? `<p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Deadline:</span> ${quicker.formattedDate(request.deadline)}</p>` : ''}
              </div>
              
              <div style="text-align: center; margin-top: 20px;">
                <a href="${appUrl}/auth/login" style="display: inline-block; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-weight: bold;">Login to respond</a>
              </div>
            </div>
            <div style="background-color: #2c3e50; padding: 20px; text-align: center; font-size: 12px; color: white; margin-top: 20px;">
              <p style="margin: 0 0 10px 0;">© ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
              <p style="margin: 0 0 10px 0; color: #a0aec0;">This is an automated message. Please do not reply to this email.</p>
              <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
              <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
            </div>
          </div>
        </body>
        </html>
      `
          })
     },

     // Combined template for reply and auto-closure
     requestRepliedAndClosed: async (requester, recipient, request, replyMessage) => {
          const requestTypeLabel = formatRequestTypeLabel(request.raiseRequestTypeId?.name)

          return await resend.emails.send({
               from: config.RESEND_MAIL_FROM,
               to: requester.email,
               subject: `${requestTypeLabel} - Response Received and Request Closed`,
               html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Request Response and Closure</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); padding: 30px; text-align: center;">
              <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
              <h1 style="color: white; margin: 0; font-size: 24px;">${requestTypeLabel} - Response Received</h1>
            </div>
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px;">
              <p style="margin-top: 0;">Hello ${requester.fullName},</p>
              <p>${recipient.fullName} has responded to your ${requestTypeLabel.toLowerCase()} request and the request has been automatically closed.</p>
              
              <div style="background-color: white; padding: 15px; border-radius: 4px; margin-top: 20px; border: 1px solid #eee;">
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Request Type:</span> ${requestTypeLabel}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Project:</span> ${request.projectId.websiteUrl}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Your Request:</span> ${request.description}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Response from ${recipient.fullName}:</span> ${replyMessage}</p>
                <p style="margin: 8px 0;"><span style="font-weight: bold; color: #666;">Status:</span> Closed</p>
              </div>
              
              <div style="text-align: center; margin-top: 20px;">
                <a href="${appUrl}/requests/${request._id}" style="display: inline-block; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-weight: bold;">View Request Details</a>
              </div>
            </div>
            <div style="background-color: #2c3e50; padding: 20px; text-align: center; font-size: 12px; color: white; margin-top: 20px;">
              <p style="margin: 0 0 10px 0;">© ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
              <p style="margin: 0 0 10px 0; color: #a0aec0;">This is an automated message. Please do not reply to this email.</p>
              <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
              <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
            </div>
          </div>
        </body>
        </html>
      `
          })
     }
}

export default emailTemplates
