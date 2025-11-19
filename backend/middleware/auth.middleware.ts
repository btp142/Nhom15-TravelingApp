import { Response } from "express";
import jwt from "jsonwebtoken";
import { hasSession, refreshSession } from "../config/cache";

// Middleware để xác thực token với session cache (tự động đăng xuất sau 30 phút không hoạt động)
export const authenticateToken = (req: any, res: Response, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: "Không có token, truy cập bị từ chối" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "travelingAppSecretKey", (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    // Kiểm tra session cache - tự động đăng xuất nếu hết hạn
    const userId = user.id;
    if (!hasSession(userId)) {
      return res.status(401).json({ 
        message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        code: "SESSION_EXPIRED" 
      });
    }

    // Làm mới session timeout khi user có hoạt động
    refreshSession(userId);
    
    req.user = user; // Lưu thông tin user vào request
    next();
  });
};
