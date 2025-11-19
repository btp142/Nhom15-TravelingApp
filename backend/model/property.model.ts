import mongoose, { Schema, Document } from "mongoose";

export interface IProperty extends Document {
  name: string;
  location: {
    city: string;
    country: string;
    continent: string;
  };
  price_per_night: number;
  guest_capacity: number;
  type_of_place: string;
  category_tags: string[];
  description: string;
  amenity_ids: mongoose.Types.ObjectId[];
  room_details: {
    bedrooms: number;
    bathrooms: number;
    beds: number;
  };
  image_tag: string;
  deleted: Boolean;
  deletedAt: Date | null;
}

const PropertySchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    location: {
      city: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true },
      continent: {
        type: String,
        required: true,
        trim: true,
        enum: [
          "Asia",
          "Europe",
          "North America",
          "South America",
          "Africa",
          "Australia",
        ],
      },
    },
    price_per_night: { type: Number, required: true, min: 0 },
    guest_capacity: { type: Number, required: true, min: 1 },
    type_of_place: { type: String, required: true },
    category_tags: [{ type: String, required: true }],
    description: { type: String, required: true },
    image_tag: { type: String, required: true },
    amenity_ids: [{ type: Schema.Types.ObjectId, ref: "Amenity" }],
    room_details: {
      bedrooms: { type: Number, min: 0, default: 0 },
      bathrooms: { type: Number, min: 0, default: 0 },
      beds: { type: Number, min: 0, default: 0 },
    },
    deleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

// Export Model
export default mongoose.model<IProperty>(
  "Property",
  PropertySchema,
  "properties"
);
