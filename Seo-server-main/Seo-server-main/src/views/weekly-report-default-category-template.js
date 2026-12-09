// views/weekly-report-default-category-template.js
import { Resend } from 'resend'
import config from '../config/config.js'

const resend = new Resend(config.RESEND_API_KEY)

export const sendWeeklyDefaultCategoryReport = async (to, subject, reportData) => {
     const { clientName, websiteUrl, defaultActivities } = reportData

     const totalCompletedActivities = defaultActivities.reduce((total, category) => {
          return (
               total +
               category.subCategories.reduce((subTotal, subCat) => {
                    return subTotal + subCat.activities.length
               }, 0)
          )
     }, 0)

     const getImportanceBadgeStyle = (importance) => {
          switch (importance?.toLowerCase()) {
               case 'high':
                    return 'background: #fee2e2; color: #dc2626;'
               case 'low':
                    return 'background: #e0f2fe; color: #0284c7;'
               default:
                    return 'background: #fef3c7; color: #d97706;'
          }
     }

     const res = await resend.emails.send({
          from: config.RESEND_MAIL_FROM || 'noreply@roispectrum.com',
          to: to,
          subject: subject,
          html: `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Default Activities Progress Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        
        <!-- Header -->
        <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); padding: 40px 30px; text-align: center; color: white;">
            <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
            <h1 style="margin: 0; font-size: 28px; font-weight: 600; margin-bottom: 8px; display: flex; align-items: center; justify-content: center; gap: 10px;">
                <span style="background: rgba(255, 255, 255, 0.2); padding: 8px; border-radius: 6px; font-size: 20px;">📊</span>
                Default Activities Progress Report
            </h1>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">Your project's default activities achievements and milestones</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <div style="font-size: 24px; color: #2c3e50; margin-bottom: 20px; font-weight: 600;">Hello ${clientName}! 👋</div>
            
            <p style="margin-bottom: 30px; color: #666; font-size: 16px;">
                Here's your completed default activities report for <strong>${websiteUrl}</strong>. 
                Great progress on your project!
            </p>
            
            <!-- Project Info -->
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #ec5629;">
                
                <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                    <div style="flex: 1; min-width: 120px; text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: #ec5629;">${totalCompletedActivities}</div>
                        <div style="font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 0.5px;">Completed Activities</div>
                    </div>
                </div>
            </div>
            
            <!-- Activities Details -->
            <div style="margin-top: 30px;">
                <h2 style="font-size: 20px; font-weight: 600; color: #2c3e50; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 10px;">✅ Completed Default Activities</h2>
                
                ${defaultActivities
                     .map(
                          (category) => `
                    <div style="margin-bottom: 25px; border: 1px solid #e9ecef; border-radius: 8px; overflow: hidden;">
                        <div style="background: #f8f9fa; padding: 15px 20px; border-bottom: 1px solid #e9ecef;">
                            <div style="font-size: 16px; font-weight: 600; color: #2c3e50; margin-bottom: 5px;">${category.categoryName}</div>
                            <div style="font-size: 14px; color: #666; font-style: italic;">Service: ${category.serviceName}</div>
                        </div>
                        
                        ${category.subCategories
                             .map(
                                  (subCategory) => `
                            <div style="padding: 15px 20px; border-bottom: 1px solid #f1f3f4;">
                                <div style="font-size: 15px; font-weight: 600; color: #495057; margin-bottom: 10px;">${subCategory.subCategoryName}</div>
                                <ul style="list-style: none; margin: 0; padding: 0;">
                                    ${subCategory.activities
                                         .map(
                                              (activity) => `
                                        <li style="padding: 12px 0; border-bottom: 1px solid #f8f9fa;">
                                            <table style="width: 100%; border-collapse: collapse;">
                                                <tr>
                                                    <td style="font-size: 14px; color: #28a745; font-weight: 500; padding-right: 15px; vertical-align: middle;">${activity.activityName}</td>
                                                    <td style="text-align: right; white-space: nowrap; vertical-align: middle;">
                                                        <span style="font-size: 12px; padding: 4px 8px; border-radius: 12px; font-weight: 500; text-transform: uppercase; margin-right: 15px; ${getImportanceBadgeStyle(activity.importance)}">${activity.importance || 'Medium'}</span>
                                                        <span style="display: inline-block; width: 24px; height: 24px; border-radius: 50%; background: #28a745; color: white; text-align: center; line-height: 24px; font-size: 14px; font-weight: bold; font-family: Arial, sans-serif;">✓</span>
                                                    </td>
                                                </tr>
                                            </table>
                                        </li>
                                    `
                                         )
                                         .join('')}
                                </ul>
                            </div>
                        `
                             )
                             .join('')}
                    </div>
                `
                     )
                     .join('')}
            </div>
        </div>
        
        <!-- Footer -->
        <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); padding: 30px; text-align: center; color: white;">
            <div style="margin-bottom: 20px;">
                <div style="font-size: 20px; font-weight: 600; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 10px;">
                    💬 Need Help or Have Questions?
                </div>
                <div style="font-size: 14px; opacity: 0.9; margin-bottom: 20px;">
                    Our team is here to support your success. Reach out anytime!
                </div>
                <a href="mailto:support@roispectrum.com" style="display: inline-block; background: rgba(255, 255, 255, 0.2); color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 500; transition: background 0.3s ease;">Contact Support</a>
            </div>
        </div>
        
        <div style="background: #2c3e50; padding: 20px; font-size: 12px; text-align: center; color: white;">
            <div style="margin-bottom: 5px;">© ${new Date().getFullYear()} ROI Spectrum. All rights reserved.</div>
            <div>This is an automated default activities progress report.</div>
            <div style="margin-bottom: 15px;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></div>
            <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 5px auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
        </div>
    </div>
</body>
</html>
          `
     })
     return res
}
