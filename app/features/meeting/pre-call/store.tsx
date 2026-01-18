import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { generateMeetingToken } from "@/domain/appt/services/meeting-service";
import { networkSpeedTestDownloadEndpoint, networkSpeedTestUploadEndpoint } from "@/features/shared/endpoints/common";
import { meetingNamespace } from "@/i18n/namespaces";
import { apiUrl } from "@/infra/api/api";
import { DataState } from "@/ui/utils/data-state";
import type { LocalAudioTrack, LocalVideoTrack } from "@zoom/videosdk";
import type { TFunction } from "i18next";
import { InternetSpeedTester, type SpeedTestResult, type SpeedTestUpdate } from 'internet-speed-tester';
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { LocalParticipant, MeetingStartCountdown } from "../models";
import type { MeetingStore } from "../store";
import { validateGuestName } from "../ui-utils";
import type { MeetingZoneStore } from "../zone-store";
import { DeviceSetupStore } from "./device-setup-store";
import { PreCallPhase, type JoinIssue } from "./models";
import { getCachedSpeedTestResult, isCacheValid, setCachedSpeedTestResult } from "./speed-test-cache";


//#region Context and Hook
export const PreCallContext = createContext<PreCallStore | null>(null);
export const usePreCallStore = () => {
    const store = useContext(PreCallContext);
    if (!store) {
        throw new Error("usePreCallStore must be used within a PreCallContext.Provider");
    }
    return store;
}
//#endregion


export class PreCallStore {

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    currentPhase: PreCallPhase = PreCallPhase.APPOINTMENT_DETAILS;

    // Guest Name and Error
    guestName: string = "";
    guestNameError: string | null = null;

    // Device Setup
    deviceSetupStore: DeviceSetupStore;
    prepareJoinState: DataState<void> = DataState.init();

    // Countdown Timer
    countdown: MeetingStartCountdown = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalSeconds: 0,
        isPast: false,
        isEnded: false,
    };
    countdownTimer: number | null = null;


    // Video Preview
    localVideoTrack: LocalVideoTrack | null = null;
    localAudioTrack: LocalAudioTrack | null = null;
    videoPreviewElement: HTMLVideoElement | null = null;
    isVideoOn: boolean = false;
    isAudioOn: boolean = false;
    videoToggleState: DataState<void> = DataState.init();
    audioToggleState: DataState<void> = DataState.init();

    // Speed Test State
    speedTestState: DataState<SpeedTestResult> = DataState.init();
    speedTestProgress: SpeedTestUpdate | null = null;
    lastSpeedTestResult: SpeedTestResult | null = null;
    lastSpeedTestTime: string | null = null;

    // Join Issues Modal
    showJoinIssuesModal: boolean = false;

    private _networkSpeedTester: InternetSpeedTester | null = null;
    private isMounted: boolean = false;


    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;
        this.deviceSetupStore = new DeviceSetupStore({ preCallStore: this });

        // Bind event handlers
        this.onSpeedTestProgress = this.onSpeedTestProgress.bind(this);
        this.onSpeedTestComplete = this.onSpeedTestComplete.bind(this);
        this.onSpeedTestError = this.onSpeedTestError.bind(this);

        makeObservable(this, {
            // Phase
            currentPhase: observable.ref,

            // Guest
            guestName: observable.ref,
            guestNameError: observable.ref,

            // Device Setup
            deviceSetupStore: observable.ref,

            // Countdown
            countdown: observable.ref,
            countdownTimer: observable.ref,
            isMeetingTime: computed,

            // Preview
            isVideoOn: observable.ref,
            isAudioOn: observable.ref,
            videoToggleState: observable.ref,
            audioToggleState: observable.ref,

            // Speed Test
            speedTestState: observable.ref,
            speedTestProgress: observable.ref,
            lastSpeedTestResult: observable.ref,
            lastSpeedTestTime: observable.ref,
            shouldRunSpeedTest: computed,

            // Join Issues
            showJoinIssuesModal: observable.ref,
        });
    }


    //#region Lifecycle
    mount(): void {
        if (this.isMounted) {
            logger.warn("PreCallStore is already mounted");
            return;
        }
        logger.debug("PreCallStore mounting");
        this.isMounted = true;

        // Add speed test event listeners
        this.networkSpeedTester.addEventListener("progress", this.onSpeedTestProgress as EventListener);
        this.networkSpeedTester.addEventListener("complete", this.onSpeedTestComplete as EventListener);
        this.networkSpeedTester.addEventListener("error", this.onSpeedTestError as EventListener);

        this.loadCachedSpeedTestResult();
        this.startCountdownTimerIfNeeded();
        if (this.meetingStore.autoJoin) {
            runInAction(() => {
                this.currentPhase = PreCallPhase.DEVICE_SETUP;
            });
        }

        // Mount device setup store
        this.deviceSetupStore.mount();
        logger.debug("PreCallStore mounted");
    }

    private loadCachedSpeedTestResult(): void {
        const cached = getCachedSpeedTestResult();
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

    unmount(): void {
        if (!this.isMounted) {
            logger.warn("PreCallStore is not mounted");
            return;
        }
        logger.debug("PreCallStore unmounting");
        this.isMounted = false;

        // Unmount device setup store
        this.deviceSetupStore.unmount();

        // Remove speed test event listeners
        if (this._networkSpeedTester) {
            this._networkSpeedTester.removeEventListener("progress", this.onSpeedTestProgress as EventListener);
            this._networkSpeedTester.removeEventListener("complete", this.onSpeedTestComplete as EventListener);
            this._networkSpeedTester.removeEventListener("error", this.onSpeedTestError as EventListener);
        }

        this.stopCountdownTimerIfNeeded();
        logger.debug("PreCallStore unmounted");
    }
    //#endregion



    //#region Common Getters
    get t(): TFunction {
        return this.meetingStore.t;
    }


    get isMeetingTime(): boolean {
        return this.countdown.isPast && !this.countdown.isEnded;
    }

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
        const cached = getCachedSpeedTestResult();
        const cacheDuration = this.meetingStore.meetingConfig.speedTestCacheDurationMs;
        return !isCacheValid(cached, cacheDuration);
    }
    //#endregion


    //#region Speed Test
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
            setCachedSpeedTestResult({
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



    //#region Phase Navigation
    goToDeviceSetup(): void {
        // Update the guest name
        if (this.meetingStore.optLocalParticipant === null) {
            // No Participant found, Update guest name to trigger errors
            this.setGuestName(this.guestName);
            if (this.guestNameError) {
                // Guest name is invalid, Stop here
                return;
            }
        }

        // Update the phase as device setup
        runInAction(() => {
            this.currentPhase = PreCallPhase.DEVICE_SETUP;
        });
    }

    goToAppointmentDetails(): void {
        runInAction(() => {
            this.currentPhase = PreCallPhase.APPOINTMENT_DETAILS;
        });
    }
    //#endregion


    //#region Guest Name
    setGuestName(value: string): void {
        runInAction(() => {
            this.guestName = value;
            const error = validateGuestName(value);
            this.guestNameError = error ? this.t(error, { ns: meetingNamespace }) : null;
        });
    }
    //#endregion


    //#region Validate Join Meeting
    updateParticipantValidation(): boolean {
        const localParticipant = this.meetingStore.optLocalParticipant;
        if (!localParticipant) {
            this.setGuestName(this.guestName);
            return this.guestNameError === null;
        }
        else {
            runInAction(() => {
                this.guestNameError = null;
            });
            return true;
        }
    }

    validateJoinMeeting(): boolean {
        return this.updateParticipantValidation();
    }

    getJoinIssues(): JoinIssue[] {
        const issues: JoinIssue[] = [];
        const config = this.meetingStore.meetingConfig;
        const zone = this.meetingZone;
        const details = this.meetingStore.meetingDetails;

        if (details.apptStatus.isCompleted) {
            issues.push({
                type: 'appt_completed',
                titleKey: 'joinIssues.apptCompleted.title',
                descriptionKey: 'joinIssues.apptCompleted.description',
            });
        }

        if (!details.apptStatus.isConfirmed && !details.apptStatus.isCompleted) {
            issues.push({
                type: 'appt_not_confirmed',
                titleKey: 'joinIssues.apptNotConfirmed.title',
                descriptionKey: 'joinIssues.apptNotConfirmed.description',
            });
        }

        if (config.requiredDevicePermissions.includes('camera') && !zone.isCameraPermissionGranted) {
            issues.push({
                type: 'camera_required',
                titleKey: 'joinIssues.cameraRequired.title',
                descriptionKey: 'joinIssues.cameraRequired.description',
            });
        }

        if (config.requiredDevicePermissions.includes('microphone') && !zone.isMicrophonePermissionGranted) {
            issues.push({
                type: 'microphone_required',
                titleKey: 'joinIssues.microphoneRequired.title',
                descriptionKey: 'joinIssues.microphoneRequired.description',
            });
        }

        if (config.blockJoinOnLowBandwidth) {
            if (!this.lastSpeedTestResult) {
                issues.push({
                    type: 'speed_test_required',
                    titleKey: 'joinIssues.speedTestRequired.title',
                    descriptionKey: 'joinIssues.speedTestRequired.description',
                });
            } else {
                if (this.lastSpeedTestResult.downloadSpeedMbps < config.minDownloadBandwidthMbps) {
                    issues.push({
                        type: 'download_speed_low',
                        titleKey: 'joinIssues.downloadSpeedLow.title',
                        descriptionKey: 'joinIssues.downloadSpeedLow.description',
                    });
                }
                if (this.lastSpeedTestResult.uploadSpeedMbps < config.minUploadBandwidthMbps) {
                    issues.push({
                        type: 'upload_speed_low',
                        titleKey: 'joinIssues.uploadSpeedLow.title',
                        descriptionKey: 'joinIssues.uploadSpeedLow.description',
                    });
                }
            }
        }

        return issues;
    }

    openJoinIssuesModal(): void {
        runInAction(() => {
            this.showJoinIssuesModal = true;
        });
    }

    closeJoinIssuesModal(): void {
        runInAction(() => {
            this.showJoinIssuesModal = false;
        });
    }
    //#endregion


    //#region Join Meeting
    async joinMeeting(): Promise<void> {
        const issues = this.getJoinIssues();
        if (issues.length > 0) {
            this.openJoinIssuesModal();
            return;
        }

        if (!this.validateJoinMeeting()) {
            logger.debug("Join meeting validation failed.");
            return;
        }

        logger.debug("Joining meeting...");

        // Generate meeting token
        const meetingToken = await this.generateMeetingToken();
        if (!meetingToken) {
            return;
        }

        const meetingDetails = this.meetingStore.meetingDetails;
        let localParticipant: LocalParticipant;
        const existingParticipant = this.meetingStore.optLocalParticipant;
        if (existingParticipant) {
            localParticipant = existingParticipant;
        }
        else {
            localParticipant = {
                id: this.meetingStore._guestParticipantLocalId!,
                name: this.guestName,
                role: meetingDetails.attendeeRole,
                profilePictureUrl: null,
            };
        }

        runInAction(() => {
            this.prepareJoinState = DataState.data(undefined);
            this.meetingZone.enterCallRoom({
                localParticipant: localParticipant,
                meetingToken: meetingToken,
            });
        });
    }
    //#endregion


    //#region Generate Meeting Token
    private async generateMeetingToken() {
        try {
            logger.debug("Generating meeting token...");
            runInAction(() => {
                this.prepareJoinState = DataState.loading();
            });
            const guestUserId = this.meetingStore.meetingDetails.guestUserId;
            const meetingToken = (await generateMeetingToken(
                this.meetingStore.meetingLink,
                guestUserId,
                this.meetingStore.participantId,
                this.meetingStore.password
            )).getOrThrow();
            runInAction(() => {
                this.prepareJoinState = DataState.data(undefined);
            });
            logger.debug("Meeting token generated successfully.");
            return meetingToken;
        }
        catch (error) {
            logger.error("Failed to generate meeting token:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.prepareJoinState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Countdown Timer
    async startCountdownTimerIfNeeded(): Promise<void> {
        if (this.countdownTimer !== null) return;
        this.updateCountdown();
        this.countdownTimer = window.setInterval(() => this.updateCountdown(), 1000);
    }


    updateCountdown(): void {
        const { startsAt, endsAt } = this.meetingStore.meetingDetails;
        runInAction(() => {
            const now = new Date();
            const isEnded = now >= endsAt;
            const isPast = now >= startsAt;
            let totalSeconds = 0;
            let days = 0, hours = 0, minutes = 0, seconds = 0;
            if (!isEnded && !isPast) {
                const diffMs = startsAt.getTime() - now.getTime();
                totalSeconds = Math.floor(diffMs / 1000);
                days = Math.floor(totalSeconds / 86400);
                hours = Math.floor((totalSeconds % 86400) / 3600);
                minutes = Math.floor((totalSeconds % 3600) / 60);
                seconds = totalSeconds % 60;
            }
            this.countdown = {
                days,
                hours,
                minutes,
                seconds,
                totalSeconds,
                isPast,
                isEnded,
            };
        });
    }

    stopCountdownTimerIfNeeded(): void {
        if (this.countdownTimer !== null) {
            clearInterval(this.countdownTimer);
            this.countdownTimer = null;
        }
    }
    //#endregion

}