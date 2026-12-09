import config from '../config/config.js'

const subscriptionMailTemplates = {
     twoDaysToExpire: (userName, websiteUrl, expiryDate) => ({
          subject: 'Subscription Expiring Soon - Action Required',
          html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
                   <div style="background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <!-- Header -->
                        <div style="text-align: center; margin-bottom: 30px;">
                             <img src="${config.LOGO_URL}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
                             <h1 style="color: #2c3e50; margin: 0; font-size: 28px; font-weight: bold;">ROI Spectrum</h1>
                        </div>
                        
                        <!-- Main Content -->
                        <div style="border-top: 3px solid #ec5629; padding-top: 25px;">
                             <h2 style="color: #ec5629; margin-bottom: 20px; font-size: 24px;">⚠️ Subscription Expiring in 2 Days</h2>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #2c3e50;">
                                  Dear <strong>${userName}</strong>,
                             </p>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px; color: #2c3e50;">
                                  This is a friendly reminder that your SEO subscription for <strong style="color: #3498db;">${websiteUrl}</strong> will expire in <strong style="color: #ec5629;">2 days</strong>.
                             </p>
                             
                             <!-- Alert Box -->
                             <div style="background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); border-left: 4px solid #ec5629; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <div style="display: flex; align-items: flex-start;">
                                       <div style="font-size: 20px; margin-right: 12px;">⏰</div>
                                       <div>
                                            <p style="margin: 0 0 10px 0; color: #b7950b; font-weight: bold; font-size: 16px;">
                                                 Renewal Reminder
                                            </p>
                                            <p style="margin: 0; color: #935116; font-size: 14px; line-height: 1.4;">
                                                 To ensure uninterrupted SEO services and maintain your website's search rankings, please renew your subscription before it expires.
                                            </p>
                                       </div>
                                  </div>
                             </div>
                             
                             <!-- Project Details -->
                             <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Subscription Details:</h3>
                                  <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Website:</span>
                                       <span style="color: #3498db; font-weight: bold;">${websiteUrl}</span>
                                  </div>
                                  <div style="display: flex; align-items: center;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Expiry Date:</span>
                                       <span style="color: #ec5629; font-weight: bold;">${expiryDate}</span>
                                  </div>
                             </div>
                             
                             <!-- Action Buttons -->
                             <div style="text-align: center; margin: 35px 0;">
                                  <a href="mailto:support@roispectrum.com?subject=Subscription Renewal - ${websiteUrl}" 
                                     style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); 
                                            color: white; 
                                            padding: 14px 28px; 
                                            text-decoration: none; 
                                            border-radius: 8px; 
                                            display: inline-block; 
                                            font-weight: bold;
                                            box-shadow: 0 2px 4px rgba(236,86,41,0.3);">
                                       📧 Contact Support
                                  </a>
                             </div>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 30px; line-height: 1.6;">
                                  We value your business and want to ensure your SEO campaigns continue without interruption. Please reach out to us at your earliest convenience.
                             </p>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 20px;">
                                  Best regards,<br>
                                  <strong style="color: #3498db;">The ROI Spectrum Team</strong>
                             </p>
                        </div>
                   </div>
                   
                   <!-- Footer -->
                   <div style="text-align: center; margin-top: 30px; padding: 20px; color: #7f8c8d; font-size: 12px; line-height: 1.5;">
                        <p style="margin: 0 0 10px 0;">
                             © 2025 <strong style="color: #2c3e50;">ROI Spectrum</strong>. All rights reserved.
                        </p>
                        <p style="margin: 0 0 10px 0;">
                             This is an automated subscription notification.
                        </p>
                        <p style="margin: 0 0 15px 0;">
                             For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a>
                        </p>
                        <p style="font-size: 14px; color: #7f8c8d; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                   </div>
              </div>
         `
     }),

     oneDayToExpire: (userName, websiteUrl, expiryDate) => ({
          subject: 'URGENT: Subscription Expires Tomorrow',
          html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
                   <div style="background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <!-- Header -->
                        <div style="text-align: center; margin-bottom: 30px;">
                             <img src="${config.LOGO_URL}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
                             <h1 style="color: #2c3e50; margin: 0; font-size: 28px; font-weight: bold;">ROI Spectrum</h1>
                        </div>
                        
                        <!-- Main Content -->
                        <div style="border-top: 3px solid #ec5629; padding-top: 25px;">
                             <h2 style="color: #ec5629; margin-bottom: 20px; font-size: 24px;">🚨 URGENT: Subscription Expires Tomorrow</h2>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #2c3e50;">
                                  Dear <strong>${userName}</strong>,
                             </p>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px; color: #2c3e50;">
                                  <strong style="color: #ec5629;">URGENT NOTICE:</strong> Your SEO subscription for <strong style="color: #3498db;">${websiteUrl}</strong> will expire <strong style="color: #ec5629;">tomorrow</strong>.
                             </p>
                             
                             <!-- Alert Box -->
                             <div style="background: linear-gradient(135deg, #fdf2e9 0%, #fdebd0 100%); border-left: 4px solid #ec5629; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <div style="display: flex; align-items: flex-start;">
                                       <div style="font-size: 20px; margin-right: 12px;">⚡</div>
                                       <div>
                                            <p style="margin: 0 0 10px 0; color: #a04000; font-weight: bold; font-size: 16px;">
                                                 Immediate Action Required
                                            </p>
                                            <p style="margin: 0; color: #b7472a; font-size: 14px; line-height: 1.4;">
                                                 To prevent service interruption and potential impact on your search rankings, please contact us immediately to renew your subscription.
                                            </p>
                                       </div>
                                  </div>
                             </div>
                             
                             <!-- Project Details -->
                             <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Expiring Subscription Details:</h3>
                                  <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Website:</span>
                                       <span style="color: #3498db; font-weight: bold;">${websiteUrl}</span>
                                  </div>
                                  <div style="display: flex; align-items: center;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Expiry Date:</span>
                                       <span style="color: #ec5629; font-weight: bold;">${expiryDate}</span>
                                  </div>
                             </div>
                             
                             <!-- Action Buttons -->
                             <div style="text-align: center; margin: 35px 0;">
                                  <a href="mailto:support@roispectrum.com?subject=URGENT: Subscription Renewal - ${websiteUrl}" 
                                     style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); 
                                            color: white; 
                                            padding: 14px 28px; 
                                            text-decoration: none; 
                                            border-radius: 8px; 
                                            display: inline-block; 
                                            font-weight: bold;
                                            box-shadow: 0 2px 4px rgba(236,86,41,0.3);">
                                       📧 Email Support Now
                                  </a>
                             </div>
                             
                             <!-- Important Note -->
                             <div style="background-color: #ffebcd; border: 1px solid #ffa500; padding: 18px; border-radius: 8px; margin: 25px 0;">
                                  <p style="margin: 0; color: #8b4513; font-size: 14px; line-height: 1.5;">
                                       <strong>Time-Sensitive:</strong> Service suspension tomorrow may negatively impact your website's search engine performance and rankings. Act now to maintain continuous SEO optimization.
                                  </p>
                             </div>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 30px; line-height: 1.6;">
                                  Don't let your SEO progress come to a halt. Our team is standing by to assist with your renewal process.
                             </p>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 20px;">
                                  Urgently yours,<br>
                                  <strong style="color: #3498db;">The ROI Spectrum Team</strong>
                             </p>
                        </div>
                   </div>
                   
                   <!-- Footer -->
                   <div style="text-align: center; margin-top: 30px; padding: 20px; color: #7f8c8d; font-size: 12px; line-height: 1.5;">
                        <p style="margin: 0 0 10px 0;">
                             © 2025 <strong style="color: #2c3e50;">ROI Spectrum</strong>. All rights reserved.
                        </p>
                        <p style="margin: 0 0 10px 0;">
                             This is an automated subscription notification.
                        </p>
                        <p style="margin: 0 0 15px 0;">
                             For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a>
                        </p>
                        <p style="font-size: 14px; color: #7f8c8d; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                   </div>
              </div>
         `
     }),

     expired: (userName, websiteUrl, expiryDate) => ({
          subject: 'Subscription Expired - Immediate Renewal Required',
          html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
                   <div style="background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <!-- Header -->
                        <div style="text-align: center; margin-bottom: 30px;">
                             <img src="${config.LOGO_URL}" alt="Logo" style="max-width: 180px; height: auto; margin: 0 auto 20px auto; display: block;" />
                             <h1 style="color: #2c3e50; margin: 0; font-size: 28px; font-weight: bold;">ROI Spectrum</h1>
                        </div>
                        
                        <!-- Main Content -->
                        <div style="border-top: 3px solid #ec5629; padding-top: 25px;">
                             <h2 style="color: #ec5629; margin-bottom: 20px; font-size: 24px;">🚨 Subscription Expired</h2>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #2c3e50;">
                                  Dear <strong>${userName}</strong>,
                             </p>
                             
                             <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px; color: #2c3e50;">
                                  We're writing to inform you that your SEO subscription for <strong style="color: #3498db;">${websiteUrl}</strong> has expired and requires immediate renewal to continue our services.
                             </p>
                             
                             <!-- Alert Box -->
                             <div style="background: linear-gradient(135deg, #ffebee 0%, #fce4ec 100%); border-left: 4px solid #ec5629; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <div style="display: flex; align-items: flex-start;">
                                       <div style="font-size: 20px; margin-right: 12px;">⚠️</div>
                                       <div>
                                            <p style="margin: 0 0 10px 0; color: #c62828; font-weight: bold; font-size: 16px;">
                                                 Service Suspension Notice
                                            </p>
                                            <p style="margin: 0; color: #d32f2f; font-size: 14px; line-height: 1.4;">
                                                 Your SEO services have been temporarily suspended due to subscription expiry. To avoid any negative impact on your website's search rankings, please renew immediately.
                                            </p>
                                       </div>
                                  </div>
                             </div>
                             
                             <!-- Project Details -->
                             <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                  <h3 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">Expired Subscription Details:</h3>
                                  <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Website:</span>
                                       <span style="color: #3498db; font-weight: bold;">${websiteUrl}</span>
                                  </div>
                                  <div style="display: flex; align-items: center;">
                                       <span style="color: #7f8c8d; font-weight: bold; min-width: 120px;">Expired On:</span>
                                       <span style="color: #ec5629; font-weight: bold;">${expiryDate}</span>
                                  </div>
                             </div>
                             
                             <!-- Next Steps -->
                             <div style="margin: 30px 0;">
                                  <h3 style="color: #2c3e50; margin-bottom: 15px; font-size: 18px;">What You Need to Do:</h3>
                                  <ul style="color: #2c3e50; line-height: 1.6; padding-left: 20px;">
                                       <li style="margin-bottom: 8px;">Contact our support team immediately to discuss renewal options</li>
                                       <li style="margin-bottom: 8px;">Choose your preferred payment method and billing cycle</li>
                                       <li style="margin-bottom: 8px;">Complete the payment to reactivate your services</li>
                                  </ul>
                             </div>
                             
                             <!-- Action Buttons -->
                             <div style="text-align: center; margin: 35px 0;">
                                  <a href="mailto:support@roispectrum.com?subject=Subscription Renewal - ${websiteUrl}" 
                                     style="background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%); 
                                            color: white; 
                                            padding: 14px 28px; 
                                            text-decoration: none; 
                                            border-radius: 8px; 
                                            display: inline-block; 
                                            font-weight: bold;
                                            box-shadow: 0 2px 4px rgba(236,86,41,0.3);">
                                       📧 Email Support
                                  </a>
                             </div>
                             
                             <!-- Important Note -->
                             <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 18px; border-radius: 8px; margin: 25px 0;">
                                  <p style="margin: 0; color: #856404; font-size: 14px; line-height: 1.5;">
                                       <strong>Important:</strong> Delayed renewal may affect your website's search engine rankings and organic traffic. Our team is ready to assist you with a smooth renewal process.
                                  </p>
                             </div>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 30px; line-height: 1.6;">
                                  Thank you for your understanding. We look forward to continuing our partnership and helping your website achieve its SEO goals.
                             </p>
                             
                             <p style="font-size: 15px; color: #2c3e50; margin-top: 20px;">
                                  Best regards,<br>
                                  <strong style="color: #3498db;">The ROI Spectrum Team</strong>
                             </p>
                        </div>
                   </div>
                   
                   <!-- Footer -->
                   <div style="text-align: center; margin-top: 30px; padding: 20px; color: #7f8c8d; font-size: 12px; line-height: 1.5;">
                        <p style="margin: 0 0 10px 0;">
                             © 2025 <strong style="color: #2c3e50;">ROI Spectrum</strong>. All rights reserved.
                        </p>
                        <p style="margin: 0 0 10px 0;">
                             This is an automated subscription notification.
                        </p>
                        <p style="margin: 0 0 15px 0;">
                             For support: <a href="mailto:support@roispectrum.com" style="color: #ec5629; text-decoration: none;">support@roispectrum.com</a>
                        </p>
                        <p style="font-size: 14px; color: #7f8c8d; max-width: 100%; margin: 15px auto 0 auto; line-height: 1.6;">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by  <a style="color: #f97316; font-weight: 600; text-decoration: none;" href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
                   </div>
              </div>
         `
     })
}

export default subscriptionMailTemplates
