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
exports.updatePropertyAmenities = exports.getPropertyById = exports.filterProperties = exports.getAllProperties = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const property_model_1 = __importDefault(require("../model/property.model"));
const amenity_model_1 = __importDefault(require("../model/amenity.model"));
const cache_1 = require("../config/cache");
const Property = property_model_1.default;
const Amenity = amenity_model_1.default;
const getAllProperties = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { search = "", continent = "", guests = "" } = req.query;
        const filter = Object.assign(Object.assign(Object.assign({ deleted: false }, (continent && { "location.continent": continent })), (search && {
            $or: [
                { "location.city": { $regex: search, $options: "i" } },
                { "location.country": { $regex: search, $options: "i" } },
                { name: { $regex: search, $options: "i" } },
            ],
        })), (guests && { guest_capacity: { $gte: Number(guests) } }));
        const cacheKey = `properties:all:${search}:${continent}:${guests}`;
        const properties = yield (0, cache_1.getOrSetCache)(cache_1.dataCache, cacheKey, () => __awaiter(void 0, void 0, void 0, function* () { return yield Property.find(filter); }));
        res.json(properties);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to fetch properties" });
    }
});
exports.getAllProperties = getAllProperties;
const filterProperties = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { search, continent, guests, priceMin, priceMax, bedrooms, beds, bathrooms, placeTypes, facilities, } = req.query;
        const filter = Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({ deleted: false }, (continent && { "location.continent": continent })), (guests && { guest_capacity: { $gte: Number(guests) } })), (priceMin &&
            priceMax && {
            price_per_night: {
                $gte: Number(priceMin),
                $lte: Number(priceMax),
            },
        })), (bedrooms && { "room_details.bedrooms": { $gte: Number(bedrooms) } })), (beds && { "room_details.beds": { $gte: Number(beds) } })), (bathrooms && {
            "room_details.bathrooms": { $gte: Number(bathrooms) },
        })), (placeTypes && { type_of_place: { $in: placeTypes.split(",") } })), (search && {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { "location.city": { $regex: search, $options: "i" } },
                { "location.country": { $regex: search, $options: "i" } },
            ],
        }));
        let properties;
        if (facilities) {
            const facilityNames = facilities.split(",");
            const amenities = yield Amenity.find({ name: { $in: facilityNames } });
            const amenityIds = amenities.map((a) => a._id);
            if (amenityIds.length > 0) {
                filter.amenity_ids = { $all: amenityIds };
            }
        }
        const cacheKey = `properties:filter:${JSON.stringify(filter)}:${facilities || ""}`;
        properties = yield (0, cache_1.getOrSetCache)(cache_1.dataCache, cacheKey, () => __awaiter(void 0, void 0, void 0, function* () {
            return yield Property.find(filter).populate("amenity_ids", "name key icon category subCategory");
        }));
        res.json(properties);
    }
    catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});
exports.filterProperties = filterProperties;
const getPropertyById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid Property ID format." });
        }
        const cacheKey = `property:${id}`;
        const property = yield (0, cache_1.getOrSetCache)(cache_1.dataCache, cacheKey, () => __awaiter(void 0, void 0, void 0, function* () {
            return yield Property.findById(id).populate("amenity_ids", "name key icon category subCategory");
        }));
        if (!property || property.deleted) {
            return res.status(404).json({ message: "Property not found." });
        }
        res.json(property);
    }
    catch (error) {
        res.status(500).json({ error: "Invalid ID or server error." });
    }
});
exports.getPropertyById = getPropertyById;
const updatePropertyAmenities = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { amenity_ids } = req.body;
        const updated = yield Property.findByIdAndUpdate(id, { $set: { amenity_ids } }, { new: true }).populate("amenity_ids", "name key icon category subCategory");
        cache_1.dataCache.del(`property:${id}`);
        (0, cache_1.deleteCacheByPattern)(cache_1.dataCache, "properties:");
        res.json({ message: "Update successful", updated });
    }
    catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});
exports.updatePropertyAmenities = updatePropertyAmenities;
