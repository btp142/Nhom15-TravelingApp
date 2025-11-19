import express from "express";
import * as dotenv from "dotenv";
import cors from "cors";

require("./model/user.model");
require("./model/property.model");
require("./model/review.model");

import * as database from "./config/database";

import * as propertyController from "./controllers/property.controller";
import * as reviewController from "./controllers/review.controller";
import * as authController from "./controllers/auth.controller";
import * as userController from "./controllers/user.controller";
import * as favoriteController from "./controllers/favorite.controller";
import * as bookingController from "./controllers/booking.controller";

import { authenticateToken } from "./middleware/auth.middleware";

dotenv.config();
const app = express();
const port = parseInt(process.env.PORT || "3002", 10);

database.connect();

app.use(cors());
app.use(express.json());

app.get("/properties", propertyController.getAllProperties);
app.get("/properties/filter", propertyController.filterProperties);
app.get("/properties/:id", propertyController.getPropertyById);
app.get("/properties/:propertyId/reviews", reviewController.getReviewsByPropertyId);
app.get("/properties/:propertyId/reviews/me", authenticateToken, reviewController.hasUserReviewedProperty);
app.post("/bookings/:bookingId/review", authenticateToken, reviewController.createReviewForBooking);

app.post("/auth/login", authController.login);
app.post("/auth/signup", authController.signup);
app.post("/auth/logout", authenticateToken, authController.logout);

app.put("/user/profile", authenticateToken, userController.updateProfile);
app.get("/user/profile", authenticateToken, userController.getProfile);

app.put("/properties/:id/amenities", propertyController.updatePropertyAmenities);

app.get("/favorites/:userId", favoriteController.getFavoritesByUserId);
app.post("/favorites", favoriteController.addFavorite);
app.delete("/favorites/:userId/:propertyId", favoriteController.deleteFavorite);

app.post("/bookings", bookingController.createBooking);
app.get("/bookings/:userId", bookingController.getBookingsByUserId);

app.listen(port, "0.0.0.0", () => {});