import mongoose, { Schema } from 'mongoose'

const DocumentSchema = new Schema(
     {
          projectId: {
               type: Schema.Types.ObjectId,
               ref: 'Project',
               required: true,
               index: true
          },
          title: {
               type: String,
               required: true,
               trim: true
          },
          content: {
               type: Schema.Types.Mixed,
               required: true,
               default: [
                    {
                         type: 'paragraph',
                         children: [{ text: '' }]
                    }
               ]
          },
          status: {
               type: String,
               enum: ['draft', 'shared', 'finalized', 'uploaded'],
               default: 'draft',
               required: true,
               index: true
          },
          sharedAt: {
               type: Date
          },
          sharedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User'
          },
          finalizedAt: {
               type: Date
          },
          finalizedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User'
          },
          uploadedAt: {
               type: Date
          },
          uploadedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User'
          },
          createdBy: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          lastUpdatedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User'
          },
          documentTypeId: {
               type: Schema.Types.ObjectId,
               ref: 'DocumentType',
               required: true
          },
          isAiGenerated: {
               type: Boolean,
               default: false
          },
          source: {
               type: String,
               enum: ['manual', 'reddit', 'sitemap'],
               default: 'manual'
          }
     },
     {
          timestamps: true
     }
)

// Indexes
DocumentSchema.index({ projectId: 1, status: 1, createdAt: -1 })
DocumentSchema.index({ createdBy: 1, createdAt: -1 })
DocumentSchema.index({ status: 1, projectId: 1 })

const Document = mongoose.model('Document', DocumentSchema)

// Document Type Schema
const documentTypeSchema = new Schema(
     {
          name: {
               type: String,
               required: true,
               unique: true
          }
     },
     { timestamps: true }
)

const DocumentType = mongoose.model('DocumentType', documentTypeSchema)

export { Document, DocumentType }
