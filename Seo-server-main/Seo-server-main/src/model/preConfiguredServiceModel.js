import { Schema, model } from 'mongoose'

// Define nested schemas without _id
const selectedItemSchema = new Schema(
     {
          item: {
               type: Schema.Types.ObjectId,
               ref: 'ActivityServiceItem',
               required: true
          },
          quantity: {
               type: Number,
               required: true,
               min: 1,
               default: 1
          }
     },
     { _id: false }
)

const subCategorySchema = new Schema(
     {
          subCategory: {
               type: Schema.Types.ObjectId,
               ref: 'SubCategory'
          },
          selectedItems: [selectedItemSchema]
     },
     { _id: false }
)

const activityCategorySchema = new Schema(
     {
          category: {
               type: Schema.Types.ObjectId,
               ref: 'Category'
          },
          subCategories: [subCategorySchema]
     },
     { _id: false }
)

const selectedServiceSchema = new Schema(
     {
          service: {
               type: Schema.Types.ObjectId,
               ref: 'Service',
               required: true
          },
          defaultCategories: [
               {
                    type: Schema.Types.ObjectId,
                    ref: 'Category'
               }
          ],
          activityCategories: [activityCategorySchema]
     },
     { _id: false }
)

// Pre-configured service package schema
const preConfiguredServiceSchema = new Schema(
     {
          name: {
               type: String,
               required: true,
               trim: true
          },
          description: {
               type: String,
               trim: true
          },
          bulletPoints: {
               type: [String],
               default: []
          },
          totalAmount: {
               type: Number,
               required: true
          },
          totalAmountInInr: {
               type: Number,
               required: true
          },
          services: selectedServiceSchema,
          isActive: {
               type: Boolean,
               default: true
          }
     },
     {
          timestamps: true
     }
)

// Static method to get all pre-configured services with populated details
preConfiguredServiceSchema.statics.getAllPreConfiguredServices = async function () {
     return await this.find({ isActive: true })
          .populate({
               path: 'services.service',
               select: 'name'
          })
          .populate({
               path: 'services.activityCategories.category',
               select: 'name type'
          })
          .populate({
               path: 'services.activityCategories.subCategories.subCategory',
               select: 'name categoryType'
          })
          .populate({
               path: 'services.activityCategories.subCategories.selectedItems.item',
               select: 'name description price maxLimit backlinkPerItem'
          })
          .lean()
}

// Static method to get a single pre-configured service by ID with populated details
preConfiguredServiceSchema.statics.getPreConfiguredServiceById = async function (id) {
     return await this.findOne({ _id: id, isActive: true })
          .populate({
               path: 'services.service',
               select: 'name'
          })
          .populate({
               path: 'services.activityCategories.category',
               select: 'name type'
          })
          .populate({
               path: 'services.activityCategories.subCategories.subCategory',
               select: 'name categoryType'
          })
          .populate({
               path: 'services.activityCategories.subCategories.selectedItems.item',
               select: 'name description price maxLimit backlinkPerItem'
          })
          .lean()
}

// Static method for backward compatibility - gets all services
preConfiguredServiceSchema.statics.getPreConfiguredService = async function () {
     return await this.getAllPreConfiguredServices()
}

const PreConfiguredService = model('PreConfiguredService', preConfiguredServiceSchema)
export default PreConfiguredService
