import { Resend } from 'resend'
import config from '../config/config.js'

const resend = new Resend(config.RESEND_API_KEY)

const sendEmaiVerification = async (to, subject, otp) => {
     const res = await resend.emails.send({
          from: config.RESEND_MAIL_FROM || 'noreply@roispectrum.com',
          to: to,
          subject: subject,
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Verification - OTP</title>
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
      text-align: center;
      padding: 30px 20px;
    }
    .content p {
      font-size: 16px;
      color: #666666;
      line-height: 1.5;
      margin: 10px 0;
    }
    .otp-box {
      background: linear-gradient(135deg, #fff5f0 0%, #ffe8dc 100%);
      border: 2px solid #ec5629;
      border-radius: 12px;
      padding: 20px;
      margin: 25px 0;
    }
    .otp-code {
      font-size: 32px;
      color: #ec5629;
      font-weight: bold;
      letter-spacing: 8px;
      margin: 10px 0;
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
    /* Responsive styling */
    @media (max-width: 600px) {
      .header {
        padding: 25px 15px;
      }
      .header h1 {
        font-size: 22px;
      }
      .content {
        padding: 25px 15px;
      }
      .content p {
        font-size: 15px;
      }
      .otp-code {
        font-size: 28px;
        letter-spacing: 6px;
      }
    }
    @media (max-width: 400px) {
      .header {
        padding: 20px 10px;
      }
      .header h1 {
        font-size: 20px;
      }
      .content {
        padding: 20px 10px;
      }
      .content p {
        font-size: 14px;
      }
      .otp-code {
        font-size: 24px;
        letter-spacing: 4px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" />
      <h1>Email Verification</h1>
    </div>
    <div class="content">
      <p>Hi there,</p>
      <p>Your One-Time Password (OTP) for email verification is:</p>
      <div class="otp-box">
        <div class="otp-code">${otp}</div>
      </div>
      <p>Please enter this code to verify your email address. This code will expire in <strong>10 minutes</strong>.</p>
      <p>If you did not request this, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
      <p>This is an automated email. Please do not reply.</p>
      <p>For support: <a href="mailto:support@roispectrum.com">support@roispectrum.com</a></p>
      <p style="font-size: 14px; margin-top: 15px; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by <a href="https://xstrategyservices.com/" style="color: #f97316; font-weight: 600;">X-Strategy Services LLP</a>.</p>
    </div>
  </div>
</body>
</html>
`
     })
     return res
}

export { sendEmaiVerification }
