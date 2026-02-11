import { PREF_KEYS, MEETING_CONST } from "./constants";
import type { SpeedTestCache } from "./core/modals";

//#region Speed Test Cache
export function getSpeedTestCache(): SpeedTestCache | null {
    const raw = localStorage.getItem(PREF_KEYS.SPEED_TEST_CACHE);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as SpeedTestCache;
    } catch {
        return null;
    }
}

export function saveSpeedTestCache(downloadSpeedMbps: number, uploadSpeedMbps: number): void {
    const cache: SpeedTestCache = {
        downloadSpeedMbps,
        uploadSpeedMbps,
        timestamp: Date.now(),
    };
    localStorage.setItem(PREF_KEYS.SPEED_TEST_CACHE, JSON.stringify(cache));
}
//#endregion

//#region Speed Test Logic
export function shouldRunSpeedTest(): boolean {
    const cache = getSpeedTestCache();
    if (!cache) return true;
    const elapsed = Date.now() - cache.timestamp;
    return elapsed >= MEETING_CONST.SPEED_TEST_INTERVAL_MS;
}

/**
 * Get time until next speed test is needed (in milliseconds)
 * Returns 0 if test should run now
 */
export function getTimeUntilNextSpeedTest(): number {
    const cache = getSpeedTestCache();
    if (!cache) return 0;
    const elapsed = Date.now() - cache.timestamp;
    const remaining = MEETING_CONST.SPEED_TEST_INTERVAL_MS - elapsed;
    return Math.max(0, remaining);
}
//#endregion
