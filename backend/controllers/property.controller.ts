import { Request, Response } from "express";
import mongoose from "mongoose";
import PropertyModel from "../model/property.model";
import AmenityModel from "../model/amenity.model";
import { dataCache, getOrSetCache, deleteCacheByPattern } from "../config/cache";

const Property = PropertyModel;
const Amenity = AmenityModel;

export const getAllProperties = async (req: Request, res: Response) => {
  try {
    const { search = "", continent = "", guests = "" } = req.query;

    const filter: any = {
      deleted: false,
      ...(continent && { "location.continent": continent }),
      ...(search && {
        $or: [
          { "location.city": { $regex: search, $options: "i" } },
          { "location.country": { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } },
        ],
      }),
      ...(guests && { guest_capacity: { $gte: Number(guests) } }),
    };

    // Tạo cache key dựa trên query parameters
    const cacheKey = `properties:all:${search}:${continent}:${guests}`;
    
    // Sử dụng cache - 5 phút
    const properties = await getOrSetCache(
      dataCache,
      cacheKey,
      async () => await Property.find(filter)
    );
    
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch properties" });
  }
};

export const filterProperties = async (req: Request, res: Response) => {
  try {
    const {
      search,
      continent,
      guests,
      priceMin,
      priceMax,
      bedrooms,
      beds,
      bathrooms,
      placeTypes,
      facilities,
    } = req.query;

    const filter: any = {
      deleted: false,
      ...(continent && { "location.continent": continent }),
      ...(guests && { guest_capacity: { $gte: Number(guests) } }),
      ...(priceMin &&
        priceMax && {
          price_per_night: {
            $gte: Number(priceMin),
            $lte: Number(priceMax),
          },
        }),
      ...(bedrooms && { "room_details.bedrooms": { $gte: Number(bedrooms) } }),
      ...(beds && { "room_details.beds": { $gte: Number(beds) } }),
      ...(bathrooms && {
        "room_details.bathrooms": { $gte: Number(bathrooms) },
      }),
      ...(placeTypes && { type_of_place: { $in: (placeTypes as string).split(",") } }),
      ...(search && {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { "location.city": { $regex: search, $options: "i" } },
          { "location.country": { $regex: search, $options: "i" } },
        ],
      }),
    };

    let properties;
    if (facilities) {
      const facilityNames = (facilities as string).split(",");
      const amenities = await Amenity.find({ name: { $in: facilityNames } });
      const amenityIds = amenities.map((a) => a._id);
      
      if (amenityIds.length > 0) {
        filter.amenity_ids = { $all: amenityIds };
      }
    }

    // Tạo cache key dựa trên filter parameters
    const cacheKey = `properties:filter:${JSON.stringify(filter)}:${facilities || ""}`;
    
    // Sử dụng cache - 5 phút
    properties = await getOrSetCache(
      dataCache,
      cacheKey,
      async () => await Property.find(filter).populate(
        "amenity_ids",
        "name key icon category subCategory"
      )
    );

    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getPropertyById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Property ID format." });
    }

    // Tạo cache key cho property detail
    const cacheKey = `property:${id}`;
    
    // Sử dụng cache - 5 phút
    const property = await getOrSetCache(
      dataCache,
      cacheKey,
      async () => await Property.findById(id).populate(
        "amenity_ids",
        "name key icon category subCategory"
      )
    );

    if (!property || property.deleted) {
      return res.status(404).json({ message: "Property not found." });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ error: "Invalid ID or server error." });
  }
};

export const updatePropertyAmenities = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amenity_ids } = req.body;

    const updated = await Property.findByIdAndUpdate(
      id,
      { $set: { amenity_ids } },
      { new: true }
    ).populate("amenity_ids", "name key icon category subCategory");

    // Xóa cache của property này và tất cả danh sách properties
    dataCache.del(`property:${id}`);
    deleteCacheByPattern(dataCache, "properties:");

    res.json({ message: "Update successful", updated });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
