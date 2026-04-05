/**
 * Network Quality Store
 *
 * Manages network speed test state and measurements for the pre-call experience.
 * Uses manual fetch-based measurements that work reliably across different
 * network environments without depending on PerformanceResourceTiming API.
 */

import { toAppError } from "@/core/error/app-error-factory";
import type { TFunction } from "i18next";
import { logger } from "@/core/utils/logger";

// Environment flag to control showing test duration
const SHOW_SPEED_TEST_DURATION = import.meta.env.VITE_MEETING_SHOW_INTERNET_SPEED_TEST_DURATION === "true";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { PREF_KEYS } from "../constants";
import { SpeedTestPhase, SpeedTestErrorType, type CachedSpeedTestResult, type SpeedTestProgress, type SpeedTestResult, NetworkAssessmentStatus, type NetworkAssessment } from "./models";
import { computeNetworkAssessment } from "./network-assessment";
import type { MeetingStore } from "../store";
import { measureDownloadSpeed, measureUploadSpeed, measureLatency, isOnline, type MeasurementOutcome } from "./speed-test-measurements";
import { formatElapsedTime } from "@/features/common/apptmgmt/utils/appt-date-time-util";

//#region Types

/** Enhanced speed test result with error info */
interface SpeedTestOutcome {
    result?: SpeedTestResult;
    latencyMs?: number;
    error?: {
        type: SpeedTestErrorType;
        message: string;
    };
}

//#endregion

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

    /** The error type from the last failed test, null if no error */
    speedTestErrorType: SpeedTestErrorType | null = null;

    //#endregion

    //#region Private State

    private isMounted: boolean = false;
    private isTestRunning: boolean = false;
    private abortController: AbortController | null = null;
    private testStartTime: number | null = null;
    private countdownInterval: ReturnType<typeof setInterval> | null = null;

    //#endregion

    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;

        // Bind event handlers
        this.handleOnline = this.handleOnline.bind(this);
        this.handleOffline = this.handleOffline.bind(this);

        makeObservable(this, {
            speedTestState: observable.ref,
            speedTestProgress: observable.ref,
            lastSpeedTestResult: observable.ref,
            lastSpeedTestTime: observable.ref,
            speedTestErrorType: observable.ref,
            networkAssessment: computed,
            isJoinBlockedByNetwork: computed,
            requiresNetworkWarningAck: computed,
            shouldRunSpeedTest: computed,
            isSpeedTestRunning: computed,
        });
    }

    get t(): TFunction {
        return this.meetingStore.t;
    }

    //#region Lifecycle

    mount(): void {
        if (this.isMounted) {
            logger.warn("[NetworkQualityStore] Already mounted");
            return;
        }

        logger.debug("[NetworkQualityStore] Mounting");
        this.isMounted = true;

        // Listen for network status changes
        window.addEventListener('online', this.handleOnline);
        window.addEventListener('offline', this.handleOffline);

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

        // Remove network status listeners
        window.removeEventListener('online', this.handleOnline);
        window.removeEventListener('offline', this.handleOffline);

        // Abort any running test
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }

        this.isTestRunning = false;
        this.stopCountdownTimer();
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

    //#region Network Event Handlers

    private handleOnline(): void {
        logger.debug("[NetworkQualityStore] Network is online");
    }

    private handleOffline(): void {
        logger.debug("[NetworkQualityStore] Network is offline");

        // If test is running, abort it
        if (this.isTestRunning && this.abortController) {
            this.abortController.abort();
        }

        // Update UI to show offline state
        runInAction(() => {
            if (this.isSpeedTestRunning) {
                this.speedTestState = DataState.error(
                    toAppError(new Error('Connection lost'))
                );
                this.speedTestProgress = {
                    phase: SpeedTestPhase.IDLE,
                    phaseLabel: this.t("devices.internet.errors.connectionLost"),
                    downloadSpeedMbps: 0,
                    uploadSpeedMbps: 0,
                    latencyMs: 0,
                    completedSteps: 0,
                    totalSteps: 3,
                    progressPercent: 0,
                };
            }
        });

        this.isTestRunning = false;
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

    /**
     * Computed network assessment based on current state.
     * Uses the pure policy layer to normalize raw inputs into a consistent assessment.
     */
    get networkAssessment(): NetworkAssessment {
        return computeNetworkAssessment({
            lowBandwidthAction: this.meetingStore.meetingConfig.lowBandwidthAction,
            minDownloadBandwidthMbps: this.meetingStore.meetingConfig.minDownloadBandwidthMbps,
            minUploadBandwidthMbps: this.meetingStore.meetingConfig.minUploadBandwidthMbps,
            isTestRunning: this.isSpeedTestRunning,
            lastResult: this.lastSpeedTestResult,
            speedTestErrorType: this.speedTestErrorType,
            lastTestedAt: this.lastSpeedTestTime,
        });
    }

    /**
     * True when the network assessment status is TESTING or BLOCK or ERROR.
     * Used by PreCallStore and Join buttons to gate joining.
     */
    get isJoinBlockedByNetwork(): boolean {
        const status = this.networkAssessment.status;
        return (
            status === NetworkAssessmentStatus.TESTING ||
            status === NetworkAssessmentStatus.BLOCK ||
            status === NetworkAssessmentStatus.ERROR
        );
    }

    /**
     * True when the assessment is WARN and the user hasn't yet acknowledged.
     * PreCallStore uses this to show the warning confirmation toast.
     */
    get requiresNetworkWarningAck(): boolean {
        return this.networkAssessment.status === NetworkAssessmentStatus.WARN;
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

        // Check network before starting
        if (!isOnline()) {
            this.handleSpeedTestError(
                SpeedTestErrorType.NETWORK_OFFLINE,
                'No internet connection. Please check your network and try again.'
            );
            return;
        }

        this.abortController = new AbortController();
        this.isTestRunning = true;
        this.testStartTime = Date.now();

        try {
            // Initialize test state
            runInAction(() => {
                this.speedTestErrorType = null;
                this.speedTestState = DataState.loading();
                this.speedTestProgress = this.createInitialProgress();
            });

            logger.debug("[NetworkQualityStore] Starting speed test");

            // Start countdown timer
            this.startCountdownTimer();

            // Run phases with error tracking
            const outcome = await this.runAllPhases();

            if (!this.isTestRunning) return; // Aborted

            if (outcome.error) {
                this.handleSpeedTestError(outcome.error.type, outcome.error.message);
            } else if (outcome.result) {
                // Validate results before caching
                if (this.isValidResult(outcome.result)) {
                    this.finalizeResults(outcome.result, outcome.latencyMs || 0);
                } else {
                    this.handleSpeedTestError(
                        SpeedTestErrorType.ALL_TESTS_FAILED,
                        'Speed test completed but results are invalid. Please try again.'
                    );
                }
            }

        } catch (error) {
            this.handleSpeedTestError(
                SpeedTestErrorType.UNKNOWN,
                error instanceof Error ? error.message : 'An unexpected error occurred'
            );
        } finally {
            this.isTestRunning = false;
            this.abortController = null;
            this.stopCountdownTimer();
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
        this.stopCountdownTimer();
        this.testStartTime = null;

        runInAction(() => {
            // Restore last stable result if available, otherwise init
            if (this.lastSpeedTestResult) {
                this.speedTestState = DataState.data(this.lastSpeedTestResult);
            } else {
                this.speedTestState = DataState.init();
            }
            this.speedTestProgress = null;
            this.speedTestErrorType = null;
        });
    }

    //#endregion

    //#region Measurement Phases

    /**
     * Run all measurement phases and return combined outcome
     */
    private async runAllPhases(): Promise<SpeedTestOutcome> {
        // Phase 1: Latency
        const latencyOutcome = await this.runLatencyPhase();
        if (!this.isTestRunning) {
            return { error: { type: SpeedTestErrorType.CONNECTION_LOST, message: 'Test aborted' } };
        }

        if (!latencyOutcome.success && latencyOutcome.isNetworkError) {
            return {
                error: {
                    type: SpeedTestErrorType.CONNECTION_LOST,
                    message: latencyOutcome.error || 'Connection lost during latency test',
                }
            };
        }

        // Phase 2: Download
        const downloadOutcome = await this.runDownloadPhase();
        if (!this.isTestRunning) {
            return { error: { type: SpeedTestErrorType.CONNECTION_LOST, message: 'Test aborted' } };
        }

        if (!downloadOutcome.success && downloadOutcome.isNetworkError) {
            return {
                error: {
                    type: SpeedTestErrorType.CONNECTION_LOST,
                    message: downloadOutcome.error || 'Connection lost during download test',
                }
            };
        }

        // Phase 3: Upload
        const uploadOutcome = await this.runUploadPhase();
        if (!this.isTestRunning) {
            return { error: { type: SpeedTestErrorType.CONNECTION_LOST, message: 'Test aborted' } };
        }

        if (!uploadOutcome.success && uploadOutcome.isNetworkError) {
            return {
                error: {
                    type: SpeedTestErrorType.CONNECTION_LOST,
                    message: uploadOutcome.error || 'Connection lost during upload test',
                }
            };
        }

        // Check if both speeds are zero (all tests failed)
        if (downloadOutcome.speed === 0 && uploadOutcome.speed === 0) {
            return {
                error: {
                    type: SpeedTestErrorType.ALL_TESTS_FAILED,
                    message: 'Unable to measure network speed. Please check your connection.',
                }
            };
        }

        return {
            result: {
                downloadSpeedMbps: downloadOutcome.speed,
                uploadSpeedMbps: uploadOutcome.speed,
            },
            latencyMs: latencyOutcome.speed,
        };
    }

    /**
     * Run the latency measurement phase
     * @returns MeasurementOutcome with latency in milliseconds
     */
    private async runLatencyPhase(): Promise<MeasurementOutcome> {
        this.updateProgress({
            phase: SpeedTestPhase.LATENCY,
            completedSteps: 0,
            progressPercent: 0,
        });

        const outcome = await measureLatency();

        if (outcome.success) {
            this.updateProgress({
                latencyMs: outcome.speed,
                completedSteps: 1,
                progressPercent: 33,
            });
        }

        return outcome;
    }

    /**
     * Run the download speed measurement phase
     * @returns MeasurementOutcome with download speed in Mbps
     */
    private async runDownloadPhase(): Promise<MeasurementOutcome> {
        this.updateProgress({
            phase: SpeedTestPhase.DOWNLOAD,
        });

        const outcome = await measureDownloadSpeed((speed) => {
            this.updateProgress({
                downloadSpeedMbps: speed,
            });
        });

        // Ensure final speed is captured
        if (outcome.success) {
            this.updateProgress({
                downloadSpeedMbps: outcome.speed,
                completedSteps: 2,
                progressPercent: 66,
            });
        }

        return outcome;
    }

    /**
     * Run the upload speed measurement phase
     * @returns MeasurementOutcome with upload speed in Mbps
     */
    private async runUploadPhase(): Promise<MeasurementOutcome> {
        this.updateProgress({
            phase: SpeedTestPhase.UPLOAD,
        });

        const outcome = await measureUploadSpeed((speed) => {
            this.updateProgress({
                uploadSpeedMbps: speed,
            });
        });

        // Ensure final speed is captured
        if (outcome.success) {
            this.updateProgress({
                uploadSpeedMbps: outcome.speed,
                completedSteps: 3,
                progressPercent: 99, // Will be 100% after finalization
            });
        }

        return outcome;
    }

    /**
     * Finalize and cache the speed test results
     */
    private finalizeResults(result: SpeedTestResult, latencyMs: number): void {
        const testedAt = new Date().toISOString();

        // Calculate elapsed time
        const elapsedSeconds = this.testStartTime
            ? Math.floor((Date.now() - this.testStartTime) / 1000)
            : 0;
        const elapsedFormatted = formatElapsedTime(elapsedSeconds);

        // Cache the results
        this.setCachedSpeedTestResult({
            downloadSpeedMbps: result.downloadSpeedMbps,
            uploadSpeedMbps: result.uploadSpeedMbps,
            testedAt,
        });

        // Update state with final results
        runInAction(() => {
            this.speedTestErrorType = null;
            this.speedTestState = DataState.data(result);
            this.lastSpeedTestResult = result;
            this.lastSpeedTestTime = testedAt;

            // Final progress update with elapsed time (if enabled)
            const phaseLabel = SHOW_SPEED_TEST_DURATION
                ? this.t("devices.internet.completedJustNowDesc", { seconds: elapsedFormatted })
                : this.t("devices.internet.completedTimeAgoDesc", { timeAgo: this.t("common.justNow") });

            this.speedTestProgress = {
                phase: SpeedTestPhase.COMPLETED,
                phaseLabel,
                downloadSpeedMbps: result.downloadSpeedMbps,
                uploadSpeedMbps: result.uploadSpeedMbps,
                latencyMs,
                completedSteps: 3,
                totalSteps: 3,
                progressPercent: 100,
            };
        });

        logger.debug("[NetworkQualityStore] Speed test completed:", result);
    }

    //#endregion

    //#region Error Handling

    /**
     * Validate speed test result
     * At least one measurement should be non-zero
     */
    private isValidResult(result: SpeedTestResult): boolean {
        return result.downloadSpeedMbps > 0 || result.uploadSpeedMbps > 0;
    }

    /**
     * Handle speed test errors with proper UI state
     */
    private handleSpeedTestError(type: SpeedTestErrorType, message: string): void {
        logger.error(`[NetworkQualityStore] Speed test error (${type}):`, message);

        runInAction(() => {
            this.speedTestErrorType = type;
            this.speedTestState = DataState.error(toAppError(new Error(message)));
            this.speedTestProgress = {
                phase: SpeedTestPhase.IDLE,
                phaseLabel: this.getErrorPhaseLabel(type),
                downloadSpeedMbps: 0,
                uploadSpeedMbps: 0,
                latencyMs: 0,
                completedSteps: 0,
                totalSteps: 3,
                progressPercent: 0,
            };
        });
    }

    /**
     * Get user-friendly error message for phase label
     * Uses localized messages for better user experience
     */
    private getErrorPhaseLabel(type: SpeedTestErrorType): string {
        switch (type) {
            case SpeedTestErrorType.NETWORK_OFFLINE:
                return this.t("devices.internet.errors.offline");
            case SpeedTestErrorType.CONNECTION_LOST:
                return this.t("devices.internet.errors.connectionLost");
            case SpeedTestErrorType.ALL_TESTS_FAILED:
                return this.t("devices.internet.errors.allTestsFailed");
            case SpeedTestErrorType.TIMEOUT:
                return this.t("devices.internet.errors.timeout");
            default:
                return this.t("devices.internet.errors.unknown");
        }
    }

    //#endregion

    //#region Progress Helpers

    /**
     * Start the countdown timer that updates the phaseLabel with localized messages combined with current phase
     */
    private startCountdownTimer(): void {
        // Clear any existing interval
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }

        this.countdownInterval = setInterval(() => {
            if (!this.isTestRunning || !this.testStartTime || !this.speedTestProgress) {
                this.stopCountdownTimer();
                return;
            }

            const currentPhase = this.speedTestProgress.phase;

            // Build phase description
            const phaseDesc = this.getPhaseDescription(currentPhase);

            runInAction(() => {
                if (this.speedTestProgress) {
                    // Create new object to trigger observable.ref reactivity
                    this.speedTestProgress = {
                        ...this.speedTestProgress,
                        phaseLabel: phaseDesc,
                    };
                }
            });
        }, 1000);
    }

    /**
     * Get a short description for the current phase
     */
    private getPhaseDescription(phase: SpeedTestPhase): string {
        switch (phase) {
            case SpeedTestPhase.LATENCY:
                return this.t("devices.internet.phases.latency");
            case SpeedTestPhase.DOWNLOAD:
                return this.t("devices.internet.phases.download");
            case SpeedTestPhase.UPLOAD:
                return this.t("devices.internet.phases.upload");
            default:
                return this.t("devices.internet.phases.starting");
        }
    }

    /**
     * Stop the countdown timer
     */
    private stopCountdownTimer(): void {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
    }

    /**
     * Create initial progress state
     */
    private createInitialProgress(): SpeedTestProgress {
        return {
            phase: SpeedTestPhase.IDLE,
            phaseLabel: this.t("devices.internet.phases.starting"),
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
