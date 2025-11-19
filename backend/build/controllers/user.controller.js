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
exports.getProfile = exports.updateProfile = void 0;
const user_model_1 = __importDefault(require("../model/user.model"));
const User = user_model_1.default;
const updateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.id;
        const { email, full_name, phone, address, location, zip_code, avatar_url, current_password, new_password, } = req.body;
        const user = yield User.findById(userId).select("+password");
        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }
        if (email && email !== user.email) {
            const existingUser = yield User.findOne({ email });
            if (existingUser) {
                return res.status(409).json({ message: "Email đã được sử dụng bởi tài khoản khác" });
            }
        }
        if (current_password && new_password) {
            if (user.password !== current_password) {
                return res.status(401).json({ message: "Mật khẩu hiện tại không đúng" });
            }
            if (new_password.length < 6) {
                return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự" });
            }
            user.password = new_password;
        }
        if (email)
            user.email = email;
        if (full_name)
            user.profile_info.full_name = full_name;
        if (phone)
            user.profile_info.phone = phone;
        if (address)
            user.profile_info.address = address;
        if (location)
            user.profile_info.location = location;
        if (zip_code)
            user.profile_info.zip_code = zip_code;
        if (avatar_url)
            user.profile_info.avatar_url = avatar_url;
        const updatedUser = yield user.save();
        const userResponse = updatedUser.toObject();
        delete userResponse.password;
        return res.status(200).json({
            message: "Cập nhật profile thành công",
            user: userResponse,
        });
    }
    catch (err) {
        return res.status(500).json({
            message: "Lỗi server khi cập nhật profile",
            error: err.message,
        });
    }
});
exports.updateProfile = updateProfile;
const getProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.id;
        const user = yield User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }
        const userResponse = user.toObject();
        delete userResponse.password;
        return res.status(200).json({
            message: "Lấy thông tin profile thành công",
            user: userResponse,
        });
    }
    catch (err) {
        return res.status(500).json({
            message: "Lỗi server khi lấy thông tin profile",
            error: err.message,
        });
    }
});
exports.getProfile = getProfile;
