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
exports.getBookingsByUserId = exports.createBooking = void 0;
const booking_model_1 = __importDefault(require("../model/booking.model"));
const user_model_1 = __importDefault(require("../model/user.model"));
const createBooking = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user_id, property_id, dates, guests, price_details, total_amount, payment_status, payment_method, } = req.body;
        if (!user_id || !property_id || !(dates === null || dates === void 0 ? void 0 : dates.check_in) || !(dates === null || dates === void 0 ? void 0 : dates.check_out)) {
            return res.status(400).json({ message: "Thiếu thông tin booking!" });
        }
        const ref_number = Math.floor(100000 + Math.random() * 900000).toString();
        const booking = new booking_model_1.default({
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
        const savedBooking = yield booking.save();
        yield user_model_1.default.findByIdAndUpdate(user_id, {
            $push: { bookings: savedBooking._id },
        });
        res.status(201).json({
            message: "Booking created successfully",
            booking: savedBooking,
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.createBooking = createBooking;
const getBookingsByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        const bookings = yield booking_model_1.default.find({ user_id: userId })
            .populate({
            path: "property_id",
            select: "name location price_per_night rating image_tag room_details guest_capacity",
        })
            .sort({ createdAt: -1 });
        res.json(bookings);
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi khi lấy danh sách booking." });
    }
});
exports.getBookingsByUserId = getBookingsByUserId;
