import { Request, Response } from "express";
import FavoriteModel from "../model/favorite.model";

const Favorite = FavoriteModel;

export const getFavoritesByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const favorites = await Favorite.find({ user_id: userId })
      .populate("property_id")
      .sort({ added_at: -1 });
    res.json(favorites);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách yêu thích" });
  }
};

export const addFavorite = async (req: Request, res: Response) => {
  try {
    const { user_id, property_id } = req.body;

    const existing = await Favorite.findOne({ user_id, property_id });
    if (existing) {
      return res
        .status(409)
        .json({ message: "Đã có trong danh sách yêu thích" });
    }

    const favorite = new Favorite({ user_id, property_id });
    await favorite.save();

    res
      .status(201)
      .json({ message: "Đã thêm vào danh sách yêu thích", favorite });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi thêm yêu thích" });
  }
};

export const deleteFavorite = async (req: Request, res: Response) => {
  try {
    const { userId, propertyId } = req.params;
    await Favorite.deleteOne({ user_id: userId, property_id: propertyId });
    res.json({ message: "Đã xóa khỏi danh sách yêu thích" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi xóa yêu thích" });
  }
};
