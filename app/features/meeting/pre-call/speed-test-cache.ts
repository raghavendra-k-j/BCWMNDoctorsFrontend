import { SPEED_TEST_CACHE_KEY } from "../constants";
import type { CachedSpeedTestResult } from "./models";

export function getCachedSpeedTestResult(): CachedSpeedTestResult | null {
    try {
        const cached = localStorage.getItem(SPEED_TEST_CACHE_KEY);
        if (!cached) return null;
        return JSON.parse(cached) as CachedSpeedTestResult;
    } catch {
        return null;
    }
}

export function setCachedSpeedTestResult(result: CachedSpeedTestResult): void {
    localStorage.setItem(SPEED_TEST_CACHE_KEY, JSON.stringify(result));
}

export function isCacheValid(cached: CachedSpeedTestResult | null, durationMs: number): boolean {
    if (!cached) return false;
    const testedAt = new Date(cached.testedAt).getTime();
    return (Date.now() - testedAt) < durationMs;
}

export function clearCachedSpeedTestResult(): void {
    localStorage.removeItem(SPEED_TEST_CACHE_KEY);
}

export function formatLastTestedTime(isoDate: string): string {
    const testedAt = new Date(isoDate).getTime();
    const now = Date.now();
    const diffMs = now - testedAt;

    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
}
