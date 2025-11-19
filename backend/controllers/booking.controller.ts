import { Request, Response } from "express";
import BookingModel from "../model/booking.model";
import UserModel from "../model/user.model";

export const createBooking = async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      property_id,
      dates,
      guests,
      price_details,
      total_amount,
      payment_status,
      payment_method,
    } = req.body;

    if (!user_id || !property_id || !dates?.check_in || !dates?.check_out) {
      return res.status(400).json({ message: "Thiếu thông tin booking!" });
    }

    const ref_number = Math.floor(100000 + Math.random() * 900000).toString();

    const booking = new BookingModel({
      user_id,
      property_id,
      dates: {
        check_in: new Date(dates.check_in),
        check_out: new Date(dates.check_out),
      },
      guests,
      price_details,
      total_amount,
      payment_status: payment_status || "Payment success!",
      ref_number,
      payment_method: payment_method || "Credit card",
      payment_date: new Date(),
    });

    const savedBooking = await booking.save();

    await UserModel.findByIdAndUpdate(user_id, {
      $push: { bookings: savedBooking._id },
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking: savedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getBookingsByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const bookings = await BookingModel.find({ user_id: userId })
      .populate({
        path: "property_id",
        select:
          "name location price_per_night rating image_tag room_details guest_capacity",
      })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách booking." });
  }
};
