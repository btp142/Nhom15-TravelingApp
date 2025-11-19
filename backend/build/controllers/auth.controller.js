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
exports.logout = exports.signup = exports.login = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = __importDefault(require("../model/user.model"));
const cache_1 = require("../config/cache");
const User = user_model_1.default;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const user = yield User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(404).json({ message: "Email không tồn tại" });
        }
        if (user.password !== password) {
            return res.status(401).json({ message: "Sai mật khẩu" });
        }
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || "travelingAppSecretKey", { expiresIn: "2h" });
        (0, cache_1.createSession)(user._id.toString(), {
            email: user.email,
            loginAt: new Date().toISOString(),
        });
        res.json({
            message: "Đăng nhập thành công",
            token,
            user,
        });
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi server" });
    }
});
exports.login = login;
const signup = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password, mobile_number, full_name, location, zip_code, address, phone, } = req.body;
        if (!email || !password || !mobile_number || !full_name) {
            return res.status(400).json({
                message: "Thiếu thông tin bắt buộc (email, password, mobile_number, full_name)",
            });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Email không hợp lệ" });
        }
        const existingUser = yield User.findOne({
            $or: [{ email }, { mobile_number }],
        });
        if (existingUser) {
            return res
                .status(409)
                .json({ message: "Email hoặc số điện thoại đã tồn tại" });
        }
        const newUser = new User({
            email,
            password,
            mobile_number,
            auth_method: "Local",
            profile_info: {
                full_name,
                location: location || "Vietnam",
                zip_code: zip_code || "00000",
                address: address || "",
                phone: phone || mobile_number,
                user_id: Math.floor(100000 + Math.random() * 900000).toString(),
                member_since: new Date().toLocaleDateString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                }),
                avatar_url: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
            },
            bookings: [],
            favorites: [],
        });
        const savedUser = yield newUser.save();
        const token = jsonwebtoken_1.default.sign({ id: savedUser._id, email: savedUser.email }, process.env.JWT_SECRET || "travelingAppSecretKey", { expiresIn: "2h" });
        (0, cache_1.createSession)(savedUser._id.toString(), {
            email: savedUser.email,
            loginAt: new Date().toISOString(),
        });
        return res.status(201).json({
            message: "Đăng ký thành công",
            token,
            user: savedUser,
        });
    }
    catch (err) {
        return res.status(500).json({
            message: "Lỗi server khi đăng ký",
            error: err.message,
        });
    }
});
exports.signup = signup;
const logout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId) {
            return res.status(401).json({ message: "Không xác định được user" });
        }
        (0, cache_1.deleteSession)(userId);
        res.json({ message: "Đăng xuất thành công" });
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi server khi đăng xuất" });
    }
});
exports.logout = logout;
