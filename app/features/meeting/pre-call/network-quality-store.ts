/**
 * Network Quality Store
 *
 * Manages network speed test state and measurements for the pre-call experience.
 * Uses manual fetch-based measurements that work reliably across different
 * network environments without depending on PerformanceResourceTiming API.
 */

import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { PREF_KEYS } from "../constants";
import { SpeedTestPhase, type CachedSpeedTestResult, type SpeedTestProgress, type SpeedTestResult } from "./models";
import { measureDownloadSpeed, measureUploadSpeed, measureLatency } from "./speed-test-measurements";
import type { MeetingStore } from "../store";

export class NetworkQualityStore {
    meetingStore: MeetingStore;

    //#region Observable State

    /** Current state of the speed test (init, loading, data, error) */
    speedTestState: DataState<SpeedTestResult> = DataState.init();

    /** Live progress updates during speed test */
    speedTestProgress: SpeedTestProgress | null = null;

    /** Last completed speed test result */
    lastSpeedTestResult: SpeedTestResult | null = null;

    /** Timestamp of last completed speed test */
    lastSpeedTestTime: string | null = null;

    //#endregion

    //#region Private State

    private isMounted: boolean = false;
    private isTestRunning: boolean = false;
    private abortController: AbortController | null = null;

    //#endregion

    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;

        makeObservable(this, {
            speedTestState: observable.ref,
            speedTestProgress: observable.ref,
            lastSpeedTestResult: observable.ref,
            lastSpeedTestTime: observable.ref,
            shouldRunSpeedTest: computed,
            isSpeedTestRunning: computed,
        });
    }

    //#region Lifecycle

    mount(): void {
        if (this.isMounted) {
            logger.warn("[NetworkQualityStore] Already mounted");
            return;
        }

        logger.debug("[NetworkQualityStore] Mounting");
        this.isMounted = true;
        this.loadCachedSpeedTestResult();
        logger.debug("[NetworkQualityStore] Mounted");
    }

    unmount(): void {
        if (!this.isMounted) {
            logger.warn("[NetworkQualityStore] Not mounted");
            return;
        }

        logger.debug("[NetworkQualityStore] Unmounting");
        this.isMounted = false;

        // Abort any running test
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }

        this.isTestRunning = false;
        logger.debug("[NetworkQualityStore] Unmounted");
    }

    private loadCachedSpeedTestResult(): void {
        const cached = this.getCachedSpeedTestResult();
        if (cached) {
            runInAction(() => {
                this.lastSpeedTestResult = {
                    downloadSpeedMbps: cached.downloadSpeedMbps,
                    uploadSpeedMbps: cached.uploadSpeedMbps,
                };
                this.lastSpeedTestTime = cached.testedAt;
            });
            logger.debug("[NetworkQualityStore] Loaded cached result:", cached);
        }
    }

    //#endregion

    //#region Computed Properties

    get isSpeedTestRunning(): boolean {
        return this.speedTestState.isLoading;
    }

    get shouldRunSpeedTest(): boolean {
        const cached = this.getCachedSpeedTestResult();
        const cacheDuration = this.meetingStore.meetingConfig.speedTestCacheDurationMs;
        return !this.isCacheValid(cached, cacheDuration);
    }

    //#endregion

    //#region Speed Test Actions

    /**
     * Start the network speed test
     *
     * Executes three measurement phases in sequence:
     * 1. Latency measurement
     * 2. Download speed measurement
     * 3. Upload speed measurement
     *
     * Progress updates are emitted throughout the test via speedTestProgress.
     */
    async startSpeedTest(): Promise<void> {
        if (this.isSpeedTestRunning) {
            logger.warn("[NetworkQualityStore] Speed test already running");
            return;
        }

        // Create abort controller for this test run
        this.abortController = new AbortController();
        this.isTestRunning = true;

        try {
            // Initialize test state
            runInAction(() => {
                this.speedTestState = DataState.loading();
                this.speedTestProgress = this.createInitialProgress();
            });

            logger.debug("[NetworkQualityStore] Starting speed test");

            // Phase 1: Measure latency
            const latencyMs = await this.runLatencyPhase();

            // Check if test was aborted
            if (!this.isTestRunning) return;

            // Phase 2: Measure download speed
            const downloadSpeedMbps = await this.runDownloadPhase();

            // Check if test was aborted
            if (!this.isTestRunning) return;

            // Phase 3: Measure upload speed
            const uploadSpeedMbps = await this.runUploadPhase();

            // Check if test was aborted
            if (!this.isTestRunning) return;

            // Finalize results
            await this.finalizeResults(downloadSpeedMbps, uploadSpeedMbps, latencyMs);

        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                logger.debug("[NetworkQualityStore] Speed test was aborted");
                return;
            }

            logger.error("[NetworkQualityStore] Speed test failed:", error);
            runInAction(() => {
                this.speedTestState = DataState.error(toAppError(error));
                this.speedTestProgress = null;
            });
        } finally {
            this.isTestRunning = false;
            this.abortController = null;
        }
    }

    /**
     * Stop the currently running speed test
     */
    stopSpeedTest(): void {
        if (!this.isSpeedTestRunning) {
            logger.warn("[NetworkQualityStore] No speed test running");
            return;
        }

        logger.debug("[NetworkQualityStore] Stopping speed test");

        if (this.abortController) {
            this.abortController.abort();
        }

        this.isTestRunning = false;

        runInAction(() => {
            this.speedTestState = DataState.init();
            this.speedTestProgress = null;
        });
    }

    //#endregion

    //#region Measurement Phases

    /**
     * Run the latency measurement phase
     * @returns Measured latency in milliseconds
     */
    private async runLatencyPhase(): Promise<number> {
        this.updateProgress({
            phase: SpeedTestPhase.LATENCY,
            phaseLabel: 'Testing connection latency...',
            completedSteps: 0,
            progressPercent: 0,
        });

        const latencyMs = await measureLatency();

        this.updateProgress({
            latencyMs,
            completedSteps: 1,
            progressPercent: 33,
        });

        return latencyMs;
    }

    /**
     * Run the download speed measurement phase
     * @returns Measured download speed in Mbps
     */
    private async runDownloadPhase(): Promise<number> {
        this.updateProgress({
            phase: SpeedTestPhase.DOWNLOAD,
            phaseLabel: 'Measuring download speed...',
        });

        let currentSpeed = 0;

        const downloadSpeedMbps = await measureDownloadSpeed((speed) => {
            currentSpeed = speed;
            this.updateProgress({
                downloadSpeedMbps: speed,
            });
        });

        // Ensure final speed is captured
        if (currentSpeed !== downloadSpeedMbps) {
            this.updateProgress({
                downloadSpeedMbps,
            });
        }

        this.updateProgress({
            completedSteps: 2,
            progressPercent: 66,
        });

        return downloadSpeedMbps;
    }

    /**
     * Run the upload speed measurement phase
     * @returns Measured upload speed in Mbps
     */
    private async runUploadPhase(): Promise<number> {
        this.updateProgress({
            phase: SpeedTestPhase.UPLOAD,
            phaseLabel: 'Measuring upload speed...',
        });

        let currentSpeed = 0;

        const uploadSpeedMbps = await measureUploadSpeed((speed) => {
            currentSpeed = speed;
            this.updateProgress({
                uploadSpeedMbps: speed,
            });
        });

        // Ensure final speed is captured
        if (currentSpeed !== uploadSpeedMbps) {
            this.updateProgress({
                uploadSpeedMbps,
            });
        }

        this.updateProgress({
            completedSteps: 3,
            progressPercent: 99, // Will be 100% after finalization
        });

        return uploadSpeedMbps;
    }

    /**
     * Finalize and cache the speed test results
     */
    private async finalizeResults(
        downloadSpeedMbps: number,
        uploadSpeedMbps: number,
        latencyMs: number
    ): Promise<void> {
        const testedAt = new Date().toISOString();

        const result: SpeedTestResult = {
            downloadSpeedMbps,
            uploadSpeedMbps,
        };

        // Cache the results
        this.setCachedSpeedTestResult({
            downloadSpeedMbps,
            uploadSpeedMbps,
            testedAt,
        });

        // Update state with final results
        runInAction(() => {
            this.speedTestState = DataState.data(result);
            this.lastSpeedTestResult = result;
            this.lastSpeedTestTime = testedAt;

            // Final progress update
            this.speedTestProgress = {
                phase: SpeedTestPhase.COMPLETED,
                phaseLabel: 'Speed test completed!',
                downloadSpeedMbps,
                uploadSpeedMbps,
                latencyMs,
                completedSteps: 3,
                totalSteps: 3,
                progressPercent: 100,
            };
        });

        logger.debug("[NetworkQualityStore] Speed test completed:", result);
    }

    //#endregion

    //#region Progress Helpers

    /**
     * Create initial progress state
     */
    private createInitialProgress(): SpeedTestProgress {
        return {
            phase: SpeedTestPhase.IDLE,
            phaseLabel: 'Starting speed test...',
            downloadSpeedMbps: 0,
            uploadSpeedMbps: 0,
            latencyMs: 0,
            completedSteps: 0,
            totalSteps: 3,
            progressPercent: 0,
        };
    }

    /**
     * Update progress state with partial updates
     */
    private updateProgress(update: Partial<SpeedTestProgress>): void {
        runInAction(() => {
            this.speedTestProgress = {
                ...this.speedTestProgress!,
                ...update,
            };
        });
    }

    //#endregion

    //#region Caching Utilities

    private getCachedSpeedTestResult(): CachedSpeedTestResult | null {
        try {
            const cached = localStorage.getItem(PREF_KEYS.SPEED_TEST_CACHE);
            if (!cached) return null;
            return JSON.parse(cached) as CachedSpeedTestResult;
        } catch {
            return null;
        }
    }

    private setCachedSpeedTestResult(result: CachedSpeedTestResult): void {
        localStorage.setItem(PREF_KEYS.SPEED_TEST_CACHE, JSON.stringify(result));
    }

    private isCacheValid(cached: CachedSpeedTestResult | null, durationMs: number): boolean {
        if (!cached) return false;
        const testedAt = new Date(cached.testedAt).getTime();
        return (Date.now() - testedAt) < durationMs;
    }

    //#endregion
}
