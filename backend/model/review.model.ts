import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  property_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
}

const ReviewSchema: Schema = new Schema(
  {
    property_id: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce one review per (property, user) combination to avoid duplicate reviews by same user
ReviewSchema.index({ property_id: 1, user_id: 1 }, { unique: true, sparse: true });

export default mongoose.model<IReview>("Review", ReviewSchema, "reviews");
