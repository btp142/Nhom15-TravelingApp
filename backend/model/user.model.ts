import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  email: string | null;
  password: string | null;
  mobile_number: string;
  auth_method: "Local" | "Apple" | "Facebook" | "Google";
  created_at: Date;
  profile_info: {
    full_name: string | null;
    location: string | null;
    user_id: string | null;
    zip_code: string | null;
    address: string | null;
    phone: string | null;
    member_since: string | null;
    avatar_url: string | null;
  };
  bookings: mongoose.Types.ObjectId[];
  favorites: mongoose.Types.ObjectId[];
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, trim: true, sparse: true, default: null },
    password: { type: String, required: true, select: true }, // ⚠️ Bắt buộc có để lưu được password
    mobile_number: { type: String, required: true, unique: true, trim: true },
    auth_method: {
      type: String,
      enum: ["Local", "Apple", "Facebook", "Google"],
      default: "Local",
    },
    profile_info: {
      full_name: { type: String, trim: true, default: null },
      location: { type: String, trim: true, default: null },
      user_id: { type: String, trim: true, default: null },
      zip_code: { type: String, trim: true, default: null },
      address: { type: String, trim: true, default: null },
      phone: { type: String, trim: true, default: null },
      member_since: { type: String, trim: true, default: null },
      avatar_url: { type: String, default: "https://default-avatar.jpg" },
    },
    bookings: [{ type: Schema.Types.ObjectId, ref: "Booking" }],
    favorites: [{ type: Schema.Types.ObjectId, ref: "Favorite" }],
  },
  { timestamps: true }
);

export default mongoose.model<IUser>("User", UserSchema, "users");
