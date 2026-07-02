import mongoose, { Schema, model, models, Document, Types } from "mongoose";

export interface ProductDocument extends Document {
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120, index: true },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    category: { type: String, trim: true, maxlength: 60, default: "general", index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Product =
  (models.Product as mongoose.Model<ProductDocument>) ||
  model<ProductDocument>("Product", productSchema);
