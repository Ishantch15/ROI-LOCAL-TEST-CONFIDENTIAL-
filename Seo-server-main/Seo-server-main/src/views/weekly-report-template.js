// views/weekly-report-template.js
import { Resend } from 'resend'
import config from '../config/config.js'

const resend = new Resend(config.RESEND_API_KEY)

export const sendWeeklyReport = async (to, subject, reportData) => {
     const { projectName, clientName, weekNumber, weekPeriod, monthNumber, monthPeriod, serviceItems, totalWeeklyProgress, totalMonthlyProgress } =
          reportData

     const res = await resend.emails.send({
          from: config.RESEND_MAIL_FROM || 'noreply@roispectrum.com',
          to: to,
          subject: subject,
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Weekly Progress Report</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f0f2f5; margin: 0; padding: 15px; line-height: 1.6; color: #1a202c;">
  
  <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
    
    <!-- Header -->
    <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 35px 25px; text-align: center;">
      <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
      <h1 style="font-size: 28px; font-weight: 700; margin: 0 0 8px 0;">📊 Weekly Progress Report</h1>
      <p style="font-size: 16px; opacity: 0.9; margin: 0 0 15px 0;">Your project's weekly achievements and milestones</p>
      <div style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); padding: 8px 20px; border-radius: 20px; font-size: 13px; font-weight: 600;">Week ${weekNumber} • ${weekPeriod}</div>
    </div>
    
    <!-- Personal Greeting -->
    <div style="padding: 30px; background-color: white; border-bottom: 1px solid #e2e8f0;">
      <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 15px 0;">Hello ${clientName}! 👋</h2>
      <p style="font-size: 16px; color: #4a5568; line-height: 1.6; margin: 0;">
        Here's your weekly progress report for <strong>${projectName}</strong>. We've been working hard to deliver exceptional results for your project this week.
      </p>
    </div>
    
    <!-- Project Info -->
    <div style="background-color: #f8fafc; padding: 25px; border-bottom: 1px solid #e2e8f0;">

      
      <table style="width: 100%; border-spacing: 15px;">
        <tr>
          <td style="background-color: white; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); border-left: 4px solid #ec5629; vertical-align: top; width: 50%;">
            <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #718096; margin-bottom: 8px; letter-spacing: 0.5px;">Reporting Period</div>
            <div style="font-size: 16px; font-weight: 600; color: #2d3748;">${weekPeriod}</div>
          </td>
          <td style="background-color: white; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); border-left: 4px solid #ec5629; vertical-align: top; width: 50%;">
            <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #718096; margin-bottom: 8px; letter-spacing: 0.5px;">Month ${monthNumber} Period</div>
            <div style="font-size: 16px; font-weight: 600; color: #2d3748;">${monthPeriod}</div>
          </td>
        </tr>
      </table>
    </div>
    
    <!-- Stats Section -->
    <div style="padding: 25px; background-color: white;">
      <table style="width: 100%; border-spacing: 15px;">
        <tr>
          <td style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(72, 187, 120, 0.3); vertical-align: top;">
            <div style="font-size: 24px; margin-bottom: 15px;">📈</div>
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 10px; opacity: 0.9;">This Week</div>
            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${totalWeeklyProgress.completed}</div>
            <div style="font-size: 12px; opacity: 0.8; font-weight: 400;">Tasks Completed</div>
          </td>
          <td style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(66, 153, 225, 0.3); vertical-align: top;">
            <div style="font-size: 24px; margin-bottom: 15px;">🎯</div>
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 10px; opacity: 0.9;">Monthly Progress</div>
            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${totalMonthlyProgress.completed}/${totalMonthlyProgress.total}</div>
            <div style="font-size: 12px; opacity: 0.8; font-weight: 400;">Overall Completion</div>
          </td>
        </tr>
      </table>
    </div>
    
    <!-- Services Section -->
    <div style="padding: 25px; background-color: #f8fafc;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 8px 0;">🚀 Service Progress Details</h2>
        <p style="color: #718096; font-size: 16px; margin: 0;">Detailed breakdown of work completed across all services</p>
      </div>
      
      ${serviceItems
           .map(
                (service) => `
        <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 15px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
          <table style="width: 100%; margin-bottom: 25px;">
            <tr>
              <td style="font-size: 20px; font-weight: 700; color: #2d3748; vertical-align: middle;">${service.name}</td>
              <td style="text-align: right; vertical-align: middle;">
              </td>
            </tr>
          </table>
          
          <div style="margin-bottom: 25px;">
            <div style="margin-bottom: 20px;">
              <table style="width: 100%; margin-bottom: 8px;">
                <tr>
                  <td style="font-size: 14px; font-weight: 600; color: #4a5568;">📊 Weekly Progress</td>
                  <td style="text-align: right; font-size: 14px; font-weight: 700; color: #2d3748;">${service.weeklyCompleted}/${service.weeklyTarget} completed</td>
                </tr>
              </table>
              <div style="width: 100%; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden;">
                <div style="height: 100%; border-radius: 5px; background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); width: ${Math.min(100, (service.weeklyCompleted / service.weeklyTarget) * 100).toFixed(1)}%;"></div>
              </div>
            </div>
            
            <div style="margin-bottom: 20px;">
              <table style="width: 100%; margin-bottom: 8px;">
                <tr>
                  <td style="font-size: 14px; font-weight: 600; color: #4a5568;">📈 Monthly Progress</td>
                  <td style="text-align: right; font-size: 14px; font-weight: 700; color: #2d3748;">${service.monthlyCompleted}/${service.monthlyTotal} completed</td>
                </tr>
              </table>
              <div style="width: 100%; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden;">
                <div style="height: 100%; border-radius: 5px; background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); width: ${Math.min(100, (service.monthlyCompleted / service.monthlyTotal) * 100).toFixed(1)}%;"></div>
              </div>
            </div>
          </div>

          ${
               service.weeklyActivities && service.weeklyActivities.length > 0
                    ? `
            <div style="margin-top: 25px;">
              <div style="font-size: 18px; font-weight: 700; color: #2d3748; margin-bottom: 15px;">✅ This Week's Deliverables</div>
              ${service.weeklyActivities
                   .map(
                        (activity) => `
                <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 15px; border-left: 4px solid #ec5629;">
                  <div style="font-weight: 700; color: #2d3748; font-size: 16px; margin-bottom: 10px;">${activity.website}</div>
                  <div style="font-size: 14px; color: #718096; line-height: 1.5;">
                    <span style="display: inline-block; margin-right: 15px; margin-bottom: 5px; padding: 4px 8px; background-color: rgba(236, 86, 41, 0.1); border-radius: 6px; font-size: 12px; font-weight: 500;"><strong>Target:</strong> ${activity.targetURL}</span>
                    <span style="display: inline-block; margin-right: 15px; margin-bottom: 5px; padding: 4px 8px; background-color: rgba(236, 86, 41, 0.1); border-radius: 6px; font-size: 12px; font-weight: 500;"><strong>Backlink:</strong> ${activity.backlink}</span>
                    <span style="display: inline-block; margin-right: 15px; margin-bottom: 5px; padding: 4px 8px; background-color: rgba(236, 86, 41, 0.1); border-radius: 6px; font-size: 12px; font-weight: 500;"><strong>Spam Score:</strong> ${activity.spamScore}</span>
                    <span style="display: inline-block; margin-right: 15px; margin-bottom: 5px; padding: 4px 8px; background-color: rgba(236, 86, 41, 0.1); border-radius: 6px; font-size: 12px; font-weight: 500;"><strong>Traffic:</strong> ${activity.traffic}</span>
                  </div>
                </div>
              `
                   )
                   .join('')}
            </div>
          `
                    : `
            <div style="text-align: center; color: #a0aec0; font-style: italic; padding: 25px; background-color: #f7fafc; border-radius: 12px; border: 2px dashed #e2e8f0; font-size: 14px;">
              📭 No deliverables completed this week for this service
            </div>
          `
          }
        </div>
      `
           )
           .join('')}
    </div>
    
    <!-- Contact Section -->
    <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 25px; text-align: center;">
      <h3 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">💬 Need Help or Have Questions?</h3>
      <p style="font-size: 15px; margin: 0 0 15px 0; opacity: 0.9;">Our team is here to support your success. Reach out anytime!</p>
      <a href="mailto:support@roispectrum.com" style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; letter-spacing: 0.3px;">Contact Support</a>
    </div>

    <!-- Footer -->
    <div style="background-color: #1a202c; color: #a0aec0; padding: 20px; text-align: center;">
      <div style="max-width: 400px; margin: 0 auto;">
        <p style="margin: 8px 0; font-size: 14px; line-height: 1.5;">&copy; ${new Date().getFullYear()} <span style="color: white; font-weight: 700;">ROI Spectrum</span>. All rights reserved.</p>
        <p style="margin: 8px 0; font-size: 14px; line-height: 1.5;">This is an automated weekly progress report.</p>
        <p style="margin: 8px 0; font-size: 14px; line-height: 1.5;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
        <p style="font-size: 16px; color: #718096; max-width: 100%; margin: 20px auto 8px auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
      </div>
    </div>
  </div>
</body>
</html>`
     })
     return res
}
