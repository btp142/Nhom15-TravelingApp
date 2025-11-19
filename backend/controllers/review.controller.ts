import { Request, Response } from "express";
import mongoose from "mongoose";
import ReviewModel, { IReview } from "../model/review.model";
import BookingModel from "../model/booking.model";
import { dataCache, getOrSetCache, deleteCacheByPattern } from "../config/cache";

const Review = ReviewModel;

export const getReviewsByPropertyId = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({ message: "Invalid Property ID format." });
    }

    // Tạo cache key cho reviews của property
    const cacheKey = `reviews:property:${propertyId}`;
    
    // Sử dụng cache - 5 phút
    const reviews: IReview[] = await getOrSetCache(
      dataCache,
      cacheKey,
      async () => await Review.find({
        property_id: new mongoose.Types.ObjectId(propertyId),
      })
        .populate("user_id", "profile_info.full_name profile_info.avatar_url")
        .sort({ createdAt: -1 })
    );

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};

// Returns whether the authenticated user has already reviewed the given property
export const hasUserReviewedProperty = async (req: any, res: Response) => {
  try {
    const { propertyId } = req.params;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({ message: "Invalid Property ID format." });
    }

    const existing = await Review.findOne({
      property_id: new mongoose.Types.ObjectId(propertyId),
      user_id: new mongoose.Types.ObjectId(userId),
    });

    return res.json({ reviewed: !!existing });
  } catch (err) {
    console.error("hasUserReviewedProperty error:", err);
    return res.status(500).json({ error: "Failed to check review status" });
  }
};

// Create a review associated with a booking (one review per booking)
export const createReviewForBooking = async (req: any, res: Response) => {
  const session = await mongoose.startSession();
  try {
    const { bookingId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user?.id;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    // use transaction to avoid partial writes
    let createdReview: any = null;
    await session.withTransaction(async () => {
      const booking = await BookingModel.findById(bookingId).session(session);
      if (!booking) return res.status(404).json({ message: "Booking not found" });

      // Only the user who made the booking can review it
      if (!userId || booking.user_id.toString() !== userId.toString()) {
        return res.status(403).json({ message: "Not allowed to review this booking" });
      }

      // Check if booking already reviewed
      if ((booking as any).reviewed) {
        return res.status(409).json({ message: "This booking has already been reviewed" });
      }

      // Also check if user already reviewed this property (unique index may block)
      const existing = await ReviewModel.findOne({
        property_id: booking.property_id,
        user_id: booking.user_id,
      }).session(session);

      if (existing) {
        // mark booking as reviewed if needed, but return 409 so client knows
        (booking as any).reviewed = true;
        await booking.save({ session });
        return res.status(409).json({ message: "You have already reviewed this property" });
      }

      // create review
      const review = new ReviewModel({
        property_id: booking.property_id,
        user_id: booking.user_id,
        rating,
        comment,
      });

      createdReview = await review.save({ session });

      // Mark booking as reviewed
      (booking as any).reviewed = true;
      await booking.save({ session });
    });

    if (!createdReview) {
      // If transaction returned early with status, response already sent
      return; // no-op
    }

    // Xóa cache reviews của property này khi có review mới
    deleteCacheByPattern(dataCache, `reviews:property:${createdReview.property_id}`);

    const populated = await ReviewModel.findById(createdReview._id).populate(
      "user_id",
      "profile_info.full_name profile_info.avatar_url"
    );

    return res.status(201).json(populated);
  } catch (err: any) {
    console.error("createReviewForBooking error:", err);
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Duplicate review" });
    }
    return res.status(500).json({ message: "Failed to create review", error: err?.message || String(err) });
  } finally {
    session.endSession();
  }
};
