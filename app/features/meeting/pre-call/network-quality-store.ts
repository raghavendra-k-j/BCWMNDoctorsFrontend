import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { networkSpeedTestDownloadEndpoint, networkSpeedTestUploadEndpoint } from "@/features/shared/endpoints/common";
import { apiUrl } from "@/infra/api/api";
import { DataState } from "@/ui/utils/data-state";
import { InternetSpeedTester, type SpeedTestResult, type SpeedTestUpdate } from 'internet-speed-tester';
import { computed, makeObservable, observable, runInAction } from "mobx";
import { PREF_KEYS } from "../constants";
import type { CachedSpeedTestResult } from "./models";
import type { MeetingStore } from "../store";

export class NetworkQualityStore {
    meetingStore: MeetingStore;

    // Speed Test State
    speedTestState: DataState<SpeedTestResult> = DataState.init();
    speedTestProgress: SpeedTestUpdate | null = null;
    lastSpeedTestResult: SpeedTestResult | null = null;
    lastSpeedTestTime: string | null = null;

    private _networkSpeedTester: InternetSpeedTester | null = null;
    private isMounted: boolean = false;

    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;

        // Bind event handlers
        this.onSpeedTestProgress = this.onSpeedTestProgress.bind(this);
        this.onSpeedTestComplete = this.onSpeedTestComplete.bind(this);
        this.onSpeedTestError = this.onSpeedTestError.bind(this);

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
            logger.warn("NetworkQualityStore is already mounted");
            return;
        }
        logger.debug("NetworkQualityStore mounting");
        this.isMounted = true;

        // Add speed test event listeners
        this.networkSpeedTester.addEventListener("progress", this.onSpeedTestProgress as EventListener);
        this.networkSpeedTester.addEventListener("complete", this.onSpeedTestComplete as EventListener);
        this.networkSpeedTester.addEventListener("error", this.onSpeedTestError as EventListener);

        this.loadCachedSpeedTestResult();
        logger.debug("NetworkQualityStore mounted");
    }

    unmount(): void {
        if (!this.isMounted) {
            logger.warn("NetworkQualityStore is not mounted");
            return;
        }
        logger.debug("NetworkQualityStore unmounting");
        this.isMounted = false;

        // Remove speed test event listeners
        if (this._networkSpeedTester) {
            this._networkSpeedTester.removeEventListener("progress", this.onSpeedTestProgress as EventListener);
            this._networkSpeedTester.removeEventListener("complete", this.onSpeedTestComplete as EventListener);
            this._networkSpeedTester.removeEventListener("error", this.onSpeedTestError as EventListener);
        }
        logger.debug("NetworkQualityStore unmounted");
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
        }
    }
    //#endregion

    //#region Getters
    get networkSpeedTester(): InternetSpeedTester {
        if (!this._networkSpeedTester) {
            this._networkSpeedTester = new InternetSpeedTester({
                downloadUrl: apiUrl({ path: networkSpeedTestDownloadEndpoint }),
                uploadUrl: apiUrl({ path: networkSpeedTestUploadEndpoint })
            });
        }
        return this._networkSpeedTester;
    }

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
    async startSpeedTest(): Promise<void> {
        if (this.isSpeedTestRunning) {
            logger.warn("Speed test is already running");
            return;
        }

        try {
            runInAction(() => {
                this.speedTestState = DataState.loading();
                this.speedTestProgress = null;
            });

            const result = await this.networkSpeedTester.startTest();

            const testedAt = new Date().toISOString();
            this.setCachedSpeedTestResult({
                downloadSpeedMbps: result.downloadSpeedMbps,
                uploadSpeedMbps: result.uploadSpeedMbps,
                testedAt,
            });

            runInAction(() => {
                this.speedTestState = DataState.data(result);
                this.lastSpeedTestResult = result;
                this.lastSpeedTestTime = testedAt;
            });
        } catch (error) {
            logger.error("Speed test failed", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.speedTestState = DataState.error(appError);
            });
        }
    }

    stopSpeedTest(): void {
        if (!this.isSpeedTestRunning) {
            logger.warn("No speed test is running");
            return;
        }

        this.networkSpeedTester.stop();
        runInAction(() => {
            this.speedTestState = DataState.init();
            this.speedTestProgress = null;
        });
    }

    private onSpeedTestProgress(event: CustomEvent<SpeedTestUpdate>): void {
        runInAction(() => {
            this.speedTestProgress = event.detail;
        });
        logger.debug("Speed test progress", event.detail);
    }

    private onSpeedTestComplete(event: CustomEvent<SpeedTestResult>): void {
        logger.debug("Speed test complete", event.detail);
    }

    private onSpeedTestError(event: CustomEvent<Error>): void {
        logger.error("Speed test error", event.detail);
    }
    //#endregion


    //#region Caching Utils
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
