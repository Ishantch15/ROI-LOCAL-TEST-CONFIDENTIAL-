import config from '../config/config.js'
import { EmailService } from '../services/emailServices.js'

const sendReminderEmail = async (recipient, raiseRequest) => {
     const subject = `Reminder: You have a pending request - ${raiseRequest.raiseRequestTypeId?.name || 'Raise Request'}`

     const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Raise Request Reminder</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f7f7f7;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%);
      color: white;
      text-align: center;
      padding: 30px 20px;
    }
    .header img {
      max-width: 180px;
      height: auto;
      margin: 0 auto 15px auto;
      display: block;
    }
    .header h1 {
      color: white;
      font-size: 24px;
      margin: 0;
    }
    .content {
      padding: 30px 20px;
    }
    .content p {
      font-size: 16px;
      color: #666666;
      line-height: 1.5;
      margin: 10px 0;
    }
    .reminder-box {
      background: linear-gradient(135deg, #fff5f0 0%, #ffe8dc 100%);
      border: 2px solid #ec5629;
      border-radius: 12px;
      padding: 20px;
      margin: 25px 0;
    }
    .reminder-box h2 {
      color: #ec5629;
      font-size: 18px;
      margin: 0 0 15px 0;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f0d5c8;
      font-size: 14px;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      color: #999;
      font-weight: bold;
    }
    .detail-value {
      color: #333;
      text-align: right;
      max-width: 60%;
    }
    .deadline-badge {
      display: inline-block;
      background-color: #ec5629;
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: bold;
    }
    .footer {
      background-color: #2c3e50;
      color: #a0aec0;
      text-align: center;
      font-size: 12px;
      padding: 20px;
      line-height: 1.5;
    }
    .footer p {
      margin: 8px 0;
    }
    .footer a {
      color: #ec5629;
      text-decoration: none;
    }
    .footer strong {
      color: white;
    }
    @media (max-width: 600px) {
      .header { padding: 25px 15px; }
      .header h1 { font-size: 22px; }
      .content { padding: 25px 15px; }
      .content p { font-size: 15px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="ROI Spectrum Logo" />
      <h1>🔔 Request Reminder</h1>
    </div>
    <div class="content">
      <p>Hi <strong>${recipient.fullName}</strong>,</p>
      <p>This is a reminder that you have a pending raise request that requires your attention.</p>
      
      <div class="reminder-box">
        <h2>Request Details</h2>
        <div class="detail-row">
          <span class="detail-label">Request Type</span>
          <span class="detail-value">${raiseRequest.raiseRequestTypeId?.name || 'N/A'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">From</span>
          <span class="detail-value">${raiseRequest.requester?.fullName || 'N/A'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Project</span>
          <span class="detail-value">${raiseRequest.projectId?.websiteUrl || 'N/A'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Description</span>
          <span class="detail-value">${raiseRequest.description || 'N/A'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Deadline</span>
          <span class="detail-value">
            <span class="deadline-badge">${new Date(raiseRequest.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </span>
        </div>
      </div>

      <p>Please log in to your dashboard and take action on this request before the deadline.</p>
      <p>If you have already addressed this request, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
      <p>This is an automated email. Please do not reply.</p>
      <p>For support: <a href="mailto:support@roispectrum.com">support@roispectrum.com</a></p>
      <p style="font-size: 14px; margin-top: 15px; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by <a href="https://xstrategyservices.com/" style="color: #f97316; font-weight: 600;">X-Strategy Services LLP</a>.</p>
    </div>
  </div>
</body>
</html>`

     return await EmailService(config.RESEND_MAIL_FROM || 'noreply@roispectrum.com', recipient.email, subject, html)
}

export default { sendReminderEmail }
