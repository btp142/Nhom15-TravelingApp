import NodeCache from "node-cache";


export const dataCache = new NodeCache({
  stdTTL: 300, // 5 phút
  checkperiod: 60,
  useClones: false, // tối ưu performance
});


export const sessionCache = new NodeCache({
  stdTTL: 1800, // 30 phút - tự động đăng xuất sau 30 phút không hoạt động
  checkperiod: 120,
  useClones: false,
});

/**
 * Helper function: Get data from cache, nếu không có thì gọi callback để lấy data
 */
export async function getOrSetCache<T>(
  cache: NodeCache,
  key: string,
  callback: () => Promise<T>,
  ttl?: number
): Promise<T> {
  // Kiểm tra cache
  const cachedData = cache.get<T>(key);
  if (cachedData !== undefined) {
    console.log(`[Cache HIT] ${key}`);
    return cachedData;
  }

  // Cache miss - lấy data mới
  console.log(`[Cache MISS] ${key}`);
  const data = await callback();
  
  // Lưu vào cache
  if (ttl) {
    cache.set(key, data, ttl);
  } else {
    cache.set(key, data);
  }
  
  return data;
}

/**
 * Helper function: Xóa cache theo pattern (ví dụ: xóa tất cả cache của properties)
 */
export function deleteCacheByPattern(cache: NodeCache, pattern: string): void {
  const keys = cache.keys();
  const matchedKeys = keys.filter((key) => key.includes(pattern));
  
  if (matchedKeys.length > 0) {
    cache.del(matchedKeys);
    console.log(`[Cache DELETE] Removed ${matchedKeys.length} keys matching "${pattern}"`);
  }
}

/**
 * Helper function: Làm mới session timeout (khi user có hoạt động)
 */
export function refreshSession(userId: string): void {
  const sessionKey = `session:${userId}`;
  const sessionData = sessionCache.get(sessionKey);
  
  if (sessionData) {
    // Reset TTL về 30 phút
    sessionCache.ttl(sessionKey, 1800);
    console.log(`[Session REFRESH] User ${userId}`);
  }
}

/**
 * Helper function: Tạo session mới khi user login
 */
export function createSession(userId: string, userData: any): void {
  const sessionKey = `session:${userId}`;
  sessionCache.set(sessionKey, userData, 1800); // 30 phút
  console.log(`[Session CREATE] User ${userId}`);
}

/**
 * Helper function: Xóa session khi user logout
 */
export function deleteSession(userId: string): void {
  const sessionKey = `session:${userId}`;
  sessionCache.del(sessionKey);
  console.log(`[Session DELETE] User ${userId}`);
}

/**
 * Helper function: Kiểm tra session có tồn tại không
 */
export function hasSession(userId: string): boolean {
  const sessionKey = `session:${userId}`;
  return sessionCache.has(sessionKey);
}

// Event listeners để log khi cache expire
dataCache.on("expired", (key, value) => {
  console.log(`[Cache EXPIRED] ${key}`);
});

sessionCache.on("expired", (key, value) => {
  console.log(`[Session EXPIRED] ${key} - User đã tự động đăng xuất`);
});
