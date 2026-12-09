// src/views/documentEmailTemplates.js

import config from '../config/config.js'

const getBaseTemplate = (content, headerTitle) => {
     return `
<!DOCTYPE html>
<html lang="en">
<head>
     <meta charset="UTF-8">
     <meta name="viewport" content="width=device-width, initial-scale=1.0">
     <title>${headerTitle}</title>
     <style>
          body {
               font-family: Arial, sans-serif;
               line-height: 1.6;
               color: #333;
               margin: 0;
               padding: 0;
          }
          .container {
               max-width: 600px;
               margin: 0 auto;
               padding: 20px;
          }
          .header {
               background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%);
               padding: 30px;
               text-align: center;
          }
          .header img {
               max-width: 180px;
               height: auto;
               margin: 0 auto 15px auto;
               display: block;
          }
          .header h1 {
               color: white;
               margin: 0;
               font-size: 24px;
          }
          .content {
               background-color: #f9f9f9;
               padding: 20px;
               border-radius: 4px;
          }
          .greeting {
               margin-top: 0;
          }
          .message {
               margin-bottom: 15px;
          }
          .highlight-box {
               background-color: white;
               padding: 15px;
               border-radius: 4px;
               margin-top: 20px;
               border: 1px solid #eee;
          }
          .highlight-box p {
               margin: 8px 0;
          }
          .highlight-box strong,
          .label {
               font-weight: bold;
               color: #666;
          }
          .comment-box {
               background-color: white;
               border: 1px solid #eee;
               border-radius: 4px;
               padding: 15px;
               margin: 20px 0;
          }
          .comment-text {
               color: #333;
               margin: 10px 0;
          }
          .selected-text {
               background-color: #f0f0f0;
               padding: 12px;
               border-left: 3px solid #ec5629;
               margin: 15px 0;
               font-style: italic;
               color: #666;
          }
          .button {
               display: inline-block;
               background: linear-gradient(180deg, #ec5629 0%, #ad2c05 100%);
               color: white;
               text-decoration: none;
               padding: 12px 24px;
               border-radius: 4px;
               font-weight: bold;
          }
          .button-container {
               text-align: center;
               margin-top: 20px;
          }
          .footer {
               background-color: #2c3e50;
               padding: 20px;
               text-align: center;
               font-size: 12px;
               color: white;
               margin-top: 20px;
          }
          .footer p {
               margin: 0 0 10px 0;
          }
          .footer a {
               color: #ec5629;
               text-decoration: none;
          }
          .footer .company-info {
               font-size: 14px;
               color: #a0aec0;
               max-width: 100%;
               margin: 15px auto 0 auto;
               line-height: 1.6;
          }
          .footer .company-info a {
               color: #f97316;
               font-weight: 600;
          }
          .metadata {
               font-size: 14px;
               color: #666;
               margin-top: 15px;
          }
          .success-box {
               background-color: #f0fdf4;
               border-left: 4px solid #22c55e;
               padding: 15px;
               border-radius: 4px;
               margin: 20px 0;
          }
          .success-box p {
               color: #166534;
               margin: 0;
          }
     </style>
</head>
<body>
     <div class="container">
          <div class="header">
               <img src="${config.LOGO_URL_WITH_WHITE_TEXT}" alt="Logo" />
               <h1>${headerTitle}</h1>
          </div>
          ${content}
          <div class="footer">
               <p>© ${new Date().getFullYear()} <strong>ROI Spectrum</strong>. All rights reserved.</p>
               <p style="color: #a0aec0;">This is an automated message. Please do not reply to this email.</p>
               <p style="color: #a0aec0;">For support: <a href="mailto:support@roispectrum.com">support@roispectrum.com</a></p>
               <p class="company-info">ROI Spectrum, developed and owned by X-Strategy Services LLP, is a proprietary platform for delivering and managing client's Organic Growth Campaigns. All billing and payments are securely handled by <a href="https://xstrategyservices.com/">X-Strategy Services LLP</a>.</p>
          </div>
     </div>
</body>
</html>
     `
}

// ============================================
// TEMPLATE 1: DOCUMENT SHARED
// ============================================
export const documentSharedTemplate = (data) => {
     const { recipientName, sharedByName, projectName, documentTitle, documentUrl } = data

     const content = `
          <div class="content">
               <p class="greeting">Hello ${recipientName},</p>
               
               <p class="message">
                    <strong>${sharedByName}</strong> has shared a document with you for review.
               </p>

               <div class="highlight-box">
                    <p><span class="label">Document:</span> ${documentTitle}</p>
                    <p><span class="label">Project:</span> ${projectName}</p>
               </div>

               <p class="message">
                    Please review the document and add comments on any sections that need changes. 
                    You can highlight specific text and add your feedback directly.
               </p>

               <div class="button-container">
                    <a href="${documentUrl}" class="button">View Document</a>
               </div>
          </div>
     `

     return getBaseTemplate(content, 'Document Shared')
}

// ============================================
// TEMPLATE 2: COMMENT CREATED
// ============================================
export const commentCreatedTemplate = (data) => {
     const { recipientName, commenterName, projectName, documentTitle, commentText, selectedText, documentUrl, commentId } = data

     const commentUrl = `${documentUrl}#comment-${commentId}`

     const content = `
          <div class="content">
               <p class="greeting">Hello ${recipientName},</p>
               
               <p class="message">
                    <strong>${commenterName}</strong> added a comment on <strong>"${documentTitle}"</strong>.
               </p>

               ${
                    selectedText
                         ? `
               <div class="selected-text">
                    <strong>On this text:</strong><br>
                    "${selectedText}"
               </div>
               `
                         : ''
               }

               <div class="comment-box">
                    <div style="font-weight: bold; color: #333; margin-bottom: 10px;">
                         ${commenterName}'s Comment:
                    </div>
                    <div class="comment-text">
                         ${commentText}
                    </div>
                    <div class="metadata">
                         <span class="label">Project:</span> ${projectName} • <span class="label">Document:</span> ${documentTitle}
                    </div>
               </div>

               <div class="button-container">
                    <a href="${commentUrl}" class="button">View Comment</a>
               </div>
          </div>
     `

     return getBaseTemplate(content, 'New Comment')
}

// ============================================
// TEMPLATE 3: COMMENT RESOLVED
// ============================================
export const commentResolvedTemplate = (data) => {
     const { recipientName, resolvedByName, documentTitle, documentUrl, commentId } = data

     const commentUrl = `${documentUrl}#comment-${commentId}`

     const content = `
          <div class="content">
               <p class="greeting">Hello ${recipientName},</p>
               
               <p class="message">
                    <strong>${resolvedByName}</strong> has resolved your comment on <strong>"${documentTitle}"</strong>.
               </p>

               <div class="success-box">
                    <p>
                         ✓ Your feedback has been addressed and the comment is now marked as resolved.
                    </p>
               </div>

               <p class="message">
                    The team has reviewed your comment and taken the necessary action. You can view the document to see any changes made.
               </p>

               <div class="button-container">
                    <a href="${commentUrl}" class="button">View Document</a>
               </div>

               <p class="message" style="font-size: 14px; color: #666; margin-top: 20px;">
                    If you have additional feedback, feel free to add a new comment.
               </p>
          </div>
     `

     return getBaseTemplate(content, 'Comment Resolved')
}
