import mongoose, { Schema } from 'mongoose'

const CommentSchema = new Schema(
     {
          documentId: {
               type: Schema.Types.ObjectId,
               ref: 'Document',
               required: true,
               index: true
          },
          text: {
               type: String,
               required: true
               // Now stores CLEAN text: "Great work @John please fix"
          },
          mentions: [
               {
                    userId: {
                         type: Schema.Types.ObjectId,
                         ref: 'User',
                         required: true
                    },
                    fullName: {
                         type: String,
                         required: true
                    },
                    startIndex: {
                         type: Number,
                         required: true,
                         min: 0
                    },
                    length: {
                         type: Number,
                         required: true,
                         min: 1
                    }
               }
          ],
          author: {
               type: Schema.Types.ObjectId,
               ref: 'User',
               required: true
          },
          selectedText: {
               type: String,
               required: true
          },
          resolved: {
               type: Boolean,
               default: false,
               index: true
          },
          resolvedAt: {
               type: Date
          },
          resolvedBy: {
               type: Schema.Types.ObjectId,
               ref: 'User'
          }
     },
     {
          timestamps: true
     }
)

// Indexes
CommentSchema.index({ documentId: 1, resolved: 1, createdAt: -1 })
CommentSchema.index({ author: 1 })
CommentSchema.index({ 'mentions.userId': 1 }) // Can query by mentioned user

// Text search index (optional but recommended)
CommentSchema.index({ text: 'text' }) // Full-text search

CommentSchema.pre('save', function (next) {
     if (this.isModified('resolved') && this.resolved && !this.resolvedAt) {
          this.resolvedAt = new Date()
     }
     next()
})

const Comment = mongoose.model('Comment', CommentSchema)

export default Comment
