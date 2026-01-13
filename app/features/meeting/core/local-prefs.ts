import { CAMERA_STATE_PREFERENCE_KEY, DEVICE_SETUP_COMPLETED_KEY, EARLY_SETUP_DISMISSED_KEY, MEETING_KEYS, MICROPHONE_STATE_PREFERENCE_KEY, SPEED_TEST_CACHE_KEY, SPEED_TEST_INTERVAL_MS } from "../constants";


/** Save active meeting ID to local storage. Pass null to clear. */
export function saveActiveMeetingId(meetingId: string | null) {
    if (meetingId === null) {
        localStorage.removeItem(MEETING_KEYS.ACTIVE_MEETING_ID);
    } else {
        localStorage.setItem(MEETING_KEYS.ACTIVE_MEETING_ID, meetingId);
    }
}

/** Get active meeting ID from local storage */
export function getActiveMeetingId(): string | null {
    const meetingId = localStorage.getItem(MEETING_KEYS.ACTIVE_MEETING_ID);
    if (!meetingId) return null;
    return meetingId;
}


export function saveCameraPref(enabled: boolean) {
    saveBooleanPref(CAMERA_STATE_PREFERENCE_KEY, enabled);
}

export function getCameraPref(): boolean {
    return getBooleanPref(CAMERA_STATE_PREFERENCE_KEY, true);
}

export function getMicPref(): boolean {
    return getBooleanPref(MICROPHONE_STATE_PREFERENCE_KEY, true);
}

export function saveMicPref(enabled: boolean) {
    saveBooleanPref(MICROPHONE_STATE_PREFERENCE_KEY, enabled);
}

export function getDeviceSetupCompleted(): boolean {
    return getBooleanPref(DEVICE_SETUP_COMPLETED_KEY, false);
}

export function saveDeviceSetupCompleted(completed: boolean) {
    saveBooleanPref(DEVICE_SETUP_COMPLETED_KEY, completed);
}

export function getEarlySetupDismissed(): boolean {
    return getBooleanPref(EARLY_SETUP_DISMISSED_KEY, false);
}

export function saveEarlySetupDismissed(dismissed: boolean) {
    saveBooleanPref(EARLY_SETUP_DISMISSED_KEY, dismissed);
}

//#region Speed Test Cache

export interface SpeedTestCache {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
    timestamp: number; // Unix timestamp in ms
}

/**
 * Get cached speed test result
 * Returns null if no cache exists
 */
export function getSpeedTestCache(): SpeedTestCache | null {
    const raw = localStorage.getItem(SPEED_TEST_CACHE_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as SpeedTestCache;
    } catch {
        return null;
    }
}

/**
 * Save speed test result to cache
 */
export function saveSpeedTestCache(downloadSpeedMbps: number, uploadSpeedMbps: number): void {
    const cache: SpeedTestCache = {
        downloadSpeedMbps,
        uploadSpeedMbps,
        timestamp: Date.now(),
    };
    localStorage.setItem(SPEED_TEST_CACHE_KEY, JSON.stringify(cache));
}

/**
 * Check if speed test should run based on interval
 * Returns true if no cache exists or cache is older than SPEED_TEST_INTERVAL_MS
 */
export function shouldRunSpeedTest(): boolean {
    const cache = getSpeedTestCache();
    if (!cache) return true;

    const elapsed = Date.now() - cache.timestamp;
    return elapsed >= SPEED_TEST_INTERVAL_MS;
}

/**
 * Get time until next speed test is needed (in milliseconds)
 * Returns 0 if test should run now
 */
export function getTimeUntilNextSpeedTest(): number {
    const cache = getSpeedTestCache();
    if (!cache) return 0;

    const elapsed = Date.now() - cache.timestamp;
    const remaining = SPEED_TEST_INTERVAL_MS - elapsed;
    return Math.max(0, remaining);
}

//#endregion

//#region Private Helpers
function getBooleanPref(key: string, defaultValue: boolean): boolean {
    const strVal = localStorage.getItem(key);
    if (strVal === "true") {
        return true;
    }
    else if (strVal === "false") {
        return false;
    }
    return defaultValue;
}

function saveBooleanPref(key: string, value: boolean) {
    const strVal = value ? "true" : "false";
    localStorage.setItem(key, strVal);
}
//#endregion