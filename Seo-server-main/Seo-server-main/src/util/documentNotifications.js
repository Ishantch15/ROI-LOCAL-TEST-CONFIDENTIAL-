// src/util/documentNotifications.js
import User from '../model/userModel.js'
import Project from '../model/projectModel.js'
import config from '../config/config.js'
import { EmailService } from '../services/emailServices.js'
import { documentSharedTemplate, commentCreatedTemplate, commentResolvedTemplate } from '../views/documentEmailTemplates.js'
import pushNotificationService from '../services/pushNotificationService.js'
import notificationTypes from '../constant/notificationTypes.js'

// ============================================
// EMAIL SENDER WRAPPER
// ============================================
async function sendEmail(to, subject, html) {
     try {
          const emailFrom = config.RESEND_MAIL_FROM

          const result = await EmailService(emailFrom, to, subject, html)

          if (result.error) {
               return { error: result.error }
          }

          return { data: result.data || result, error: null }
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

// ============================================
// NOTIFICATION: DOCUMENT SHARED
// ============================================
export async function sendDocumentSharedNotification(document, sharedByUser) {
     try {
          const project = await Project.findById(document.projectId).populate('userId', 'fullName email role')

          const projectOwner = project.userId
          if (!projectOwner) {
               return {
                    error: {
                         message: 'Project owner not found',
                         statusCode: 404
                    }
               }
          }

          const documentUrl = `${config.CLIENT_URL}/projects/${project._id}/documents/${document._id}`

          const html = documentSharedTemplate({
               recipientName: projectOwner.fullName,
               sharedByName: sharedByUser.fullName,
               projectName: project.websiteUrl || 'Your Project',
               documentTitle: document.title,
               documentUrl
          })

          const subject = `New document ready for review: ${document.title}`

          const { error } = await sendEmail(projectOwner.email, subject, html)

          if (error) {
               return { error }
          }

          // Send push notification to project owner (only if role is 'user')
          if (projectOwner.role === 'user') {
               try {
                    await pushNotificationService.sendPushNotification(projectOwner, {
                         title: '📄 New Document Shared',
                         message: `${sharedByUser.fullName} shared "${document.title}"`,
                         data: {
                              type: notificationTypes.DOCUMENT,
                              entityId: document._id.toString(),
                              projectId: project._id.toString()
                         }
                    })
               } catch {
                    // Silent fail for push notifications
               }
          }

          return { error: null }
     } catch (error) {
          return {
               error: {
                    message: error.message,
                    statusCode: 500
               }
          }
     }
}

// ============================================
// NOTIFICATION: COMMENT CREATED
// ============================================
export async function sendCommentCreatedNotification(comment, document, commentAuthor) {
     try {
          const project = await Project.findById(document.projectId).select('name websiteUrl')

          // Notify: document creator + mentioned users (dedupe)
          const notifyUserIds = [document.createdBy.toString(), ...comment.mentions.map((m) => m.userId.toString())]

          const uniqueUserIds = [...new Set(notifyUserIds)]

          const usersToNotify = await User.find({
               _id: { $in: uniqueUserIds }
          }).select('fullName email')

          if (usersToNotify.length === 0) {
               return { error: null }
          }

          const documentUrl = `${config.CLIENT_URL}/projects/${project._id}/documents/${document._id}`
          const subject = `New comment on "${document.title}"`

          let hasError = false
          const errors = []

          for (const user of usersToNotify) {
               const html = commentCreatedTemplate({
                    recipientName: user.fullName,
                    commenterName: commentAuthor.fullName,
                    projectName: project.websiteUrl || 'Your Project',
                    documentTitle: document.title,
                    commentText: comment.text,
                    selectedText: comment.selectedText,
                    documentUrl,
                    commentId: comment._id
               })

               const { error } = await sendEmail(user.email, subject, html)

               if (error) {
                    hasError = true
                    errors.push({
                         email: user.email,
                         error: error.message
                    })
               }
          }

          if (hasError) {
               return {
                    error: {
                         message: 'Some notifications failed to send',
                         statusCode: 500,
                         details: errors
                    }
               }
          }

          return { error: null }
     } catch (error) {
          return {
               error: {
                    message: error.message,
                    statusCode: 500
               }
          }
     }
}

// ============================================
// NOTIFICATION: COMMENT RESOLVED
// ============================================
export async function sendCommentResolvedNotification(comment, document, resolvedByUser) {
     try {
          const commentAuthor = comment.author

          if (!commentAuthor) {
               return {
                    error: {
                         message: 'Comment author not found',
                         statusCode: 404
                    }
               }
          }

          const documentUrl = `${config.CLIENT_URL}/projects/${document.projectId}/documents/${document._id}`

          const html = commentResolvedTemplate({
               recipientName: commentAuthor.fullName,
               resolvedByName: resolvedByUser.fullName,
               documentTitle: document.title,
               documentUrl,
               commentId: comment._id
          })

          const subject = `Your comment on "${document.title}" was resolved`

          const { error } = await sendEmail(commentAuthor.email, subject, html)

          if (error) {
               return { error }
          }

          // Send push notification to comment author (only if role is 'user')
          if (commentAuthor.role === 'user') {
               try {
                    await pushNotificationService.sendPushNotification(commentAuthor, {
                         title: '✅ Comment Resolved',
                         message: `${resolvedByUser.fullName} resolved your comment on "${document.title}"`,
                         data: {
                              type: notificationTypes.DOCUMENT,
                              entityId: document._id.toString(),
                              projectId: document.projectId.toString()
                         }
                    })
               } catch {
                    // Silent fail for push notifications
               }
          }

          return { error: null }
     } catch (error) {
          return {
               error: {
                    message: error.message,
                    statusCode: 500
               }
          }
     }
}
