"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReviewForBooking = exports.hasUserReviewedProperty = exports.getReviewsByPropertyId = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const review_model_1 = __importDefault(require("../model/review.model"));
const booking_model_1 = __importDefault(require("../model/booking.model"));
const cache_1 = require("../config/cache");
const Review = review_model_1.default;
const getReviewsByPropertyId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { propertyId } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({ message: "Invalid Property ID format." });
        }
        const cacheKey = `reviews:property:${propertyId}`;
        const reviews = yield (0, cache_1.getOrSetCache)(cache_1.dataCache, cacheKey, () => __awaiter(void 0, void 0, void 0, function* () {
            return yield Review.find({
                property_id: new mongoose_1.default.Types.ObjectId(propertyId),
            })
                .populate("user_id", "profile_info.full_name profile_info.avatar_url")
                .sort({ createdAt: -1 });
        }));
        res.json(reviews);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to fetch reviews" });
    }
});
exports.getReviewsByPropertyId = getReviewsByPropertyId;
const hasUserReviewedProperty = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { propertyId } = req.params;
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        if (!mongoose_1.default.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({ message: "Invalid Property ID format." });
        }
        const existing = yield Review.findOne({
            property_id: new mongoose_1.default.Types.ObjectId(propertyId),
            user_id: new mongoose_1.default.Types.ObjectId(userId),
        });
        return res.json({ reviewed: !!existing });
    }
    catch (err) {
        console.error("hasUserReviewedProperty error:", err);
        return res.status(500).json({ error: "Failed to check review status" });
    }
});
exports.hasUserReviewedProperty = hasUserReviewedProperty;
const createReviewForBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const session = yield mongoose_1.default.startSession();
    try {
        const { bookingId } = req.params;
        const { rating, comment } = req.body;
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!mongoose_1.default.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({ message: "Invalid booking id" });
        }
        let createdReview = null;
        yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
            const booking = yield booking_model_1.default.findById(bookingId).session(session);
            if (!booking)
                return res.status(404).json({ message: "Booking not found" });
            if (!userId || booking.user_id.toString() !== userId.toString()) {
                return res.status(403).json({ message: "Not allowed to review this booking" });
            }
            if (booking.reviewed) {
                return res.status(409).json({ message: "This booking has already been reviewed" });
            }
            const existing = yield review_model_1.default.findOne({
                property_id: booking.property_id,
                user_id: booking.user_id,
            }).session(session);
            if (existing) {
                booking.reviewed = true;
                yield booking.save({ session });
                return res.status(409).json({ message: "You have already reviewed this property" });
            }
            const review = new review_model_1.default({
                property_id: booking.property_id,
                user_id: booking.user_id,
                rating,
                comment,
            });
            createdReview = yield review.save({ session });
            booking.reviewed = true;
            yield booking.save({ session });
        }));
        if (!createdReview) {
            return;
        }
        (0, cache_1.deleteCacheByPattern)(cache_1.dataCache, `reviews:property:${createdReview.property_id}`);
        const populated = yield review_model_1.default.findById(createdReview._id).populate("user_id", "profile_info.full_name profile_info.avatar_url");
        return res.status(201).json(populated);
    }
    catch (err) {
        console.error("createReviewForBooking error:", err);
        if (err && err.code === 11000) {
            return res.status(409).json({ message: "Duplicate review" });
        }
        return res.status(500).json({ message: "Failed to create review", error: (err === null || err === void 0 ? void 0 : err.message) || String(err) });
    }
    finally {
        session.endSession();
    }
});
exports.createReviewForBooking = createReviewForBooking;
