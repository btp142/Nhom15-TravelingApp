"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv = __importStar(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
require("./model/user.model");
require("./model/property.model");
require("./model/review.model");
const database = __importStar(require("./config/database"));
const propertyController = __importStar(require("./controllers/property.controller"));
const reviewController = __importStar(require("./controllers/review.controller"));
const authController = __importStar(require("./controllers/auth.controller"));
const userController = __importStar(require("./controllers/user.controller"));
const favoriteController = __importStar(require("./controllers/favorite.controller"));
const bookingController = __importStar(require("./controllers/booking.controller"));
const auth_middleware_1 = require("./middleware/auth.middleware");
dotenv.config();
const app = (0, express_1.default)();
const port = parseInt(process.env.PORT || "3002", 10);
database.connect();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/properties", propertyController.getAllProperties);
app.get("/properties/filter", propertyController.filterProperties);
app.get("/properties/:id", propertyController.getPropertyById);
app.get("/properties/:propertyId/reviews", reviewController.getReviewsByPropertyId);
app.get("/properties/:propertyId/reviews/me", auth_middleware_1.authenticateToken, reviewController.hasUserReviewedProperty);
app.post("/bookings/:bookingId/review", auth_middleware_1.authenticateToken, reviewController.createReviewForBooking);
app.post("/auth/login", authController.login);
app.post("/auth/signup", authController.signup);
app.post("/auth/logout", auth_middleware_1.authenticateToken, authController.logout);
app.put("/user/profile", auth_middleware_1.authenticateToken, userController.updateProfile);
app.get("/user/profile", auth_middleware_1.authenticateToken, userController.getProfile);
app.put("/properties/:id/amenities", propertyController.updatePropertyAmenities);
app.get("/favorites/:userId", favoriteController.getFavoritesByUserId);
app.post("/favorites", favoriteController.addFavorite);
app.delete("/favorites/:userId/:propertyId", favoriteController.deleteFavorite);
app.post("/bookings", bookingController.createBooking);
app.get("/bookings/:userId", bookingController.getBookingsByUserId);
app.listen(port, "0.0.0.0", () => { });
