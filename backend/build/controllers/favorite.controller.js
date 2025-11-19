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
exports.deleteFavorite = exports.addFavorite = exports.getFavoritesByUserId = void 0;
const favorite_model_1 = __importDefault(require("../model/favorite.model"));
const Favorite = favorite_model_1.default;
const getFavoritesByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        const favorites = yield Favorite.find({ user_id: userId })
            .populate("property_id")
            .sort({ added_at: -1 });
        res.json(favorites);
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi khi lấy danh sách yêu thích" });
    }
});
exports.getFavoritesByUserId = getFavoritesByUserId;
const addFavorite = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user_id, property_id } = req.body;
        const existing = yield Favorite.findOne({ user_id, property_id });
        if (existing) {
            return res
                .status(409)
                .json({ message: "Đã có trong danh sách yêu thích" });
        }
        const favorite = new Favorite({ user_id, property_id });
        yield favorite.save();
        res
            .status(201)
            .json({ message: "Đã thêm vào danh sách yêu thích", favorite });
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi khi thêm yêu thích" });
    }
});
exports.addFavorite = addFavorite;
const deleteFavorite = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, propertyId } = req.params;
        yield Favorite.deleteOne({ user_id: userId, property_id: propertyId });
        res.json({ message: "Đã xóa khỏi danh sách yêu thích" });
    }
    catch (err) {
        res.status(500).json({ message: "Lỗi khi xóa yêu thích" });
    }
});
exports.deleteFavorite = deleteFavorite;
