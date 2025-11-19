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
exports.sessionCache = exports.dataCache = void 0;
exports.getOrSetCache = getOrSetCache;
exports.deleteCacheByPattern = deleteCacheByPattern;
exports.refreshSession = refreshSession;
exports.createSession = createSession;
exports.deleteSession = deleteSession;
exports.hasSession = hasSession;
const node_cache_1 = __importDefault(require("node-cache"));
exports.dataCache = new node_cache_1.default({
    stdTTL: 300,
    checkperiod: 60,
    useClones: false,
});
exports.sessionCache = new node_cache_1.default({
    stdTTL: 1800,
    checkperiod: 120,
    useClones: false,
});
function getOrSetCache(cache, key, callback, ttl) {
    return __awaiter(this, void 0, void 0, function* () {
        const cachedData = cache.get(key);
        if (cachedData !== undefined) {
            console.log(`[Cache HIT] ${key}`);
            return cachedData;
        }
        console.log(`[Cache MISS] ${key}`);
        const data = yield callback();
        if (ttl) {
            cache.set(key, data, ttl);
        }
        else {
            cache.set(key, data);
        }
        return data;
    });
}
function deleteCacheByPattern(cache, pattern) {
    const keys = cache.keys();
    const matchedKeys = keys.filter((key) => key.includes(pattern));
    if (matchedKeys.length > 0) {
        cache.del(matchedKeys);
        console.log(`[Cache DELETE] Removed ${matchedKeys.length} keys matching "${pattern}"`);
    }
}
function refreshSession(userId) {
    const sessionKey = `session:${userId}`;
    const sessionData = exports.sessionCache.get(sessionKey);
    if (sessionData) {
        exports.sessionCache.ttl(sessionKey, 1800);
        console.log(`[Session REFRESH] User ${userId}`);
    }
}
function createSession(userId, userData) {
    const sessionKey = `session:${userId}`;
    exports.sessionCache.set(sessionKey, userData, 1800);
    console.log(`[Session CREATE] User ${userId}`);
}
function deleteSession(userId) {
    const sessionKey = `session:${userId}`;
    exports.sessionCache.del(sessionKey);
    console.log(`[Session DELETE] User ${userId}`);
}
function hasSession(userId) {
    const sessionKey = `session:${userId}`;
    return exports.sessionCache.has(sessionKey);
}
exports.dataCache.on("expired", (key, value) => {
    console.log(`[Cache EXPIRED] ${key}`);
});
exports.sessionCache.on("expired", (key, value) => {
    console.log(`[Session EXPIRED] ${key} - User đã tự động đăng xuất`);
});
