import mongoose, { Schema, Document } from "mongoose";

export interface IFavorite extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  list_name: string;
  added_at: Date;
}

const FavoriteSchema: Schema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    property_id: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    list_name: { type: String, default: "Places you liked" },
    added_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IFavorite>("Favorite", FavoriteSchema, "favorites");
