// views/monthly-report-template.js
import { Resend } from 'resend'
import config from '../config/config.js'

const resend = new Resend(config.RESEND_API_KEY)

/**
 * Create email object for batch sending (does not send immediately)
 */
export const createMonthlyReportEmail = (to, subject, reportData) => {
     const { userName, websiteUrl, reportPeriod, comparePeriod, analyticsData, consoleData, businessData } = reportData

     // Helper function to calculate percentage change
     const calculateChange = (current, previous) => {
          if (!previous || previous === 0) return current > 0 ? 100 : 0
          return (((current - previous) / previous) * 100).toFixed(1)
     }

     // Helper function to format numbers
     const formatNumber = (num) => {
          if (!num && num !== 0) return '0'
          return new Intl.NumberFormat().format(Math.round(num))
     }

     // Helper function to format duration
     const formatDuration = (seconds) => {
          if (!seconds) return '0m 0s'
          const mins = Math.floor(seconds / 60)
          const secs = Math.floor(seconds % 60)
          return `${mins}m ${secs}s`
     }

     const formatDate = (dateString) => {
          return new Date(dateString).toLocaleDateString('en-US', {
               year: 'numeric',
               month: 'long',
               day: 'numeric'
          })
     }

     // Return email object for batch sending
     return {
          from: config.RESEND_MAIL_FROM || 'reports@roispectrum.com',
          to: [to], // Resend batch API expects an array
          subject: subject,
          html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="x-apple-disable-message-reformatting">
    <title>Monthly Website Report</title>
    <style>
        /* Reset styles for email clients */
        body, table, td, p, a, li, blockquote {
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }
        table, td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
        img {
            -ms-interpolation-mode: bicubic;
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
        }
        
        /* Responsive styles */
        @media only screen and (max-width: 600px) {
            .container {
                width: 100% !important;
                max-width: 100% !important;
            }
            .mobile-padding {
                padding: 10px !important;
            }
            .mobile-text-center {
                text-align: center !important;
            }
            .mobile-block {
                display: block !important;
                width: 100% !important;
            }
            .mobile-full-width {
                width: 100% !important;
                max-width: 100% !important;
            }
            .mobile-stack {
                display: block !important;
                width: 100% !important;
                padding: 5px !important;
            }
            .mobile-font-size {
                font-size: 16px !important;
            }
            .mobile-hide {
                display: none !important;
            }
            .mobile-spacing {
                padding: 15px 10px !important;
            }
            .mobile-audience-stack {
                display: block !important;
                width: 100% !important;
                padding: 0 !important;
                margin-bottom: 20px !important;
            }
        }
    </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f0f2f5; margin: 0; padding: 15px; line-height: 1.6; color: #1a202c; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    
    <!-- Main Container -->
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f0f2f5;">
        <tr>
            <td align="center" style="padding: 0;">
                <table cellpadding="0" cellspacing="0" border="0" width="650" class="container" style="max-width: 650px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
                    
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 35px 25px; text-align: center;" class="mobile-spacing">
                        <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
                            <h1 style="font-size: 28px; font-weight: 700; margin: 0 0 8px 0; line-height: 1.2;">📊 Monthly Website Report</h1>
                            <p style="font-size: 16px; opacity: 0.9; margin: 0 0 15px 0;">Your website's monthly performance insights</p>
                            <div style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); padding: 8px 20px; border-radius: 20px; font-size: 13px; font-weight: 600;">${formatDate(reportPeriod.start)} - ${formatDate(reportPeriod.end)}</div>
                            ${
                                 comparePeriod
                                      ? `
                            <div style="margin-top: 8px;">
                                <div style="font-size: 12px; opacity: 0.8; margin-bottom: 4px;">Compared with:</div>
                                <div style="display: inline-block; background-color: rgba(255, 255, 255, 0.15); border: 1px solid rgba(255, 255, 255, 0.25); padding: 6px 16px; border-radius: 15px; font-size: 12px; font-weight: 500;">${formatDate(comparePeriod.start)} - ${formatDate(comparePeriod.end)}</div>
                            </div>
                            `
                                      : ''
                            }
                        </td>
                    </tr>
                    
                    <!-- Greeting -->
                    <tr>
                        <td style="padding: 30px; background-color: white; border-bottom: 1px solid #e2e8f0;" class="mobile-padding">
                            <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 15px 0;">Hello ${userName}! 👋</h2>
                            <p style="font-size: 16px; color: #4a5568; line-height: 1.6; margin: 0;">
                                Here's your comprehensive monthly performance report for <strong>${websiteUrl}</strong>. We've analyzed your website's key metrics to show you exactly how your site is performing and trending.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Analytics Overview -->
                    <tr>
                        <td style="padding: 25px; background-color: #f8fafc;" class="mobile-padding">
                            <div style="text-align: center; margin-bottom: 30px;">
                                <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 8px 0;">📈 Google Analytics Overview</h2>
                                <p style="color: #718096; font-size: 16px; margin: 0;">Comprehensive website performance insights</p>
                                
                                ${
                                     comparePeriod
                                          ? `
                                <div style="background-color: rgba(236, 86, 41, 0.1); border: 1px solid rgba(236, 86, 41, 0.2); border-radius: 8px; padding: 12px; margin-top: 15px; font-size: 13px; color: #4a5568;">
                                    <strong>📊 Trend Analysis:</strong> All percentages show changes compared to the previous period (${formatDate(comparePeriod.start)} - ${formatDate(comparePeriod.end)})
                                </div>
                                `
                                          : ''
                                }
                            </div>

                            <!-- Traffic Sources -->
                            ${
                                 analyticsData
                                      ? `
                            <div style="margin-bottom: 40px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">🚀 Traffic Sources</h3>
                                
                                <!-- Organic Traffic -->
                                <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">🔍</span> Organic Traffic
                                    </h4>
                                    
                                    <!-- Responsive Metrics Table -->
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.sessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Sessions</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.engagedSessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engaged</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(237, 137, 54, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.newUsers)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">New Users</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(159, 122, 234, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.users)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Users</div>
                                                </div>
                                            </td>
                                            </tr>
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(56, 178, 172, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.pageViews)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Views</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(240, 147, 251, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatDuration(analyticsData.trafficSources.organic.avgSessionDuration)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Avg Time</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(79, 172, 254, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${(analyticsData.trafficSources.organic.engagementRate * 100).toFixed(1)}%</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engagement</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #2d3748; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(255, 236, 210, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.organic.conversions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Conversions</div>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                    
                                    <!-- Search Engine Distribution -->
                                    ${
                                         analyticsData.trafficSources.searchEngines && analyticsData.trafficSources.searchEngines.length > 0
                                              ? `
                                    <div style="margin-top: 15px;">
                                        <h5 style="font-size: 14px; font-weight: 600; color: #4a5568; margin-bottom: 10px;">🔍 Search Engine Distribution</h5>
                                        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                            ${analyticsData.trafficSources.searchEngines
                                                 .slice(0, 5)
                                                 .map(
                                                      (engine) => `
                                            <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; font-size: 12px; margin: 2px;">
                                                <span style="font-weight: 600; color: #2d3748;">${engine.dimensionValues[0].value}</span>
                                                <span style="color: #ec5629; margin-left: 6px;">${formatNumber(engine.metricValues[0].value)}</span>
                                            </div>
                                            `
                                                 )
                                                 .join('')}
                                        </div>
                                    </div>
                                    `
                                              : ''
                                    }
                                </div>
                                
                                <!-- Paid Traffic -->
                                <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">💰</span> Paid Traffic
                                    </h4>
                                    
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.sessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Sessions</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.engagedSessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engaged</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(237, 137, 54, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.newUsers)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">New Users</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(159, 122, 234, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.users)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Users</div>
                                                </div>
                                            </td>
                                            </tr>
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(56, 178, 172, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.pageViews)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Views</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(240, 147, 251, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatDuration(analyticsData.trafficSources.paid.avgSessionDuration)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Avg Time</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(79, 172, 254, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${(analyticsData.trafficSources.paid.engagementRate * 100).toFixed(1)}%</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engagement</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #2d3748; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(255, 236, 210, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.paid.conversions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Conversions</div>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </div>
                                
                                <!-- Referral Traffic -->
                                <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">🔗</span> Referral Traffic
                                    </h4>
                                    
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.sessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Sessions</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.engagedSessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engaged</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(237, 137, 54, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.newUsers)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">New Users</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(159, 122, 234, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.users)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Users</div>
                                                </div>
                                            </td>
                                            </tr>
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(56, 178, 172, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.pageViews)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Views</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(240, 147, 251, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatDuration(analyticsData.trafficSources.referral.avgSessionDuration)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Avg Time</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(79, 172, 254, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${(analyticsData.trafficSources.referral.engagementRate * 100).toFixed(1)}%</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engagement</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #2d3748; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(255, 236, 210, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.referral.conversions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Conversions</div>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </div>
                                
                                <!-- Social Traffic -->
                                <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">📱</span> Social Traffic
                                    </h4>
                                    
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.sessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Sessions</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.engagedSessions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engaged</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(237, 137, 54, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.newUsers)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">New Users</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(159, 122, 234, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.users)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Users</div>
                                                </div>
                                            </td>
                                            </tr>
                                        <tr>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(56, 178, 172, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.pageViews)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Views</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(240, 147, 251, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatDuration(analyticsData.trafficSources.social.avgSessionDuration)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Avg Time</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(79, 172, 254, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${(analyticsData.trafficSources.social.engagementRate * 100).toFixed(1)}%</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Engagement</div>
                                                </div>
                                            </td>
                                            <td width="25%" class="mobile-stack" style="padding: 5px;">
                                                <div style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #2d3748; padding: 18px 12px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(255, 236, 210, 0.25); min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 20px; font-weight: 700; margin-bottom: 4px; line-height: 1;">${formatNumber(analyticsData.trafficSources.social.conversions)}</div>
                                                    <div style="font-size: 11px; opacity: 0.9; font-weight: 500;">Conversions</div>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </div>
                            </div>

                            <!-- Audience Section -->
                            <div style="margin-bottom: 40px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">👥 Audience</h3>
                                
                                <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                    <tr>
                                        <!-- Top Countries -->
                                        <td width="50%" class="mobile-audience-stack" style="vertical-align: top; padding-right: 15px; padding-bottom: 15px;">
                                            <div style="background-color: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0; height: 100%;">
                                                <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                                    <span style="margin-right: 8px;">🌍</span> Top 5 Countries
                                                </h4>
                                                ${
                                                     analyticsData.audience.countries && analyticsData.audience.countries.length > 0
                                                          ? `
                                                    ${analyticsData.audience.countries
                                                         .slice(0, 5)
                                                         .map(
                                                              (country, index) => `
                                                    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                                            <tr>
                                                                <td style="font-size: 14px; color: #2d3748; font-weight: 600; vertical-align: middle;">
                                                                    <span style="margin-right: 8px;">#${index + 1}</span>${country.dimensionValues[0].value}
                                                                </td>
                                                                <td style="text-align: right; vertical-align: middle;">
                                                                    <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; margin-right: 5px; display: inline-block; margin-bottom: 2px;">${formatNumber(country.metricValues[0].value)} sessions</span>
                                                                    <span style="background-color: rgba(72, 187, 120, 0.1); color: #48bb78; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; display: inline-block;">${formatNumber(country.metricValues[1].value)} users</span>
                                                                </td>
                                                            </tr>
                                                        </table>
                                                    </div>
                                                    `
                                                         )
                                                         .join('')}
                                                `
                                                          : '<p style="color: #a0aec0; font-style: italic; text-align: center; padding: 20px;">No geography data available</p>'
                                                }
                                            </div>
                                        </td>
                                        
                                        <!-- Device Categories -->
                                        <td width="50%" class="mobile-audience-stack" style="vertical-align: top; padding-left: 15px; padding-bottom: 15px;">
                                            <div style="background-color: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0; height: 100%;">
                                                <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                                    <span style="margin-right: 8px;">📱</span> Device Categories
                                                </h4>
                                                ${
                                                     analyticsData.audience.devices && analyticsData.audience.devices.length > 0
                                                          ? `
                                                    ${analyticsData.audience.devices
                                                         .map(
                                                              (device) => `
                                                    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                                            <tr>
                                                                <td style="font-size: 14px; color: #2d3748; font-weight: 600; vertical-align: middle;">
                                                                    <span style="margin-right: 8px;">${device.dimensionValues[0].value === 'desktop' ? '💻' : device.dimensionValues[0].value === 'mobile' ? '📱' : '⌚'}</span>
                                                                    ${device.dimensionValues[0].value.charAt(0).toUpperCase() + device.dimensionValues[0].value.slice(1)}
                                                                </td>
                                                                <td style="text-align: right; vertical-align: middle;">
                                                                    <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; margin-right: 5px; display: inline-block; margin-bottom: 2px;">${formatNumber(device.metricValues[0].value)} sessions</span>
                                                                    <span style="background-color: rgba(72, 187, 120, 0.1); color: #48bb78; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; display: inline-block;">${formatNumber(device.metricValues[1].value)} users</span>
                                                                </td>
                                                            </tr>
                                                        </table>
                                                    </div>
                                                    `
                                                         )
                                                         .join('')}
                                                `
                                                          : '<p style="color: #a0aec0; font-style: italic; text-align: center; padding: 20px;">No device data available</p>'
                                                }
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <!-- Pages Section -->
                            <div style="margin-bottom: 40px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">📄 Pages</h3>
                                
                                <div style="background-color: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">🏆</span> Top Performing Pages
                                    </h4>
                                    ${
                                         analyticsData.topPages && analyticsData.topPages.length > 0
                                              ? `
                                        ${analyticsData.topPages
                                             .slice(0, 5)
                                             .map(
                                                  (page, index) => `
                                    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr>
                                                <td style="font-size: 14px; color: #2d3748; font-weight: 600; vertical-align: middle; word-break: break-all;">
                                                    <span style="margin-right: 8px;">#${index + 1}</span>${page.dimensionValues[0].value}
                                                </td>
                                                <td style="text-align: right; vertical-align: middle;">
                                                    <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700;">${formatNumber(page.metricValues[0].value)} views</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </div>
                                        `
                                             )
                                             .join('')}
                                    `
                                              : '<p style="color: #a0aec0; font-style: italic; text-align: center; padding: 20px;">No page data available for this period</p>'
                                    }
                                </div>
                            </div>

                            <!-- Conversions -->
                            <div style="margin-bottom: 20px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">🎯 Conversions</h3>
                                
                                <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                    <tr>
                                        <td width="50%" class="mobile-full-width" style="padding-right: 7px; padding-bottom: 15px;">
                                            <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 25px 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 120px; display: flex; flex-direction: column; justify-content: center;">
                                                <div style="font-size: 28px; margin-bottom: 12px;">🎯</div>
                                                <div style="font-size: 32px; font-weight: 700; margin-bottom: 8px; line-height: 1;">${formatNumber(analyticsData.conversions.conversions)}</div>
                                                <div style="font-size: 14px; opacity: 0.9; font-weight: 500;">Total Conversions</div>
                                            </div>
                                        </td>
                                        <td width="50%" class="mobile-full-width" style="padding-left: 7px; padding-bottom: 15px;">
                                            <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 25px 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 120px; display: flex; flex-direction: column; justify-content: center;">
                                                <div style="font-size: 28px; margin-bottom: 12px;">💰</div>
                                                <div style="font-size: 32px; font-weight: 700; margin-bottom: 8px; line-height: 1;">${analyticsData.conversions.goalValue.toFixed(2)}</div>
                                                <div style="font-size: 14px; opacity: 0.9; font-weight: 500;">Goal Value</div>
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </div>
                        </td>
                    </tr>
                    `
                                      : `
                    <tr>
                        <td style="padding: 30px; text-align: center; color: #a0aec0; background-color: #f8fafc;">
                            <div style="font-size: 24px; margin-bottom: 10px;">📈</div>
                            <h3 style="color: #4a5568; margin-bottom: 10px;">Google Analytics Not Connected</h3>
                            <p style="font-size: 14px; line-height: 1.5;">Connect your Google Analytics account to get detailed visitor insights and traffic analysis.</p>
                        </td>
                    </tr>
                    `
                            }
                    
                    <!-- Google Search Console -->
                    ${
                         consoleData
                              ? `
                    <tr>
                        <td style="padding: 25px; background-color: white;" class="mobile-padding">
                            <div style="text-align: center; margin-bottom: 20px;">
                                <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 8px 0;">🔍 Google Search Console Overview</h2>
                                <p style="color: #718096; font-size: 16px; margin: 0;">Search performance and keyword rankings</p>
                            </div>
                            
                            <!-- Search Console Metrics -->
                            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                                <tr>
                                    <td width="25%" class="mobile-stack" style="padding: 7px;">
                                        <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(159, 122, 234, 0.3);">
                                            <div style="font-size: 24px; margin-bottom: 10px;">👆</div>
                                            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(consoleData.current.clicks)}</div>
                                            <div style="font-size: 12px; opacity: 0.8; font-weight: 400; margin-bottom: 10px;">Total Clicks</div>
                                            <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">
                                                ${consoleData.current.clicks > consoleData.previous.clicks ? '↗' : consoleData.current.clicks < consoleData.previous.clicks ? '↘' : '→'} ${Math.abs(calculateChange(consoleData.current.clicks, consoleData.previous.clicks))}%
                                            </div>
                                        </div>
                                    </td>
                                    <td width="25%" class="mobile-stack" style="padding: 7px;">
                                        <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(56, 178, 172, 0.3);">
                                            <div style="font-size: 24px; margin-bottom: 10px;">👁</div>
                                            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(consoleData.current.impressions)}</div>
                                            <div style="font-size: 12px; opacity: 0.8; font-weight: 400; margin-bottom: 10px;">Impressions</div>
                                            <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">
                                                ${consoleData.current.impressions > consoleData.previous.impressions ? '↗' : consoleData.current.impressions < consoleData.previous.impressions ? '↘' : '→'} ${Math.abs(calculateChange(consoleData.current.impressions, consoleData.previous.impressions))}%
                                            </div>
                                        </div>
                                    </td>
                                    <td width="25%" class="mobile-stack" style="padding: 7px;">
                                        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(240, 147, 251, 0.3);">
                                            <div style="font-size: 24px; margin-bottom: 10px;">📊</div>
                                            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${(consoleData.current.ctr * 100).toFixed(2)}%</div>
                                            <div style="font-size: 12px; opacity: 0.8; font-weight: 400; margin-bottom: 10px;">Average CTR</div>
                                            <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">
                                                ${consoleData.current.ctr > consoleData.previous.ctr ? '↗' : consoleData.current.ctr < consoleData.previous.ctr ? '↘' : '→'} ${Math.abs(calculateChange(consoleData.current.ctr, consoleData.previous.ctr))}%
                                            </div>
                                        </div>
                                    </td>
                                    <td width="25%" class="mobile-stack" style="padding: 7px;">
                                        <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 6px 12px rgba(79, 172, 254, 0.3);">
                                            <div style="font-size: 24px; margin-bottom: 10px;">📍</div>
                                            <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${consoleData.current.position.toFixed(1)}</div>
                                            <div style="font-size: 12px; opacity: 0.8; font-weight: 400; margin-bottom: 10px;">Avg Position</div>
                                            <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">
                                                ${consoleData.current.position < consoleData.previous.position ? '↗' : consoleData.current.position > consoleData.previous.position ? '↘' : '→'} ${Math.abs(calculateChange(consoleData.current.position, consoleData.previous.position))}%
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Top Search Queries -->
                            ${
                                 consoleData.topQueries && consoleData.topQueries.length > 0
                                      ? `
                            <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 15px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                <div style="font-size: 18px; font-weight: 700; color: #2d3748; margin-bottom: 15px;">🔍 Top Search Queries</div>
                                ${consoleData.topQueries
                                     .slice(0, 5)
                                     .map(
                                          (query) => `
                                <div style="background-color: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td style="font-size: 14px; color: #2d3748; font-weight: 600; vertical-align: middle;">${query.keys[0]}</td>
                                            <td style="text-align: right; vertical-align: middle;">
                                                <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700;">${formatNumber(query.clicks)} clicks</span>
                                            </td>
                                        </tr>
                                    </table>
                                </div>
                                `
                                     )
                                     .join('')}
                            </div>
                            `
                                      : ''
                            }
                            
                            <!-- Top Landing Pages -->
                            ${
                                 consoleData.topPages && consoleData.topPages.length > 0
                                      ? `
                            <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 15px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                <div style="font-size: 18px; font-weight: 700; color: #2d3748; margin-bottom: 15px;">📄 Top Landing Pages from Search</div>
                                ${consoleData.topPages
                                     .slice(0, 5)
                                     .map(
                                          (page) => `
                                <div style="background-color: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                    <div style="font-size: 14px; color: #2d3748; font-weight: 600; margin-bottom: 8px; word-break: break-all; line-height: 1.4;">
                                        ${page.keys[0]}
                                    </div>
                                    <div style="text-align: right;">
                                        <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700;">${formatNumber(page.clicks)} clicks</span>
                                    </div>
                                </div>
                                `
                                     )
                                     .join('')}
                            </div>
                            `
                                      : ''
                            }
                        </td>
                    </tr>
                    `
                              : `
                    <tr>
                        <td style="padding: 30px; text-align: center; color: #a0aec0; background-color: white;">
                            <div style="font-size: 24px; margin-bottom: 10px;">🔍</div>
                            <h3 style="color: #4a5568; margin-bottom: 10px;">Google Search Console Not Connected</h3>
                            <p style="font-size: 14px; line-height: 1.5;">Connect your Google Search Console account to get search performance insights and keyword rankings.</p>
                        </td>
                    </tr>
                    `
                    }

                    <!-- Google Business Profile -->
                    ${
                         businessData
                              ? `
                    <tr>
                        <td style="padding: 25px; background-color: #f8fafc;" class="mobile-padding">
                            <div style="text-align: center; margin-bottom: 20px;">
                                <h2 style="font-size: 24px; font-weight: 700; color: #1a202c; margin: 0 0 8px 0;">🏪 Google Business Profile Overview</h2>
                                <p style="color: #718096; font-size: 16px; margin: 0;">Local visibility and customer engagement insights</p>
                            </div>
                            
                            <!-- Business Visibility -->
                            <div style="margin-bottom: 30px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">👁 Visibility & Impressions</h3>
                                
                                <div style="background-color: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px; display: flex; align-items: center;">
                                        <span style="margin-right: 8px;">📊</span> Total Business Impressions
                                    </h4>
                                    
                                    <div style="text-align: center; margin-bottom: 20px;">
                                        <div style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 30px; border-radius: 15px; display: inline-block; min-width: 200px;">
                                            <div style="font-size: 36px; font-weight: 700; margin-bottom: 8px;">${formatNumber(businessData.visibility.totalImpressions)}</div>
                                            <div style="font-size: 14px; opacity: 0.9;">Total Impressions</div>
                                        </div>
                                    </div>
                                    
                                    <!-- Platform Breakdown -->
                                    <h5 style="font-size: 14px; font-weight: 600; color: #4a5568; margin-bottom: 15px;">📱 Platform Distribution</h5>
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                                        <tr>
                                            ${businessData.visibility.platformBreakdown
                                                 .map(
                                                      (platform) => `
                                            <td width="50%" class="mobile-stack" style="padding: 8px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25);">
                                                    <div style="font-size: 24px; margin-bottom: 8px;">${platform.platform === 'Google Search' ? '🔍' : '🗺'}</div>
                                                    <div style="font-size: 24px; font-weight: 700; margin-bottom: 5px;">${formatNumber(platform.impressions)}</div>
                                                    <div style="font-size: 12px; opacity: 0.9; margin-bottom: 5px;">${platform.platform}</div>
                                                    <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">${platform.percentage}%</div>
                                                </div>
                                            </td>
                                            `
                                                 )
                                                 .join('')}
                                        </tr>
                                    </table>
                                    
                                    <!-- Device Breakdown -->
                                    <h5 style="font-size: 14px; font-weight: 600; color: #4a5568; margin-bottom: 15px;">📱 Device Distribution</h5>
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            ${businessData.visibility.deviceBreakdown
                                                 .map(
                                                      (device) => `
                                            <td width="50%" class="mobile-stack" style="padding: 8px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25);">
                                                    <div style="font-size: 24px; margin-bottom: 8px;">${device.device === 'Mobile' ? '📱' : '💻'}</div>
                                                    <div style="font-size: 24px; font-weight: 700; margin-bottom: 5px;">${formatNumber(device.impressions)}</div>
                                                    <div style="font-size: 12px; opacity: 0.9; margin-bottom: 5px;">${device.device}</div>
                                                    <div style="font-size: 11px; background-color: rgba(255, 255, 255, 0.2); padding: 4px 8px; border-radius: 12px; display: inline-block;">${device.percentage}%</div>
                                                </div>
                                            </td>
                                            `
                                                 )
                                                 .join('')}
                                        </tr>
                                    </table>
                                </div>
                            </div>
                            
                            <!-- Customer Actions -->
                            <div style="margin-bottom: 30px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">👤 Customer Actions</h3>
                                
                                <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                    <tr>
                                        <td width="25%" class="mobile-stack" style="padding: 8px;">
                                            <div style="background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(237, 137, 54, 0.25);">
                                                <div style="font-size: 24px; margin-bottom: 10px;">🌐</div>
                                                <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(businessData.engagement.websiteClicks)}</div>
                                                <div style="font-size: 12px; opacity: 0.9; font-weight: 400;">Website Clicks</div>
                                            </div>
                                        </td>
                                        <td width="25%" class="mobile-stack" style="padding: 8px;">
                                            <div style="background: linear-gradient(135deg, #38b2ac 0%, #319795 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(56, 178, 172, 0.25);">
                                                <div style="font-size: 24px; margin-bottom: 10px;">📞</div>
                                                <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(businessData.engagement.callClicks)}</div>
                                                <div style="font-size: 12px; opacity: 0.9; font-weight: 400;">Call Clicks</div>
                                            </div>
                                        </td>
                                        <td width="25%" class="mobile-stack" style="padding: 8px;">
                                            <div style="background: linear-gradient(135deg, #9f7aea 0%, #805ad5 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(159, 122, 234, 0.25);">
                                                <div style="font-size: 24px; margin-bottom: 10px;">🧭</div>
                                                <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(businessData.engagement.directionRequests)}</div>
                                                <div style="font-size: 12px; opacity: 0.9; font-weight: 400;">Directions</div>
                                            </div>
                                        </td>
                                        <td width="25%" class="mobile-stack" style="padding: 8px;">
                                            <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(240, 147, 251, 0.25);">
                                                <div style="font-size: 24px; margin-bottom: 10px;">💬</div>
                                                <div style="font-size: 28px; font-weight: 700; margin-bottom: 5px;">${formatNumber(businessData.engagement.messages)}</div>
                                                <div style="font-size: 12px; opacity: 0.9; font-weight: 400;">Messages</div>
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </div>
                            
                            <!-- Top Keywords -->
                            ${
                                 businessData.keywords && businessData.keywords.length > 0
                                      ? `
                            <div style="margin-bottom: 30px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">🔍 Top Search Keywords</h3>
                                
                                <div style="background-color: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    ${businessData.keywords
                                         .slice(0, 5)
                                         .map(
                                              (keyword, index) => `
                                    <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 12px; border-bottom: 2px solid #ec5629;">
                                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr>
                                                <td style="font-size: 14px; color: #2d3748; font-weight: 600; vertical-align: middle;">
                                                    <span style="margin-right: 8px;">#${index + 1}</span>${keyword.query}
                                                    ${keyword.isThreshold ? '<span style="color: #ed8936; font-size: 11px; margin-left: 8px;">(~)</span>' : ''}
                                                </td>
                                                <td style="text-align: right; vertical-align: middle;">
                                                    <span style="background-color: rgba(236, 86, 41, 0.1); color: #ec5629; padding: 6px 12px; border-radius: 12px; font-size: 12px; font-weight: 700;">${formatNumber(keyword.impressions)} impressions</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </div>
                                    `
                                         )
                                         .join('')}
                                </div>
                            </div>
                            `
                                      : ''
                            }
                            
                            <!-- Reviews Summary -->
                            ${
                                 businessData.reviews
                                      ? `
                            <div style="margin-bottom: 20px;">
                                <h3 style="font-size: 20px; font-weight: 700; color: #2d3748; margin-bottom: 20px; border-bottom: 2px solid #ec5629; padding-bottom: 8px;">⭐ Reviews Summary</h3>
                                
                                <div style="background-color: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
                                    <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                        <tr>
                                            <td width="50%" class="mobile-full-width" style="padding-right: 10px; padding-bottom: 15px;">
                                                <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 25px 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(72, 187, 120, 0.25); min-height: 120px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 28px; margin-bottom: 12px;">⭐</div>
                                                    <div style="font-size: 32px; font-weight: 700; margin-bottom: 8px; line-height: 1;">${businessData.reviews.averageRating.toFixed(1)}</div>
                                                    <div style="font-size: 14px; opacity: 0.9; font-weight: 500;">Average Rating</div>
                                                </div>
                                            </td>
                                            <td width="50%" class="mobile-full-width" style="padding-left: 10px; padding-bottom: 15px;">
                                                <div style="background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%); color: white; padding: 25px 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 8px rgba(66, 153, 225, 0.25); min-height: 120px; display: flex; flex-direction: column; justify-content: center;">
                                                    <div style="font-size: 28px; margin-bottom: 12px;">📝</div>
                                                    <div style="font-size: 32px; font-weight: 700; margin-bottom: 8px; line-height: 1;">${formatNumber(businessData.reviews.totalReviews)}</div>
                                                    <div style="font-size: 14px; opacity: 0.9; font-weight: 500;">Total Reviews</div>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                    
                                    <!-- Recent Reviews -->
                                    ${
                                         businessData.reviews.recentReviews && businessData.reviews.recentReviews.length > 0
                                              ? `
                                    <div style="margin-top: 20px;">
                                        <h4 style="font-size: 16px; font-weight: 700; color: #2d3748; margin-bottom: 15px;">📄 Recent Reviews</h4>
                                        ${businessData.reviews.recentReviews
                                             .slice(0, 3)
                                             .map(
                                                  (review) => `
                                        <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 15px; margin-bottom: 12px;">
                                            <div style="display: flex; align-items: center; margin-bottom: 8px;">
                                                <span style="font-weight: 600; color: #2d3748; margin-right: 10px;">${review.author_name || 'Anonymous'}</span>
                                                <span style="color: #f6ad55;">
                                                    ${Array.from({ length: parseInt(review.rating) || 0 }, () => '⭐').join('')}
                                                </span>
                                            </div>
                                            <p style="font-size: 14px; color: #4a5568; line-height: 1.4; margin: 0;">
                                                ${(review.review_text || '').length > 150 ? (review.review_text || '').substring(0, 150) + '...' : review.review_text || 'No comment provided'}
                                            </p>
                                        </div>
                                        `
                                             )
                                             .join('')}
                                    </div>
                                    `
                                              : ''
                                    }
                                </div>
                            </div>
                            `
                                      : ''
                            }
                        </td>
                    </tr>
                    `
                              : `
                    <tr>
                        <td style="padding: 30px; text-align: center; color: #a0aec0; background-color: white;">
                            <div style="font-size: 24px; margin-bottom: 10px;">🏪</div>
                            <h3 style="color: #4a5568; margin-bottom: 10px;">Google Business Profile Not Connected</h3>
                            <p style="font-size: 14px; line-height: 1.5;">Connect your Google Business Profile to get local visibility insights and customer engagement data.</p>
                        </td>
                    </tr>
                    `
                    }
                    
                    <!-- Key Insights -->
                    <tr>
                        <td style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 25px;" class="mobile-padding">
                            <h3 style="font-size: 20px; font-weight: 700; margin: 0 0 15px 0;">📊 Key Insights & Summary</h3>
                            <p style="font-size: 15px; margin: 0 0 12px 0; opacity: 0.9; line-height: 1.6;">
                                ${
                                     analyticsData && consoleData && businessData
                                          ? `Your website had <strong>${formatNumber(analyticsData.current.sessions)} sessions</strong>, received <strong>${formatNumber(consoleData.current.clicks)} clicks</strong> from search results, and your business profile received <strong>${formatNumber(businessData.visibility.totalImpressions)} impressions</strong> in the last 30 days. ${
                                                 analyticsData.current.sessions > analyticsData.previous.sessions
                                                      ? 'Your overall performance is growing across all channels! 🎉'
                                                      : 'Focus on improving your content strategy and local SEO to boost performance across all platforms. 💪'
                                            }`
                                          : analyticsData && consoleData
                                            ? `Your website had <strong>${formatNumber(analyticsData.current.sessions)} sessions</strong> and received <strong>${formatNumber(consoleData.current.clicks)} clicks</strong> from search results in the last 30 days. ${
                                                   analyticsData.current.sessions > analyticsData.previous.sessions
                                                        ? 'Your online presence is growing! 📈'
                                                        : 'Consider optimizing your marketing and SEO efforts. 🎯'
                                              }`
                                            : analyticsData && businessData
                                              ? `Your website received <strong>${formatNumber(analyticsData.current.sessions)} sessions</strong> and your business profile had <strong>${formatNumber(businessData.visibility.totalImpressions)} impressions</strong>. ${
                                                     analyticsData.current.sessions > analyticsData.previous.sessions
                                                          ? 'Great momentum across web and local presence! 🚀'
                                                          : 'Focus on connecting online and local marketing strategies. 💪'
                                                }`
                                              : analyticsData
                                                ? `Your website received <strong>${formatNumber(analyticsData.current.sessions)} sessions</strong> in the last 30 days. ${analyticsData.current.sessions > analyticsData.previous.sessions ? 'Traffic is trending upward! 📈' : 'Consider optimizing your marketing efforts. 🎯'}`
                                                : consoleData && businessData
                                                  ? `Your website received <strong>${formatNumber(consoleData.current.clicks)} clicks</strong> from search and your business profile had <strong>${formatNumber(businessData.visibility.totalImpressions)} impressions</strong>. ${
                                                         consoleData.current.clicks > consoleData.previous.clicks
                                                              ? 'Strong performance in search and local visibility! 🔍'
                                                              : 'Focus on improving your search and local presence. 🎯'
                                                    }`
                                                  : consoleData
                                                    ? `Your website received <strong>${formatNumber(consoleData.current.clicks)} clicks</strong> from search results. ${consoleData.current.clicks > consoleData.previous.clicks ? 'Search performance is improving! 🔍' : 'Focus on improving your search rankings. 🎯'}`
                                                    : businessData
                                                      ? `Your business profile received <strong>${formatNumber(businessData.visibility.totalImpressions)} impressions</strong> and <strong>${formatNumber(businessData.engagement.websiteClicks + businessData.engagement.callClicks + businessData.engagement.directionRequests + businessData.engagement.messages)} customer actions</strong>. Great local presence! 🏪`
                                                      : 'Connect Google Analytics, Search Console, and Business Profile to get comprehensive insights about your website and local business performance.'
                                }
                            </p>
                            ${
                                 analyticsData && analyticsData.current.engagementRate > 0.5
                                      ? `<p style="font-size: 15px; margin: 0 0 12px 0; opacity: 0.9; line-height: 1.6;">Your engagement rate of <strong>${(analyticsData.current.engagementRate * 100).toFixed(1)}%</strong> shows that visitors are actively interacting with your content! 🎯</p>`
                                      : ''
                            }
                            ${
                                 businessData && businessData.reviews && businessData.reviews.averageRating > 4
                                      ? `<p style="font-size: 15px; margin: 0 0 12px 0; opacity: 0.9; line-height: 1.6;">Your business has an excellent average rating of <strong>${businessData.reviews.averageRating.toFixed(1)} stars</strong> from <strong>${formatNumber(businessData.reviews.totalReviews)} reviews</strong>! ⭐</p>`
                                      : ''
                            }
                            <p style="font-size: 15px; margin: 0; opacity: 0.9; line-height: 1.6;">
                                Keep monitoring these metrics regularly and continue optimizing your content for better performance. Every improvement counts! 🚀
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Support Section -->
                    <tr>
                        <td style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); color: white; padding: 25px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.1);" class="mobile-padding">
                            <h3 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">💬 Need Help or Have Questions?</h3>
                            <p style="font-size: 15px; margin: 0 0 15px 0; opacity: 0.9;">Our team is here to support your success. Reach out anytime!</p>
                            <a href="mailto:support@roispectrum.com" style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; letter-spacing: 0.3px; min-height: 44px; line-height: 1.4;">Contact Support</a>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
    <td style="background-color: #1a202c; color: #a0aec0; padding: 20px; text-align: center;" class="mobile-padding">
        <div style="max-width: 400px; margin: 0 auto;">
            <p style="margin: 8px 0; font-size: 14px; line-height: 1.5;">&copy; ${new Date().getFullYear()} <span style="color: white; font-weight: 700;">ROI Spectrum</span>. All rights reserved.</p>
            <p style="margin: 8px 0; font-size: 14px; line-height: 1.5;">This is an automated monthly progress report.</p>
            <p style="margin: 8px 0 15px 0; font-size: 14px; line-height: 1.5;">For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a></p>
            <p style="font-size: 14px; color: #a0aec0; max-width: 100%; margin: 15px auto 8px auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
        </div>
    </td>
</tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
     }
}

/**
 * Legacy function for backward compatibility (kept for fallback)
 * This function still sends individual emails but is deprecated
 */
export const sendMonthlyReport = async (to, subject, reportData) => {
     const emailObject = createMonthlyReportEmail(to, subject, reportData)

     const res = await resend.emails.send({
          from: emailObject.from,
          to: emailObject.to[0], // Convert back to string for single send
          subject: emailObject.subject,
          html: emailObject.html
     })

     return res
}
