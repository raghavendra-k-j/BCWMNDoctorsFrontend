// Pre-join checks localStorage management

const STORAGE_KEY = 'meeting_prejoin_checks_completed';
const EXPIRY_DAYS = 30; // Checks are valid for 30 days

interface PreJoinCheckData {
    completed: boolean;
    timestamp: number;
    microphoneGranted: boolean;
    cameraGranted: boolean;
    speedTestPassed: boolean;
}

export function hasCompletedPreJoinChecks(): boolean {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return false;

        const parsed: PreJoinCheckData = JSON.parse(data);

        // Check if data has expired
        const now = Date.now();
        const expiryTime = parsed.timestamp + (EXPIRY_DAYS * 24 * 60 * 60 * 1000);

        if (now > expiryTime) {
            // Clear expired data
            clearPreJoinChecks();
            return false;
        }

        return parsed.completed;
    } catch (error) {
        console.error('Error reading pre-join checks from localStorage:', error);
        return false;
    }
}

export function savePreJoinChecksCompleted(
    microphoneGranted: boolean = true,
    cameraGranted: boolean = true,
    speedTestPassed: boolean = true
): void {
    try {
        const data: PreJoinCheckData = {
            completed: true,
            timestamp: Date.now(),
            microphoneGranted,
            cameraGranted,
            speedTestPassed,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving pre-join checks to localStorage:', error);
    }
}

export function clearPreJoinChecks(): void {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing pre-join checks from localStorage:', error);
    }
}

export function getPreJoinCheckData(): PreJoinCheckData | null {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return null;
        return JSON.parse(data);
    } catch (error) {
        console.error('Error getting pre-join check data:', error);
        return null;
    }
}
