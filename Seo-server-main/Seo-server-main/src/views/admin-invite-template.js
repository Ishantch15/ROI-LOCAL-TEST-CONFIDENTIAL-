import config from '../config/config.js'
import { Resend } from 'resend'

const resend = new Resend(config.RESEND_API_KEY)

export const sendInviteEmail = async (email, role, invitedByName, invitationToken) => {
     try {
          // Create the registration URL with the token
          const registrationUrl = `${config.CLIENT_URL}/auth/register?token=${invitationToken}`

          // Format role for display
          const formattedRole = role
               .split('-')
               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
               .join(' ')

          const { data, error } = await resend.emails.send({
               from: `${config.RESEND_MAIL_FROM}`,
               to: email,
               subject: `You've been invited to join as ${formattedRole}`,
               html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; text-align: center; padding: 30px 20px;">
                        <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 15px auto; display: block;">
                        <h1 style="margin: 0; font-size: 28px; font-weight: 700;">You've Been Invited!</h1>
                    </div>
                    <div style="padding: 30px 20px;">
                        <p style="font-size: 16px; color: #333; line-height: 1.6; margin-bottom: 15px;">Hello,</p>
                        <p style="font-size: 16px; color: #333; line-height: 1.6; margin-bottom: 15px;"><strong>${invitedByName}</strong> has invited you to join the team as a <strong style="color: #ec5629;">${formattedRole}</strong>.</p>
                        <p style="font-size: 16px; color: #333; line-height: 1.6; margin-bottom: 25px;">Please click the button below to complete your registration. This invitation link will expire in <strong>24 hours</strong>.</p>
                        
                        <div style="text-align: center; margin: 35px 0;">
                            <a href="${registrationUrl}" style="display: inline-block; background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 14px 35px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 8px rgba(236, 86, 41, 0.3);">Complete Registration</a>
                        </div>
                        
                        <div style="background-color: #f8fafc; border-left: 4px solid #ec5629; padding: 15px; border-radius: 4px; margin: 25px 0;">
                            <p style="font-size: 14px; color: #4a5568; margin: 0; line-height: 1.6;">
                                <strong>Note:</strong> If the button doesn't work, copy and paste the following link into your browser:
                            </p>
                            <p style="font-size: 13px; color: #667eea; margin: 10px 0 0 0; word-break: break-all;">${registrationUrl}</p>
                        </div>
                        
                        <p style="font-size: 16px; color: #333; line-height: 1.6; margin-top: 25px;">If you have any questions, please contact our support team.</p>
                        <p style="font-size: 16px; color: #333; line-height: 1.6;">Thank you,<br><strong style="color: #ec5629;">The ROI Spectrum Team</strong></p>
                    </div>
                    <div style="background-color: #2c3e50; text-align: center; font-size: 12px; color: white; padding: 20px; line-height: 1.5;">
                        <p style="margin: 0 0 10px 0;">&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
                        <p style="margin: 0 0 10px 0; color: #a0aec0;">This is an automated email. Please do not reply.</p>
                        <p style="margin: 0 0 15px 0; color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
                        <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by <a href="https://xstrategyservices.com/" style="color: #f97316; font-weight: 600; text-decoration: none;">X-Strategy Services LLP</a>.</p>
                    </div>
                </div>
            `
          })

          if (error) {
               return {
                    data: null,
                    error: {
                         message: error.message,
                         statusCode: 500
                    }
               }
          }

          return { data, error: null }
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
