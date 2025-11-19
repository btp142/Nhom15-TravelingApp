import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import UserModel from "../model/user.model";
import { createSession, deleteSession } from "../config/cache";

const User = UserModel;

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(404).json({ message: "Email không tồn tại" });
    }

    if (user.password !== password) {
      return res.status(401).json({ message: "Sai mật khẩu" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || "travelingAppSecretKey",
      { expiresIn: "2h" }
    );

    // Tạo session cache - tự động đăng xuất sau 30 phút không hoạt động
    createSession(user._id.toString(), {
      email: user.email,
      loginAt: new Date().toISOString(),
    });

    res.json({
      message: "Đăng nhập thành công",
      token,
      user,
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

export const signup = async (req: Request, res: Response) => {
  try {
    const {
      email,
      password,
      mobile_number,
      full_name,
      location,
      zip_code,
      address,
      phone,
    } = req.body;

    if (!email || !password || !mobile_number || !full_name) {
      return res.status(400).json({
        message:
          "Thiếu thông tin bắt buộc (email, password, mobile_number, full_name)",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Email không hợp lệ" });
    }

    const existingUser = await User.findOne({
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

    const savedUser = await newUser.save();

    const token = jwt.sign(
      { id: savedUser._id, email: savedUser.email },
      process.env.JWT_SECRET || "travelingAppSecretKey",
      { expiresIn: "2h" }
    );

    // Tạo session cache - tự động đăng xuất sau 30 phút không hoạt động
    createSession(savedUser._id.toString(), {
      email: savedUser.email,
      loginAt: new Date().toISOString(),
    });

    return res.status(201).json({
      message: "Đăng ký thành công",
      token,
      user: savedUser,
    });
  } catch (err: any) {
    return res.status(500).json({
      message: "Lỗi server khi đăng ký",
      error: err.message,
    });
  }
};

// Logout - Xóa session cache
export const logout = async (req: any, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Không xác định được user" });
    }

    // Xóa session cache
    deleteSession(userId);

    res.json({ message: "Đăng xuất thành công" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi đăng xuất" });
  }
};
