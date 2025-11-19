"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const cache_1 = require("../config/cache");
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Không có token, truy cập bị từ chối" });
    }
    jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "travelingAppSecretKey", (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
        }
        const userId = user.id;
        if (!(0, cache_1.hasSession)(userId)) {
            return res.status(401).json({
                message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                code: "SESSION_EXPIRED"
            });
        }
        (0, cache_1.refreshSession)(userId);
        req.user = user;
        next();
    });
};
exports.authenticateToken = authenticateToken;
