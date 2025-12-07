import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { generateMeetingToken } from "@/domain/appt/services/meeting-service";
import { meetingNamespace } from "@/i18n/namespaces";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { InternetSpeedTester } from 'internet-speed-tester';
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES } from "../constants";
import {
    getDeviceSetupCompleted,
    getEarlySetupDismissed,
    getSpeedTestCache,
    saveCameraPref,
    saveDeviceSetupCompleted,
    saveEarlySetupDismissed,
    saveMicPref,
    saveSpeedTestCache,
    shouldRunSpeedTest
} from "../core/local-prefs";
import {
    getCameraPermissionState,
    getMicrophonePermissionState,
    requestCameraMicrophonePermission
} from "../core/permission-utils";
import type { LocalParticipant } from "../models";
import type { MeetingStore } from "../store";
import { validateGuestName } from "../ui-utils";
import type { MeetingZoneStore } from "../zone-store";
import { PreCallPhase, TestStatus } from "./models";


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

    // Device States
    isSettingsOpen: boolean = false;
    isMicOn: boolean = false;
    isCameraOn: boolean = false;
    cameraToggleState: DataState<void> = DataState.init();
    micToggleState: DataState<void> = DataState.init();
    prepareJoinState: DataState<void> = DataState.init();

    //#region Device Setup States (merged from TestCallSetupStore)
    hasCompletedDeviceSetup: boolean = false;
    isAutoTestRunning: boolean = false;
    isAutoTestAborted: boolean = false;

    // Permissions
    cameraPermission: PermissionState = 'prompt';
    micPermission: PermissionState = 'prompt';
    permissionStatus: TestStatus = TestStatus.IDLE;

    // Speed Test
    speedTestStatus: TestStatus = TestStatus.IDLE;
    downloadSpeed: number = 0;
    uploadSpeed: number = 0;
    speedTestProgress: number = 0;
    speedTestType: 'download' | 'upload' | 'idle' = 'idle';

    speakerTestStatus: TestStatus = TestStatus.IDLE;
    isPlayingSound: boolean = false;

    // Early Setup Modal
    showEarlySetupModal: boolean = true;

    // Countdown Timer State
    timeUntil: {
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
        totalSeconds: number;
        isPast: boolean;
        isEnded: boolean;
    } = { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isPast: false, isEnded: false };
    //#endregion

    //#region Private
    private audio: HTMLAudioElement | null = null;
    private speedTester: InternetSpeedTester;
    private countdownInterval: ReturnType<typeof setInterval> | null = null;
    //#endregion


    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;

        // Initialize speed tester
        this.speedTester = new InternetSpeedTester({
            downloadUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Brandenburger_Tor_abends.jpg',
            uploadUrl: 'https://httpbin.org/post'
        });

        // Load persisted preferences
        this.hasCompletedDeviceSetup = getDeviceSetupCompleted();

        // Load cached speed test results if within interval
        this.loadCachedSpeedTest();

        // Check if we should show early setup modal
        this.checkEarlySetupModal();

        // Initialize countdown timer
        this.updateTimeUntil();
        this.startCountdownTimer();

        makeObservable(this, {
            // Phase
            currentPhase: observable.ref,

            // Guest
            guestName: observable.ref,
            guestNameError: observable.ref,

            // Device States
            isSettingsOpen: observable.ref,
            isMicOn: observable.ref,
            isCameraOn: observable.ref,
            cameraToggleState: observable.ref,
            micToggleState: observable.ref,
            prepareJoinState: observable.ref,

            // Device Setup States
            hasCompletedDeviceSetup: observable.ref,
            isAutoTestRunning: observable.ref,
            isAutoTestAborted: observable.ref,
            cameraPermission: observable.ref,
            micPermission: observable.ref,
            permissionStatus: observable.ref,
            speedTestStatus: observable.ref,
            downloadSpeed: observable.ref,
            uploadSpeed: observable.ref,
            speedTestProgress: observable.ref,
            speedTestType: observable.ref,
            speakerTestStatus: observable.ref,
            isPlayingSound: observable.ref,
            showEarlySetupModal: observable.ref,
            timeUntil: observable.ref,

            // Computed
            isFirstTimeUser: computed,
            allTestsPassed: computed,
            canJoinMeeting: computed,
            isMeetingTime: computed,
        });

        // Initialize permissions state
        this.initPermissions();
    }


    //#region Lifecycle
    mount(): void {
        this.startCountdownTimer();
    }

    unmount(): void {
        // this.stopCountdownTimer();
    }
    //#endregion



    get t(): TFunction {
        return this.meetingStore.t;
    }

    //#region Computed Properties
    get isFirstTimeUser(): boolean {
        return !this.hasCompletedDeviceSetup;
    }

    get allTestsPassed(): boolean {
        return (
            this.permissionStatus === TestStatus.SUCCESS &&
            (this.speedTestStatus === TestStatus.SUCCESS || this.speedTestStatus === TestStatus.WARNING)
        );
    }

    get canJoinMeeting(): boolean {
        // Can join if: 
        // 1. All tests passed, OR
        // 2. User has completed setup before (returning user), OR
        // 3. User explicitly aborted tests
        return this.allTestsPassed || this.hasCompletedDeviceSetup || this.isAutoTestAborted;
    }

    get isMeetingTime(): boolean {
        return this.timeUntil.isPast;
    }
    //#endregion


    //#region Countdown Timer
    private startCountdownTimer(): void {
        this.countdownInterval = setInterval(() => {
            this.updateTimeUntil();
        }, 1000);
    }

    private updateTimeUntil(): void {
        const startsAt = this.meetingStore.meetingDetails.startsAt;
        const endsAt = this.meetingStore.meetingDetails.endsAt;
        const now = new Date();
        const diffStart = startsAt.getTime() - now.getTime();
        const diffEnd = endsAt.getTime() - now.getTime();
        const isEnded = diffEnd <= 0;

        if (diffStart <= 0) {
            runInAction(() => {
                this.timeUntil = { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isPast: true, isEnded };
            });
            // Stop timer once meeting has started (countdown complete)
            if (this.countdownInterval) {
                clearInterval(this.countdownInterval);
                this.countdownInterval = null;
            }
            return;
        }

        const totalSeconds = Math.floor(diffStart / 1000);
        const days = Math.floor(diffStart / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffStart % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diffStart % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = totalSeconds % 60;

        runInAction(() => {
            this.timeUntil = { days, hours, minutes, seconds, totalSeconds, isPast: false, isEnded: false };
        });
    }
    //#endregion


    //#region Phase Navigation
    goToDeviceSetup(): void {
        // Update the guest name
        if(this.meetingStore.optLocalParticipant === null) {
            // No Participant found, Update guest name to trigger errors
            this.setGuestName(this.guestName);
            if(this.guestNameError) {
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
            this.stopAutoTest();
        });
    }
    //#endregion


    //#region Early Setup Modal
    private checkEarlySetupModal(): void {
        // Don't show if already dismissed or setup completed
        if (getEarlySetupDismissed() || this.hasCompletedDeviceSetup) {
            return;
        }

        const startsAt = this.meetingStore.meetingDetails.startsAt;
        const now = new Date();
        const timeUntilMeeting = startsAt.getTime() - now.getTime();
        const thirtyMinutes = 30 * 60 * 1000;

        // Show modal if more than 30 minutes before meeting
        if (timeUntilMeeting > thirtyMinutes) {
            runInAction(() => {
                this.showEarlySetupModal = true;
            });
        }
    }

    dismissEarlySetupModal(): void {
        runInAction(() => {
            this.showEarlySetupModal = false;
            saveEarlySetupDismissed(true);
        });
    }

    acceptEarlySetup(): void {
        runInAction(() => {
            this.showEarlySetupModal = false;
            this.goToDeviceSetup();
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


    //#region Settings Toggle
    toggleSettings(): void {
        runInAction(() => {
            this.isSettingsOpen = !this.isSettingsOpen;
        });
    }
    //#endregion


    //#region Camera Toggle
    async toggleCamera() {
        if (!await this.meetingZone.shouldContinueCameraToggle()) {
            return;
        }
        runInAction(() => {
            this.isCameraOn = !this.isCameraOn;
        });
        saveCameraPref(this.isCameraOn);
    }
    //#endregion


    //#region Microphone Toggle
    async toggleMic(): Promise<void> {
        if (!await this.meetingZone.shouldContinueMicrophoneToggle()) {
            return;
        }
        runInAction(() => {
            this.isMicOn = !this.isMicOn;
        });
        saveMicPref(this.isMicOn);
    }
    //#endregion


    //#region Permissions
    private async initPermissions(): Promise<void> {
        const [camera, mic] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        runInAction(() => {
            this.cameraPermission = camera;
            this.micPermission = mic;
        });
    }

    async checkPermissions(): Promise<void> {
        runInAction(() => {
            this.permissionStatus = TestStatus.RUNNING;
        });

        try {
            const { camera, microphone } = await requestCameraMicrophonePermission();

            runInAction(() => {
                this.cameraPermission = camera;
                this.micPermission = microphone;

                if (camera === 'granted' && microphone === 'granted') {
                    this.permissionStatus = TestStatus.SUCCESS;
                } else {
                    this.permissionStatus = TestStatus.FAILURE;
                }
            });
        } catch (error) {
            logger.error("Permission check failed:", error);
            runInAction(() => {
                this.permissionStatus = TestStatus.FAILURE;
            });
        }
    }
    //#endregion


    //#region Speed Test

    /**
     * Load cached speed test results for display
     * Always loads if cache exists, sets SUCCESS/WARNING status to show green/yellow checkmark
     */
    private loadCachedSpeedTest(): void {
        const cache = getSpeedTestCache();
        if (cache) {
            // Load cached speeds for display
            this.downloadSpeed = cache.downloadSpeedMbps;
            this.uploadSpeed = cache.uploadSpeedMbps;

            // Determine status based on cached speed (shows checkmark)
            const minSpeed = 2; // Mbps for video calls
            if (cache.downloadSpeedMbps >= minSpeed && cache.uploadSpeedMbps >= minSpeed) {
                this.speedTestStatus = TestStatus.SUCCESS;
            } else {
                this.speedTestStatus = TestStatus.WARNING;
            }
        }
    }

    /**
     * Run speed test manually (user initiated or auto-test)
     * @param force - Force run even if cache is valid (for manual test)
     */
    async runSpeedTest(force: boolean = true): Promise<void> {
        if (this.speedTestStatus === TestStatus.RUNNING) return;

        // If not forced and we have valid cache, skip
        if (!force && !shouldRunSpeedTest()) {
            return;
        }

        runInAction(() => {
            this.speedTestStatus = TestStatus.RUNNING;
            this.speedTestProgress = 0;
            this.downloadSpeed = 0;
            this.uploadSpeed = 0;
        });

        const progressHandler = (event: any) => {
            runInAction(() => {
                const { type, speedMbps, progress } = event.detail;
                this.speedTestType = type;
                this.speedTestProgress = progress;
                if (type === 'download') {
                    this.downloadSpeed = speedMbps;
                } else {
                    this.uploadSpeed = speedMbps;
                }
            });
        };

        this.speedTester.addEventListener('progress', progressHandler);

        try {
            const result = await this.speedTester.startTest();
            runInAction(() => {
                this.downloadSpeed = result.downloadSpeedMbps;
                this.uploadSpeed = result.uploadSpeedMbps;
                this.speedTestProgress = 100;
                this.speedTestType = 'idle';

                // Determine status based on speed
                const minSpeed = 2; // Mbps for video calls
                if (this.downloadSpeed >= minSpeed && this.uploadSpeed >= minSpeed) {
                    this.speedTestStatus = TestStatus.SUCCESS;
                } else {
                    this.speedTestStatus = TestStatus.WARNING;
                }

                // Save to cache
                saveSpeedTestCache(this.downloadSpeed, this.uploadSpeed);
            });
        } catch (error) {
            logger.error("Speed test failed:", error);
            runInAction(() => {
                this.speedTestStatus = TestStatus.FAILURE;
                this.speedTestType = 'idle';
            });
        } finally {
            this.speedTester.removeEventListener('progress', progressHandler);
        }
    }

    abortSpeedTest(): void {
        this.speedTester.stop();
        runInAction(() => {
            this.speedTestStatus = TestStatus.IDLE;
            this.speedTestType = 'idle';
        });
    }
    //#endregion


    //#region Speaker Test

    /**
     * Play speaker test - returns a promise that resolves when test completes
     */
    playSpeakerTest(): Promise<void> {
        return new Promise((resolve) => {
            if (this.isPlayingSound) {
                this.stopSpeakerTest();
                resolve();
                return;
            }

            runInAction(() => {
                this.speakerTestStatus = TestStatus.RUNNING;
                this.isPlayingSound = true;
            });

            this.audio = new Audio(CALL_SOUND_FILES.SOUND_TEST);

            this.audio.onended = () => {
                runInAction(() => {
                    this.isPlayingSound = false;
                    this.speakerTestStatus = TestStatus.SUCCESS;
                });
                resolve();
            };

            this.audio.onerror = () => {
                runInAction(() => {
                    this.isPlayingSound = false;
                    this.speakerTestStatus = TestStatus.FAILURE;
                });
                resolve();
            };

            this.audio.play().catch(e => {
                logger.error("Failed to play sound:", e);
                runInAction(() => {
                    this.isPlayingSound = false;
                    this.speakerTestStatus = TestStatus.FAILURE;
                });
                resolve();
            });
        });
    }

    stopSpeakerTest(): void {
        if (this.audio) {
            this.audio.pause();
            this.audio.currentTime = 0;
        }
        runInAction(() => {
            this.isPlayingSound = false;
        });
    }
    //#endregion


    //#region Auto Test
    async startAutoTest(): Promise<void> {
        if (this.isAutoTestRunning) return;

        runInAction(() => {
            this.isAutoTestRunning = true;
            this.isAutoTestAborted = false;
        });

        // 1. Run permissions check
        await this.checkPermissions();
        if (this.isAutoTestAborted) return;

        // 2. Run speaker test (plays a sound to verify audio output)
        await this.playSpeakerTest();
        if (this.isAutoTestAborted) return;

        // 3. Run speed test only if cache expired (force: false respects interval)
        await this.runSpeedTest(false);
        if (this.isAutoTestAborted) return;

        runInAction(() => {
            this.isAutoTestRunning = false;
        });
    }

    stopAutoTest(): void {
        runInAction(() => {
            this.isAutoTestRunning = false;
            this.isAutoTestAborted = true;
        });
        this.abortSpeedTest();
    }

    completeDeviceSetup(): void {
        runInAction(() => {
            this.hasCompletedDeviceSetup = true;
        });
        saveDeviceSetupCompleted(true);
    }
    //#endregion


    //#region Validate Join Meeting
    validateJoinMeeting(): boolean {
        const localParticipant = this.meetingStore.optLocalParticipant;
        if (localParticipant) {
            return true;
        }
        else {
            this.setGuestName(this.guestName);
            if (this.guestNameError) {
                return false;
            }
            return true;
        }
    }
    //#endregion


    //#region Join Meeting
    async joinMeeting(): Promise<void> {
        if (!this.validateJoinMeeting()) {
            logger.debug("Join meeting validation failed.");
            return;
        }

        // Mark device setup as complete
        this.completeDeviceSetup();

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
            const meetingToken = (await generateMeetingToken(this.meetingStore.meetingLink)).getOrThrow();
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


    //#region Cleanup
    dispose(): void {
        logger.debug("Disposing PreCallStore...");
        this.stopSpeakerTest();
        this.abortSpeedTest();
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
    }
    //#endregion
}