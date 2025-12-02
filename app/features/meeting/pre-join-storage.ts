const PREJOIN_CHECKS_KEY = 'clinicmgmt_prejoin_checks';

interface PreJoinChecksData {
    cameraGranted: boolean;
    micGranted: boolean;
    networkTested: boolean;
    timestamp: number;
}

const EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours

export function savePreJoinChecksCompleted(
    cameraGranted: boolean,
    micGranted: boolean,
    networkTested: boolean
): void {
    const data: PreJoinChecksData = {
        cameraGranted,
        micGranted,
        networkTested,
        timestamp: Date.now()
    };
    localStorage.setItem(PREJOIN_CHECKS_KEY, JSON.stringify(data));
}

export function hasCompletedPreJoinChecks(): boolean {
    try {
        const stored = localStorage.getItem(PREJOIN_CHECKS_KEY);
        if (!stored) return false;

        const data = JSON.parse(stored) as PreJoinChecksData;

        // Check if expired
        if (Date.now() - data.timestamp > EXPIRY_TIME) {
            localStorage.removeItem(PREJOIN_CHECKS_KEY);
            return false;
        }

        return data.cameraGranted && data.micGranted && data.networkTested;
    } catch {
        return false;
    }
}

export function clearPreJoinChecks(): void {
    localStorage.removeItem(PREJOIN_CHECKS_KEY);
}
