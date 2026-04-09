const STORAGE_KEY_PREFIX = "appt-expired-reminder:last-closed-at";

function buildStorageKey(facilityId: string, staffId: string): string {
    return `${STORAGE_KEY_PREFIX}:${facilityId}:${staffId}`;
}

export function getExpiredApptReminderLastClosedAt(facilityId: string, staffId: string): number | null {
    if (typeof window === "undefined") return null;

    try {
        const rawValue = window.localStorage.getItem(buildStorageKey(facilityId, staffId));
        if (!rawValue) return null;

        const parsed = Number(rawValue);
        if (!Number.isFinite(parsed) || parsed <= 0) {
            window.localStorage.removeItem(buildStorageKey(facilityId, staffId));
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}

export function setExpiredApptReminderLastClosedAt(facilityId: string, staffId: string, timestampMs: number): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.setItem(buildStorageKey(facilityId, staffId), String(timestampMs));
    }
    catch {
        // Ignore storage failures for this non-critical feature.
    }
}

export function clearExpiredApptReminderLastClosedAt(facilityId: string, staffId: string): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.removeItem(buildStorageKey(facilityId, staffId));
    }
    catch {
        // Ignore storage failures for this non-critical feature.
    }
}
