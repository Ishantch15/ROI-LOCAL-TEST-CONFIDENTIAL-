// src/controllers/documentController.js
import httpError from '../util/httpError.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import { Document, DocumentType } from '../model/documentModel.js'
import Comment from '../model/commentModel.js'
import Project from '../model/projectModel.js'
import User from '../model/userModel.js'
import { sendDocumentSharedNotification, sendCommentCreatedNotification, sendCommentResolvedNotification } from '../util/documentNotifications.js'

export default {
     // ============================================
     // CREATE DOCUMENT
     // ============================================
     createDocument: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { title, content, documentTypeId, isAiGenerated, source } = req.body

               if (!title || !content || !documentTypeId) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               const project = await Project.findById(projectId)
               if (!project) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Project')), req, 404)
               }

               // Validate document type exists
               const documentType = await DocumentType.findById(documentTypeId)
               if (!documentType) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Document Type')), req, 404)
               }

               const document = await Document.create({
                    projectId,
                    title,
                    content,
                    documentTypeId,
                    isAiGenerated: isAiGenerated || false,
                    source: source || 'manual',
                    createdBy: req.authenticatedUser._id,
                    lastUpdatedBy: req.authenticatedUser._id,
                    status: 'draft'
               })
               await document.populate([
                    {
                         path: 'sharedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'lastUpdatedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'documentTypeId',
                         select: 'name'
                    }
               ])

               const data = {
                    _id: document._id,
                    projectId: document.projectId,
                    title: document.title,
                    status: document.status,
                    content: document.content,
                    createdBy: document.createdBy,
                    createdAt: document.createdAt,
                    updatedAt: document.updatedAt,
                    lastUpdatedBy: document.lastUpdatedBy,
                    documentTypeId: document.documentTypeId
               }

               return httpResponse(req, res, 201, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // GET PROJECT DOCUMENTS
     // ============================================
     getProjectDocuments: async (req, res, next) => {
          try {
               const { projectId } = req.params
               const { status } = req.query
               const query = { projectId }
               if (status) {
                    const statusArray = Array.isArray(status) ? status : [status]
                    const validStatuses = statusArray.filter((s) => ['draft', 'shared', 'finalized', 'uploaded'].includes(s))
                    if (validStatuses.length > 0) {
                         query.status = { $in: validStatuses }
                    }
               }
               const documents = await Document.find(query)
                    .select('-content')
                    .populate('createdBy', 'fullName email')
                    .populate('sharedBy', 'fullName email')
                    .populate('finalizedBy', 'fullName email')
                    .populate('lastUpdatedBy', 'fullName email')
                    .populate('documentTypeId', 'name')
                    .sort({ updatedAt: -1 })

               const commentCounts = await Comment.aggregate([
                    { $match: { documentId: { $in: documents.map((doc) => doc._id) } } },
                    { $group: { _id: '$documentId', count: { $sum: 1 } } }
               ])
               const commentCountMap = {}
               commentCounts.forEach((item) => {
                    commentCountMap[item._id.toString()] = item.count
               })
               const documentsWithCommentCount = documents.map((doc) => {
                    const docObj = doc.toObject()
                    docObj.commentCount = commentCountMap[doc._id.toString()] || 0
                    return docObj
               })
               return httpResponse(req, res, 200, responseMessage.SUCCESS, documentsWithCommentCount)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // GET SINGLE DOCUMENT
     // ============================================
     getDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params

               let document = await Document.findById(documentId)
                    .populate('createdBy', 'fullName email')
                    .populate('sharedBy', 'fullName email')
                    .populate('finalizedBy', 'fullName email')
                    .populate('projectId', 'name websiteUrl')
                    .populate('lastUpdatedBy', 'fullName email')
                    .populate('documentTypeId', 'name')

               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, document)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // UPDATE DOCUMENT
     // ============================================
     updateDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params
               const { title, content, documentTypeId } = req.body

               const document = await Document.findById(documentId)
                    .populate('createdBy', 'fullName email')
                    .populate('projectId', 'name websiteUrl')
                    .populate('lastUpdatedBy', 'fullName email')
                    .populate('documentTypeId', 'name')
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }
               if (document.status === 'finalized' || document.status === 'uploaded') {
                    return httpError(next, new Error(responseMessage.CANNOT_MODIFY_FINALIZED), req, 400)
               }

               // Validate document type if provided
               if (documentTypeId) {
                    const documentType = await DocumentType.findById(documentTypeId)
                    if (!documentType) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND('Document Type')), req, 404)
                    }
                    document.documentTypeId = documentTypeId
               }

               if (title) document.title = title
               if (content) document.content = content
               document.lastUpdatedBy = req.authenticatedUser._id
               await document.populate('lastUpdatedBy', 'fullName email')
               await document.populate('documentTypeId', 'name')

               await document.save()

               return httpResponse(req, res, 200, responseMessage.SUCCESS, document)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // SHARE DOCUMENT
     // ============================================
     shareDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params

               const document = await Document.findById(documentId).populate('projectId', 'name websiteUrl')
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }

               if (document.status !== 'draft') {
                    return httpError(next, new Error(responseMessage.DOCUMENT_ALREADY_SHARED), req, 400)
               }

               document.status = 'shared'
               document.sharedAt = new Date()
               document.sharedBy = req.authenticatedUser._id
               await document.save()

               // Send notification synchronously
               const { error } = await sendDocumentSharedNotification(document, req.authenticatedUser)
               if (error) {
                    // eslint-disable-next-line no-console
                    console.error('Notification failed:', error)
                    // Don't fail the request, just log
               }

               await document.populate([
                    {
                         path: 'sharedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'lastUpdatedBy',
                         select: 'fullName email'
                    }
               ])

               return httpResponse(req, res, 200, responseMessage.SUCCESS, document)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // FINALIZE DOCUMENT
     // ============================================
     finalizeDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params

               const document = await Document.findById(documentId).populate('projectId', 'name websiteUrl')
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }

               if (document.status === 'finalized') {
                    return httpError(next, new Error(responseMessage.DOCUMENT_ALREADY_FINALIZED), req, 400)
               }

               // Check unresolved comments
               const unresolvedCount = await Comment.countDocuments({
                    documentId,
                    resolved: false
               })

               if (unresolvedCount > 0) {
                    return httpError(next, new Error(responseMessage.UNRESOLVED_COMMENTS_EXIST(unresolvedCount)), req, 400)
               }

               document.status = 'finalized'
               document.finalizedAt = new Date()
               document.finalizedBy = req.authenticatedUser._id
               await document.save()

               await document.populate([
                    {
                         path: 'sharedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'lastUpdatedBy',
                         select: 'fullName email'
                    }
               ])
               return httpResponse(req, res, 200, responseMessage.SUCCESS, document)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // UPLOAD DOCUMENT
     // ============================================
     uploadDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params

               const document = await Document.findById(documentId).populate('projectId', 'name websiteUrl')
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }

               // Check if document is finalized
               if (document.status !== 'finalized') {
                    return httpError(next, new Error('Document must be finalized before it can be uploaded'), req, 400)
               }

               // Check if already uploaded
               if (document.status === 'uploaded') {
                    return httpError(next, new Error('Document is already uploaded'), req, 400)
               }

               document.status = 'uploaded'
               document.uploadedAt = new Date()
               document.uploadedBy = req.authenticatedUser._id
               await document.save()

               await document.populate([
                    {
                         path: 'sharedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'lastUpdatedBy',
                         select: 'fullName email'
                    },
                    {
                         path: 'uploadedBy',
                         select: 'fullName email'
                    }
               ])
               return httpResponse(req, res, 200, responseMessage.SUCCESS, document)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // DELETE DOCUMENT WITH ALL COMMENTS WITH TRANSACTION
     // ============================================

     deleteDocument: async (req, res, next) => {
          try {
               const { documentId } = req.params
               const document = await Document.findById(documentId)
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }
               // Start transaction
               const session = await Document.startSession()
               session.startTransaction()
               try {
                    // Delete comments associated with the document
                    await Comment.deleteMany({ documentId }, { session })
                    // Delete the document
                    await Document.findByIdAndDelete(documentId, { session })
                    // Commit transaction
                    await session.commitTransaction()
               } catch (error) {
                    // Abort transaction on error
                    await session.abortTransaction()
                    throw error
               } finally {
                    session.endSession()
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // CREATE COMMENT
     // ============================================
     createComment: async (req, res, next) => {
          try {
               const { documentId } = req.params
               const { text, mentions = [], selectedText } = req.body

               if (!text || !selectedText) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               const document = await Document.findById(documentId).populate('projectId')
               if (!document) {
                    return httpError(next, new Error(responseMessage.DOCUMENT_NOT_FOUND), req, 404)
               }

               if (document.status !== 'shared') {
                    if (document.status === 'draft') {
                         return httpError(next, new Error(responseMessage.CANNOT_COMMENT_ON_DRAFT), req, 403)
                    }
                    return httpError(next, new Error(responseMessage.CANNOT_COMMENT_ON_FINALIZED), req, 403)
               }

               // Validate mentions
               if (mentions.length > 0) {
                    // Validate mention structure
                    for (const mention of mentions) {
                         if (!mention.userId || !mention.fullName || mention.startIndex === undefined || !mention.length) {
                              return httpError(next, new Error(responseMessage.INVALID_MENTION_DATA), req, 400)
                         }

                         // Validate positions
                         if (mention.startIndex < 0 || mention.startIndex >= text.length) {
                              return httpError(next, new Error(responseMessage.INVALID_MENTION_POSITION), req, 400)
                         }

                         if (mention.startIndex + mention.length > text.length) {
                              return httpError(next, new Error(responseMessage.INVALID_MENTION_POSITION), req, 400)
                         }
                    }

                    // Check for overlapping mentions
                    const sorted = [...mentions].sort((a, b) => a.startIndex - b.startIndex)
                    for (let i = 0; i < sorted.length - 1; i++) {
                         const current = sorted[i]
                         const next = sorted[i + 1]
                         if (current.startIndex + current.length > next.startIndex) {
                              return httpError(next, new Error(responseMessage.OVERLAPPING_MENTIONS), req, 400)
                         }
                    }

                    // Verify mentioned users exist and are in project team
                    const mentionedUserIds = mentions.map((m) => m.userId)
                    const users = await User.find({ _id: { $in: mentionedUserIds } }).select('_id fullName email role')

                    if (users.length !== mentionedUserIds.length) {
                         return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
                    }

                    const project = document.projectId
                    const validUserIds = new Set(
                         [
                              project.manager?.user?.toString(),
                              project.teamLead?.user?.toString(),
                              project.executive?.user?.toString(),
                              ...users.filter((u) => u.role === 'admin').map((u) => u._id.toString())
                         ].filter(Boolean)
                    )

                    for (const mention of mentions) {
                         if (!validUserIds.has(mention.userId.toString())) {
                              return httpError(next, new Error(responseMessage.MENTIONED_USER_NOT_IN_PROJECT), req, 400)
                         }
                    }
               }

               const comment = await Comment.create({
                    documentId,
                    text,
                    mentions,
                    author: req.authenticatedUser._id,
                    selectedText
               })

               await comment.populate([
                    { path: 'author', select: 'fullName email' },
                    { path: 'mentions.userId', select: 'fullName email' }
               ])

               // Send notifications synchronously
               const { error } = await sendCommentCreatedNotification(comment, document, req.authenticatedUser)
               if (error) {
                    // eslint-disable-next-line no-console
                    console.error('Notification failed:', error)
               }

               // Format for frontend
               const data = {
                    id: comment._id.toString(),
                    text: comment.text,
                    author: {
                         _id: comment.author._id.toString(),
                         name: comment.author.fullName,
                         email: comment.author.email
                    },
                    mentions: comment.mentions.map((m) => ({
                         userId: m.userId._id.toString(),
                         fullName: m.fullName,
                         startIndex: m.startIndex,
                         length: m.length,
                         email: m.userId.email
                    })),
                    selectedText: comment.selectedText,
                    timestamp: comment.createdAt,
                    resolved: comment.resolved
               }

               return httpResponse(req, res, 201, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // GET DOCUMENT COMMENTS
     // ============================================
     getDocumentComments: async (req, res, next) => {
          try {
               const { documentId } = req.params
               const { includeResolved } = req.query

               const query = { documentId }
               if (includeResolved === 'false') {
                    query.resolved = false
               }

               const comments = await Comment.find(query)
                    .populate('author', 'fullName email')
                    .populate('mentions.userId', 'fullName email')
                    .populate('resolvedBy', 'fullName email')
                    .sort({ createdAt: -1 })

               const data = comments.map((comment) => ({
                    id: comment._id.toString(),
                    text: comment.text,
                    author: {
                         _id: comment.author._id.toString(),
                         name: comment.author.fullName,
                         email: comment.author.email
                    },
                    mentions: comment.mentions.map((m) => ({
                         userId: m.userId._id.toString(),
                         fullName: m.fullName,
                         startIndex: m.startIndex,
                         length: m.length,
                         email: m.userId.email
                    })),
                    selectedText: comment.selectedText,
                    timestamp: comment.createdAt,
                    resolved: comment.resolved,
                    resolvedAt: comment.resolvedAt,
                    resolvedBy: comment.resolvedBy
                         ? {
                                _id: comment.resolvedBy._id.toString(),
                                name: comment.resolvedBy.fullName
                           }
                         : null
               }))

               return httpResponse(req, res, 200, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // RESOLVE COMMENT
     // ============================================
     resolveComment: async (req, res, next) => {
          try {
               const { commentId } = req.params

               const comment = await Comment.findById(commentId).populate('author', 'fullName email')
               if (!comment) {
                    return httpError(next, new Error(responseMessage.COMMENT_NOT_FOUND), req, 404)
               }

               if (comment.resolved) {
                    return httpError(next, new Error(responseMessage.COMMENT_ALREADY_RESOLVED), req, 400)
               }

               comment.resolved = true
               comment.resolvedBy = req.authenticatedUser._id
               await comment.save()

               const document = await Document.findById(comment.documentId).select('title projectId')

               // Send notification synchronously
               const { error } = await sendCommentResolvedNotification(comment, document, req.authenticatedUser)
               if (error) {
                    // eslint-disable-next-line no-console
                    console.error('Notification failed:', error)
               }

               await comment.populate([
                    { path: 'resolvedBy', select: 'fullName email' },
                    { path: 'mentions.userId', select: 'fullName email' }
               ])

               const data = {
                    id: comment._id.toString(),
                    text: comment.text,
                    author: {
                         _id: comment.author._id.toString(),
                         name: comment.author.fullName,
                         email: comment.author.email
                    },
                    mentions: comment.mentions.map((m) => ({
                         userId: m.userId._id.toString(),
                         fullName: m.fullName,
                         startIndex: m.startIndex,
                         length: m.length
                    })),
                    selectedText: comment.selectedText,
                    timestamp: comment.createdAt,
                    resolved: comment.resolved,
                    resolvedAt: comment.resolvedAt,
                    resolvedBy: {
                         _id: comment.resolvedBy._id.toString(),
                         name: comment.resolvedBy.fullName
                    }
               }

               return httpResponse(req, res, 200, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // ============================================
     // DELETE COMMENT
     // ============================================
     deleteComment: async (req, res, next) => {
          try {
               const { commentId } = req.params

               const comment = await Comment.findById(commentId)
               if (!comment) {
                    return httpError(next, new Error(responseMessage.COMMENT_NOT_FOUND), req, 404)
               }

               await Comment.findByIdAndDelete(commentId)

               return httpResponse(req, res, 200, responseMessage.SUCCESS)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // Create document type
     createDocumentType: async (req, res, next) => {
          try {
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Document Type')), req, 400)
               }

               const existingDocumentTypes = await DocumentType.findOne({ name: name.trim() })

               if (existingDocumentTypes) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS(name)), req, 409)
               }

               const newDocumentType = new DocumentType({
                    name: name.trim()
               })

               await newDocumentType.save()

               return httpResponse(req, res, 201, responseMessage.SUCCESS, { newDocumentType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // Update document type
     updateDocumentType: async (req, res, next) => {
          try {
               const { id } = req.params
               const { name } = req.body

               if (!name || typeof name !== 'string') {
                    return httpError(next, new Error(responseMessage.INVALID_INPUT('Document Type')), req, 400)
               }

               // Check if document type exists
               const documentType = await DocumentType.findById(id)

               if (!documentType) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('Document Type')), req, 404)
               }

               // Check if the new name already exists (excluding current document)
               const existingDocumentType = await DocumentType.findOne({
                    name: name.trim(),
                    _id: { $ne: id }
               })

               if (existingDocumentType) {
                    return httpError(next, new Error(responseMessage.ALREADY_EXISTS(name)), req, 409)
               }

               // Update the document type
               documentType.name = name.trim()
               await documentType.save()

               return httpResponse(req, res, 200, responseMessage.UPDATE_SUCCESS, { documentType })
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     },

     // Delete Document Type
     // deleteDocumentType: async (req, res, next) => {
     //      try {
     //           const { id } = req.params

     //           // Check if document type exists
     //           const documentType = await DocumentType.findById(id)

     //           if (!documentType) {
     //                return httpError(next, new Error(responseMessage.NOT_FOUND), req, 404)
     //           }

     //           // Delete the document type
     //           await DocumentType.findByIdAndDelete(id)

     //           return httpResponse(req, res, 200, responseMessage.DELETE_SUCCESS, documentType)
     //      } catch (error) {
     //           return httpError(next, error, req, 500)
     //      }
     // },

     // Get all document type
     getAllDocumentTypes: async (req, res, next) => {
          try {
               const { search } = req.query
               const documentTypes = await DocumentType.find(search ? { name: new RegExp(search, 'i') } : {}).sort({ createdAt: -1 })

               return httpResponse(req, res, 200, responseMessage.SUCCESS, documentTypes)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
