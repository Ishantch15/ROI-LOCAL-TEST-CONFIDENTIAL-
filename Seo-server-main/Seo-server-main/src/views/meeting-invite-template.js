import config from '../config/config.js'
import { Resend } from 'resend'
import quicker from '../util/quicker.js'

const resend = new Resend(config.RESEND_API_KEY)

const sendMeetingEmail = async (emailTo, projectName, meetingDate, creatorName, receiverName, meetingURL) => {
     const formattedDate = quicker.formattedDate(new Date(meetingDate))
     const formattedTime = quicker.formattedTime(new Date(meetingDate))
     try {
          const result = await resend.emails.send({
               from: `${config.RESEND_MAIL_FROM}`,
               to: emailTo,
               subject: `Meeting Invitation For ${projectName} By ${creatorName}`,
               html: `<!DOCTYPE html>
                               <html lang="en">
                               <head>
                                   <meta charset="UTF-8">
                                   <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                   <title>Meeting Invitation</title>
                               </head>
                               <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0;">
                                   <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                                       <div style="text-align: center; padding: 30px 20px; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white;">
                                           <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
                                           <h1 style="margin: 0; padding: 0;">Meeting Invitation</h1>
                                       </div>
                                       <div style="padding: 20px; background-color: white;">
                                           <p style="margin-top: 0;">Hello ${receiverName},</p>
                                           
                                           <p>You have been invited to a meeting for <strong>${projectName}</strong> by <strong>${creatorName}</strong>.</p>
                                           
                                           <div style="background-color: #f0f7ff; border-left: 4px solid #ec5629; padding: 15px; margin: 20px 0;">
                                               <div style="margin-bottom: 10px;">
                                                   <span style="font-weight: bold; display: inline-block; width: 100px;">Project:</span> ${projectName}
                                               </div>
                                               <div style="margin-bottom: 10px;">
                                                   <span style="font-weight: bold; display: inline-block; width: 100px;">Date:</span> ${formattedDate}
                                               </div>
                                               <div style="margin-bottom: 10px;">
                                                   <span style="font-weight: bold; display: inline-block; width: 100px;">Time:</span> ${formattedTime}
                                               </div>
                                               <div style="margin-bottom: 10px;">
                                                   <span style="font-weight: bold; display: inline-block; width: 100px;">Organizer:</span> ${creatorName}
                                               </div>
                                           </div>
                                           
                                           <p>Please join the meeting by clicking the button below:</p>
                                           
                                           <div style="text-align: center;">
                                               <a href="${meetingURL}" style="display: inline-block; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; text-decoration: none; padding: 10px 20px; border-radius: 4px; margin-top: 15px;">Join Meeting</a>
                                           </div>
                                           
                                           <p>Alternatively, you can copy and paste the following link in your browser:</p>
                                           <p style="word-break: break-all;">${meetingURL}</p>
                                           
                                           <p>If you have any questions or can't attend this meeting, please contact ${creatorName} directly.</p>
                                           
                                           <p>Looking forward to your participation!</p>
                                           
                                           <p>Best regards,<br>${creatorName}</p>
                                       </div>
                                       <div style="background-color: #2c3e50; text-align: center; font-size: 12px; color: white; padding: 20px;">
                                           <p style="margin: 0 0 10px 0;">This is an automated message, please do not reply to this email.</p>
                                           <p style="margin: 0 0 10px 0;">&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
                                           <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
                                           <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                                       </div>
                                   </div>
                               </body>
                                       </html>`
          })

          return { data: result, error: null }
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

const sendMeetingReascheduleEmail = async (emailTo, creatorName, projectName, meetingURL, newMeetingAt, receiverName) => {
     const meetingDate = new Date(newMeetingAt)
     const formattedDate = quicker.formattedDate(meetingDate)
     const formattedTime = quicker.formattedTime(meetingDate)
     try {
          const result = await resend.emails.send({
               from: `${config.RESEND_MAIL_FROM}`,
               to: emailTo,
               subject: `Meeting Rescheduled: ${projectName} with ${creatorName}`,
               html: `<!DOCTYPE html>
                      <html lang="en">
                      <head>
                          <meta charset="UTF-8">
                          <meta name="viewport" content="width=device-width, initial-scale=1.0">
                          <title>Meeting Rescheduled</title>
                      </head>
                      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0;">
                          <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                              <div style="text-align: center; padding: 30px 20px; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white;">
                                  <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
                                  <h1 style="margin: 0; padding: 0;">Meeting Rescheduled</h1>
                              </div>
                              <div style="padding: 20px; background-color: white;">
                                  <p style="margin-top: 0;">Hello ${receiverName},</p>
                                  
                                  <p>The meeting for <strong>${projectName}</strong> organized by <strong>${creatorName}</strong> has been rescheduled.</p>
                                  
                                  <div style="background-color: #FFF4E5; border-left: 4px solid #ec5629; padding: 15px; margin: 20px 0;">
                                      <h3 style="margin-top: 0; color: #ec5629;">Updated Meeting Details:</h3>
                                      <div style="margin-bottom: 10px;">
                                          <span style="font-weight: bold; display: inline-block; width: 100px;">Project:</span> ${projectName}
                                      </div>
                                      <div style="margin-bottom: 10px;">
                                          <span style="font-weight: bold; display: inline-block; width: 100px;">New Date:</span> ${formattedDate}
                                      </div>
                                      <div style="margin-bottom: 10px;">
                                          <span style="font-weight: bold; display: inline-block; width: 100px;">New Time:</span> ${formattedTime}
                                      </div>
                                      <div style="margin-bottom: 10px;">
                                          <span style="font-weight: bold; display: inline-block; width: 100px;">Organizer:</span> ${creatorName}
                                      </div>
                                  </div>
                                  
                                  <p>Please update your calendar accordingly and join the meeting at the new time by clicking the button below:</p>
                                  
                                  <div style="text-align: center;">
                                      <a href="${meetingURL}" style="display: inline-block; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; text-decoration: none; padding: 10px 20px; border-radius: 4px; margin-top: 15px;">Join Meeting</a>
                                  </div>
                                  
                                  <p>Alternatively, you can copy and paste the following link in your browser:</p>
                                  <p style="word-break: break-all;">${meetingURL}</p>
                                  
                                  <p>We apologize for any inconvenience this change may cause. If you have any questions or are unable to attend at the new time, please contact ${creatorName} directly.</p>
                                  
                                  <p>Thank you for your understanding.</p>
                                  
                                  <p>Best regards,<br>${creatorName}</p>
                              </div>
                              <div style="background-color: #2c3e50; text-align: center; font-size: 12px; color: white; padding: 20px;">
                                  <p style="margin: 0 0 10px 0;">This is an automated message, please do not reply to this email.</p>
                                  <p style="margin: 0 0 10px 0;">&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
                                  <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
                                  <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                              </div>
                          </div>
                      </body>
                      </html>`
          })

          return { data: result, error: null }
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

const sendMeetingCancelEmail = async (emailTo, creatorName, projectName, receiverName, meetingAt) => {
     const meetingDate = new Date(meetingAt)

     const formattedDate = quicker.formattedDate(meetingDate)
     const formattedTime = quicker.formattedTime(meetingDate)
     try {
          const result = await resend.emails.send({
               from: `${config.RESEND_MAIL_FROM}`,
               to: emailTo,
               subject: `Meeting Cancelled: ${projectName} with ${creatorName}`,
               html: `<!DOCTYPE html>
                                     <html lang="en">
                                     <head>
                                         <meta charset="UTF-8">
                                         <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                         <title>Meeting Cancelled</title>
                                     </head>
                                     <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0;">
                                         <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                                             <div style="text-align: center; padding: 30px 20px; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white;">
                                                 <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
                                                 <h1 style="margin: 0; padding: 0;">Meeting Cancelled</h1>
                                             </div>
                                             <div style="padding: 20px; background-color: white;">
                                                 <p style="margin-top: 0;">Hello ${receiverName},</p>
                                                 
                                                 <p>The meeting for <strong>${projectName}</strong> organized by <strong>${creatorName}</strong> has been cancelled.</p>
                                                 
                                                 <div style="background-color: #FFF4E5; border-left: 4px solid #ec5629; padding: 15px; margin: 20px 0;">
                                                     <h3 style="margin-top: 0; color: #ec5629;">Cancelled Meeting Information:</h3>
                                                     <div style="margin-bottom: 10px;">
                                                         <span style="font-weight: bold; display: inline-block; width: 150px;">Project:</span> ${projectName}
                                                     </div>
                                                     <div style="margin-bottom: 10px;">
                                                         <span style="font-weight: bold; display: inline-block; width: 150px;">Previously scheduled for:</span> ${formattedDate} at ${formattedTime}
                                                     </div>
                                                     <div style="margin-bottom: 10px;">
                                                         <span style="font-weight: bold; display: inline-block; width: 150px;">Organizer:</span> ${creatorName}
                                                     </div>
                                                 </div>
                                                 
                                                 <p>Please remove this meeting from your calendar.</p>
                                                 
                                                 <p>If you have any questions about this cancellation, please contact ${creatorName} directly.</p>
                                                 
                                                 <p>Thank you for your understanding.</p>
                                                 
                                                 <p>Best regards,<br>${creatorName}</p>
                                             </div>
                                             <div style="background-color: #2c3e50; text-align: center; font-size: 12px; color: white; padding: 20px;">
                                                 <p style="margin: 0 0 10px 0;">This is an automated message, please do not reply to this email.</p>
                                                 <p style="margin: 0 0 10px 0;">&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
                                                 <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
                                                 <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                                             </div>
                                         </div>
                                     </body>
                                     </html>`
          })

          return { data: result, error: null }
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

const sendMeetingDoneEmail = async (emailTo, projectName, creatorName, receiverName) => {
     try {
          const result = await resend.emails.send({
               from: `${config.RESEND_MAIL_FROM}`,
               to: emailTo,
               subject: `Meeting Completed: ${projectName} with ${creatorName}`,
               html: `<!DOCTYPE html>
                                     <html lang="en">
                                     <head>
                                         <meta charset="UTF-8">
                                         <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                         <title>Meeting Completed</title>
                                     </head>
                                     <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0;">
                                         <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                                             <div style="text-align: center; padding: 30px 20px; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white;">
                                                 <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;" />
                                                 <h1 style="margin: 0; padding: 0;">Meeting Completed</h1>
                                             </div>
                                             <div style="padding: 20px; background-color: white;">
                                                 <p style="margin-top: 0;">Hello ${receiverName},</p>
                                                 
                                                 <p>The meeting has been successfully completed.</p>
                                                 
                                                 <div style="background-color: #F0F7FF; border-left: 4px solid #ec5629; padding: 15px; margin: 20px 0;">
                                                     <p style="font-size: 16px; margin: 0;">Thank you for your participation and valuable contribution to the meeting.</p>
                                                 </div>
                                                 
                                                 <p>Any follow-up actions or notes from the meeting will be communicated separately if needed.</p>
                                                 
                                                 <p>Best regards,<br>${creatorName}</p>
                                             </div>
                                             <div style="background-color: #2c3e50; text-align: center; font-size: 12px; color: white; padding: 20px;">
                                                 <p style="margin: 0 0 10px 0;">This is an automated message, please do not reply to this email.</p>
                                                 <p style="margin: 0 0 10px 0;">&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
                                                 <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
                                                 <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                                             </div>
                                         </div>
                                     </body>
                                     </html>`
          })

          return { data: result, error: null }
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

export { sendMeetingEmail, sendMeetingReascheduleEmail, sendMeetingCancelEmail, sendMeetingDoneEmail }
