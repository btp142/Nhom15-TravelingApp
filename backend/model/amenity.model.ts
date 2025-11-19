import mongoose, { Schema, Document } from "mongoose";

// Interface định nghĩa kiểu dữ liệu
export interface IAmenity extends Document {
  name: string;
  key: string;
  icon: string;
  category: string;
  subCategory: string;
}

// Định nghĩa Schema
const AmenitySchema: Schema = new Schema({
  name: { type: String, required: true, trim: true },
  key: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  icon: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  subCategory: { type: String, required: true, trim: true },
});

// Export Model
export default mongoose.model<IAmenity>("Amenity", AmenitySchema, "amenities");
