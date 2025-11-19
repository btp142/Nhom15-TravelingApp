import mongoose, { Schema, Document } from "mongoose";

export interface IBooking extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  dates: {
    check_in: Date;
    check_out: Date;
  };
  guests: number;
  price_details: {
    subtotal: number;
    fees: {
      name: string;
      amount: number;
    }[];
  };
  total_amount: number;
  payment_status: string;
  ref_number: string;
  payment_method: string;
  payment_date: Date;
  reviewed?: boolean;
}

const BookingSchema = new Schema<IBooking>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    property_id: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    dates: {
      check_in: { type: Date, required: true },
      check_out: { type: Date, required: true },
    },
    guests: { type: Number, required: true },
    price_details: {
      subtotal: { type: Number, required: true },
      fees: [
        {
          name: { type: String, required: true },
          amount: { type: Number, required: true },
        },
      ],
    },
    total_amount: { type: Number, required: true },
    payment_status: { type: String, default: "Pending" },
    ref_number: { type: String, required: true },
    payment_method: { type: String, default: "Credit card" },
    payment_date: { type: Date, default: Date.now },
    // Whether this booking has already been reviewed by the guest
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>("Booking", BookingSchema, "bookings");
