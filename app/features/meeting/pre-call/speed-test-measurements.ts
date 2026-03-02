/**
 * Manual Fetch-Based Speed Test Measurements
 *
 * This module provides network speed measurement functions using manual fetch
 * and performance.now() timing. This approach is more robust than using the
 * PerformanceResourceTiming API, which can be blocked by browser security
 * policies or missing Timing-Allow-Origin headers.
 *
 * All speed values are returned in Mbps (Megabits per second).
 * Latency values are returned in milliseconds.
 */

import { logger } from "@/core/utils/logger";

//#region Constants

/**
 * Cloudflare Speed Test API endpoints
 * These endpoints are publicly available and hosted on Cloudflare's edge network
 */
const CLOUDFLARE_ENDPOINTS = {
    /** Download endpoint - accepts `bytes` query parameter */
    DOWNLOAD: 'https://speed.cloudflare.com/__down',
    /** Upload endpoint - accepts POST request with body */
    UPLOAD: 'https://speed.cloudflare.com/__up',
} as const;

/**
 * Test configuration for download speed measurements
 * Multiple sizes help smooth out network fluctuations
 */
const DOWNLOAD_TEST_CONFIG = {
    /** File sizes to test (in bytes): 100KB, 1MB, 5MB */
    sizes: [100_000, 1_000_000, 5_000_000] as const,
} as const;

/**
 * Test configuration for upload speed measurements
 * Smaller sizes for upload to avoid timeout issues
 */
const UPLOAD_TEST_CONFIG = {
    /** Payload sizes to test (in bytes): 100KB, 500KB, 1MB */
    sizes: [100_000, 500_000, 1_000_000] as const,
} as const;

/**
 * Test configuration for latency measurements
 */
const LATENCY_TEST_CONFIG = {
    /** Number of ping requests to make */
    iterations: 5,
} as const;

//#endregion

//#region Types

/**
 * Progress callback function type
 * @param speed - Current speed measurement in Mbps
 */
export type ProgressCallback = (speed: number) => void;

/**
 * Result of a single measurement attempt
 */
interface MeasurementResult {
    success: boolean;
    speed?: number;
    error?: string;
}

//#endregion

//#region Utility Functions

/**
 * Convert bytes to Megabits
 * @param bytes - Number of bytes
 * @returns Number of Megabits
 */
function bytesToMegabits(bytes: number): number {
    return (bytes * 8) / 1_000_000;
}

/**
 * Calculate speed in Mbps from bytes and duration
 * @param bytes - Number of bytes transferred
 * @param durationSeconds - Duration of transfer in seconds
 * @returns Speed in Mbps
 */
function calculateSpeedMbps(bytes: number, durationSeconds: number): number {
    if (durationSeconds <= 0) return 0;
    return bytesToMegabits(bytes) / durationSeconds;
}

/**
 * Calculate the average of an array of numbers
 * @param values - Array of numeric values
 * @returns Average value, or 0 if array is empty
 */
function average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Calculate the median of an array of numbers
 * More resistant to outliers than average
 * @param values - Array of numeric values
 * @returns Median value, or 0 if array is empty
 */
function median(values: number[]): number {
    if (values.length === 0) return 0;

    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    return sorted.length % 2 !== 0
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Generate a cache-busting URL with timestamp
 * @param baseUrl - The base URL to append the cache-buster to
 * @returns URL with cache-busting query parameter
 */
function withCacheBuster(baseUrl: string): string {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}_=${Date.now()}`;
}

//#endregion

//#region Core Measurement Functions

/**
 * Measure download speed for a specific file size
 *
 * @param bytes - Number of bytes to download
 * @param onProgress - Optional callback for progress updates
 * @returns Measurement result with speed in Mbps
 */
async function measureDownloadSize(
    bytes: number,
    onProgress?: ProgressCallback
): Promise<MeasurementResult> {
    const url = withCacheBuster(`${CLOUDFLARE_ENDPOINTS.DOWNLOAD}?bytes=${bytes}`);

    try {
        // Record start time
        const startTime = performance.now();

        // Fetch and wait for complete download
        const response = await fetch(url, {
            method: 'GET',
            cache: 'no-store',
        });

        if (!response.ok) {
            return {
                success: false,
                error: `HTTP ${response.status}: ${response.statusText}`,
            };
        }

        // Wait for all data to be received
        await response.arrayBuffer();

        // Calculate duration
        const endTime = performance.now();
        const durationSeconds = (endTime - startTime) / 1000;

        // Calculate speed
        const speedMbps = calculateSpeedMbps(bytes, durationSeconds);

        // Report progress
        onProgress?.(speedMbps);

        logger.debug(`[SpeedTest] Download ${bytes} bytes: ${speedMbps.toFixed(2)} Mbps`);

        return { success: true, speed: speedMbps };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[SpeedTest] Download test failed for ${bytes} bytes:`, errorMessage);
        return { success: false, error: errorMessage };
    }
}

/**
 * Measure upload speed for a specific payload size
 *
 * @param bytes - Number of bytes to upload
 * @param onProgress - Optional callback for progress updates
 * @returns Measurement result with speed in Mbps
 */
async function measureUploadSize(
    bytes: number,
    onProgress?: ProgressCallback
): Promise<MeasurementResult> {
    try {
        // Create dummy payload
        const payload = new Uint8Array(bytes);

        // Record start time
        const startTime = performance.now();

        // Upload and wait for server acknowledgment
        const response = await fetch(CLOUDFLARE_ENDPOINTS.UPLOAD, {
            method: 'POST',
            body: payload,
            cache: 'no-store',
        });

        if (!response.ok) {
            return {
                success: false,
                error: `HTTP ${response.status}: ${response.statusText}`,
            };
        }

        // Calculate duration
        const endTime = performance.now();
        const durationSeconds = (endTime - startTime) / 1000;

        // Calculate speed
        const speedMbps = calculateSpeedMbps(bytes, durationSeconds);

        // Report progress
        onProgress?.(speedMbps);

        logger.debug(`[SpeedTest] Upload ${bytes} bytes: ${speedMbps.toFixed(2)} Mbps`);

        return { success: true, speed: speedMbps };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[SpeedTest] Upload test failed for ${bytes} bytes:`, errorMessage);
        return { success: false, error: errorMessage };
    }
}

/**
 * Measure network latency using a minimal request
 *
 * @returns Measurement result with latency in milliseconds
 */
async function measureLatencyOnce(): Promise<number | null> {
    const url = withCacheBuster(`${CLOUDFLARE_ENDPOINTS.DOWNLOAD}?bytes=0`);

    try {
        const startTime = performance.now();

        const response = await fetch(url, {
            method: 'HEAD',
            cache: 'no-store',
        });

        const endTime = performance.now();

        if (!response.ok) {
            logger.warn(`[SpeedTest] Latency check failed: HTTP ${response.status}`);
            return null;
        }

        return endTime - startTime;
    } catch (error) {
        logger.error('[SpeedTest] Latency measurement failed:', error);
        return null;
    }
}

//#endregion

//#region Public API

/**
 * Measure download speed using multiple file sizes
 *
 * Performs download tests with progressively larger files and returns
 * the average speed. This approach provides more accurate results than
 * a single measurement by smoothing out network fluctuations.
 *
 * @param onProgress - Optional callback invoked after each measurement
 * @returns Average download speed in Mbps, or 0 if all tests fail
 *
 * @example
 * ```typescript
 * const speed = await measureDownloadSpeed((currentSpeed) => {
 *   console.log(`Current: ${currentSpeed.toFixed(2)} Mbps`);
 * });
 * console.log(`Final: ${speed.toFixed(2)} Mbps`);
 * ```
 */
export async function measureDownloadSpeed(
    onProgress?: ProgressCallback
): Promise<number> {
    const speeds: number[] = [];

    for (const size of DOWNLOAD_TEST_CONFIG.sizes) {
        const result = await measureDownloadSize(size, onProgress);

        if (result.success && result.speed !== undefined) {
            speeds.push(result.speed);
        }
    }

    const finalSpeed = average(speeds);
    logger.debug(`[SpeedTest] Final download speed: ${finalSpeed.toFixed(2)} Mbps`);

    return finalSpeed;
}

/**
 * Measure upload speed using multiple payload sizes
 *
 * Performs upload tests with progressively larger payloads and returns
 * the average speed. Smaller sizes are used compared to download tests
 * to avoid timeout issues on slower connections.
 *
 * @param onProgress - Optional callback invoked after each measurement
 * @returns Average upload speed in Mbps, or 0 if all tests fail
 *
 * @example
 * ```typescript
 * const speed = await measureUploadSpeed((currentSpeed) => {
 *   console.log(`Current: ${currentSpeed.toFixed(2)} Mbps`);
 * });
 * console.log(`Final: ${speed.toFixed(2)} Mbps`);
 * ```
 */
export async function measureUploadSpeed(
    onProgress?: ProgressCallback
): Promise<number> {
    const speeds: number[] = [];

    for (const size of UPLOAD_TEST_CONFIG.sizes) {
        const result = await measureUploadSize(size, onProgress);

        if (result.success && result.speed !== undefined) {
            speeds.push(result.speed);
        }
    }

    const finalSpeed = average(speeds);
    logger.debug(`[SpeedTest] Final upload speed: ${finalSpeed.toFixed(2)} Mbps`);

    return finalSpeed;
}

/**
 * Measure network latency (round-trip time)
 *
 * Performs multiple latency measurements and returns the median value.
 * Using median instead of average makes the result more resistant to
 * occasional network spikes.
 *
 * @returns Median latency in milliseconds, or 0 if all tests fail
 *
 * @example
 * ```typescript
 * const latency = await measureLatency();
 * console.log(`Latency: ${latency.toFixed(0)} ms`);
 * ```
 */
export async function measureLatency(): Promise<number> {
    const measurements: number[] = [];

    for (let i = 0; i < LATENCY_TEST_CONFIG.iterations; i++) {
        const latency = await measureLatencyOnce();

        if (latency !== null) {
            measurements.push(latency);
        }
    }

    const finalLatency = median(measurements);
    logger.debug(`[SpeedTest] Final latency: ${finalLatency.toFixed(0)} ms`);

    return finalLatency;
}

//#endregion
