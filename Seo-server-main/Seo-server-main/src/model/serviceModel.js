import { Schema, model } from 'mongoose'
import mongoose from 'mongoose'
// Schema for default service items
const defaultServiceItemSchema = new Schema({
     name: { type: String, required: true },
     importance: { type: String, enum: ['High', 'Medium', 'Low'], required: true }
})

// Schema for activity service items
const activityServiceItemSchema = new Schema({
     name: { type: String, required: true },
     description: { type: String, required: true },
     price: { type: Number, required: true }, // Price in USD
     priceInInr: { type: Number, required: true },
     maxLimit: { type: Number, required: true },
     backlinkPerItem: { type: Number, required: true }
})

const subCategorySchema = new Schema({
     name: { type: String, required: true },
     categoryType: { type: String, enum: ['DefaultServiceItem', 'ActivityServiceItem'], required: true },

     services: [
          {
               type: Schema.Types.ObjectId,
               refPath: 'categoryType', // Dynamically choose between models
               index: true
          }
     ]
})

// Category schema updated to reference both types
const categorySchema = new Schema({
     name: { type: String, required: true },
     type: { type: String, enum: ['Default', 'Activity'], required: true },
     totalPrice: { type: Number }, //not for Activity type or activityCategory(USD)
     totalPriceInInr: { type: Number },
     subCategory: [
          {
               type: Schema.Types.ObjectId,
               ref: 'SubCategory'
          }
     ]
})

// Service schema referencing categories
const serviceSchema = new Schema({
     name: { type: String, required: true },
     defaultCategory: [{ type: Schema.Types.ObjectId, ref: 'Category' }], // References to default categories
     activityCategory: [{ type: Schema.Types.ObjectId, ref: 'Category' }] // References to activity categories
})

// Creating models
const Service = mongoose.models.Service || model('Service', serviceSchema)
const DefaultServiceItem = mongoose.models.DefaultServiceItem || model('DefaultServiceItem', defaultServiceItemSchema)
const ActivityServiceItem = mongoose.models.ActivityServiceItem || model('ActivityServiceItem', activityServiceItemSchema)
const Category = mongoose.models.Category || model('Category', categorySchema)
const SubCategory = mongoose.models.SubCategory || model('SubCategory', subCategorySchema)

export { Service, DefaultServiceItem, ActivityServiceItem, Category, SubCategory }
