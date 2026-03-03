import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { LocalAudioTrack, LocalVideoTrack } from "@zoom/videosdk";
import ZoomVideo from "@zoom/videosdk";
import { computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { getCameraPref, getMicPref, saveCameraPref, saveMicPref } from "../core/local-prefs";
import { AutoCheckStep } from "./models";
import type { PreCallStore } from "./store";


export const DeviceSetupContext = createContext<DeviceSetupStore | null>(null);
export const useDeviceSetupStore = () => {
    const store = useContext(DeviceSetupContext);
    if (!store) {
        throw new Error("useDeviceSetupStore must be used within a DeviceSetupContext.Provider");
    }
    return store;
}


export class DeviceSetupStore {

    preCallStore: PreCallStore;

    // Device States
    isMicOn: boolean = false;
    isVideoOn: boolean = false;
    videoToggleState: DataState<void> = DataState.init();
    micToggleState: DataState<void> = DataState.init();

    localVideoTrack: LocalVideoTrack | null = null;
    localAudioTrack: LocalAudioTrack | null = null;
    videoElement: HTMLVideoElement | null = null;

    // Auto-Check State
    autoCheckStep: AutoCheckStep = AutoCheckStep.IDLE;
    speakerTestCompleted: boolean = false;
    private _speakerTestUnsubscribe: (() => void) | null = null;

    // Initial Preferences from localStorage (for auto-turn on after permission sync)
    private _initialCameraPref: boolean = true;
    private _initialMicPref: boolean = true;

    // Lifecycle
    private isMounted: boolean = false;
    private disposers: (() => void)[] = [];

    constructor({ preCallStore }: { preCallStore: PreCallStore }) {
        this.preCallStore = preCallStore;

        this._initialCameraPref = getCameraPref();
        this._initialMicPref = getMicPref();

        makeObservable(this, {
            isMicOn: observable,
            isVideoOn: observable,
            videoToggleState: observable.ref,
            micToggleState: observable.ref,
            videoElement: observable.ref,
            autoCheckStep: observable.ref,
            speakerTestCompleted: observable.ref,
            isAutoChecking: computed,
        });
    }

    get meetingZone() {
        return this.preCallStore.meetingZone;
    }

    get isAutoChecking(): boolean {
        return this.autoCheckStep !== AutoCheckStep.IDLE &&
            this.autoCheckStep !== AutoCheckStep.COMPLETED;
    }

    mount() {
        if (this.isMounted) {
            logger.warn("DeviceSetupStore is already mounted");
            return;
        }
        logger.debug("DeviceSetupStore mounting");
        this.isMounted = true;
        this.runAutoCheck();

        // Set up permission state observers to auto-turn on camera/mic when permission is granted
        this.disposers.push(
            reaction(
                () => this.meetingZone.isCameraPermissionGranted,
                (isGranted, wasGranted) => {
                    if (!wasGranted && isGranted && this._initialCameraPref && !this.isVideoOn) {
                        logger.debug("Camera permission granted, turning on based on preference");
                        this.startVideo().catch(err => logger.warn("Failed to auto-start video", err));
                    }
                },
                { fireImmediately: false }
            ),
            reaction(
                () => this.meetingZone.isMicrophonePermissionGranted,
                (isGranted, wasGranted) => {
                    if (!wasGranted && isGranted && this._initialMicPref && !this.isMicOn) {
                        logger.debug("Microphone permission granted, turning on based on preference");
                        this.startMic().catch(err => logger.warn("Failed to auto-start mic", err));
                    }
                },
                { fireImmediately: false }
            )
        );

        logger.debug("DeviceSetupStore mounted");
    }

    unmount() {
        if (!this.isMounted) {
            logger.warn("DeviceSetupStore is not mounted");
            return;
        }
        logger.debug("DeviceSetupStore unmounting");
        this.isMounted = false;
        this.stopAutoCheck();
        // Stop and clean up media tracks
        this.cleanupMediaTracks();
        // Dispose permission observers
        this.disposers.forEach(dispose => dispose());
        this.disposers = [];
        logger.debug("DeviceSetupStore unmounted");
    }

    /**
     * Cleans up media tracks (video and audio) to release camera and microphone.
     * Called during unmount to ensure devices are properly released.
     */
    private cleanupMediaTracks(): void {
        try {
            // Stop video track if active
            if (this.localVideoTrack) {
                logger.debug("Cleaning up video track on unmount");
                this.localVideoTrack.stop();
                this.localVideoTrack = null;
            }

            // Stop audio track if active
            if (this.localAudioTrack) {
                logger.debug("Cleaning up audio track on unmount");
                this.localAudioTrack.stop();
                this.localAudioTrack = null;
            }
        } catch (error) {
            logger.error("Error cleaning up media tracks on unmount", error);
        }
    }


    //#region Auto Check Flow
    async runAutoCheck(options?: { forceSpeedTest?: boolean }): Promise<void> {
        if (this.isAutoChecking) {
            logger.warn("Auto check is already running");
            return;
        }

        const forceSpeedTest = options?.forceSpeedTest ?? false;

        try {
            logger.debug("Auto check started", { forceSpeedTest });
            runInAction(() => this.autoCheckStep = AutoCheckStep.CHECKING_PERMISSIONS);
            await this.meetingZone.syncPermissionStates();
            logger.debug("Permission states synced");

            if (!this.isMounted) {
                logger.debug("Auto check aborted: unmounted after permission sync");
                return;
            }

            await new Promise(resolve => setTimeout(resolve, 800));

            logger.debug("Auto check: Starting speaker test");
            runInAction(() => this.autoCheckStep = AutoCheckStep.TESTING_SPEAKER);
            await this.runAutoSpeakerTest();
            logger.debug("Auto check: Speaker test completed");

            if (!this.isMounted) {
                logger.debug("Auto check aborted: unmounted after speaker test");
                return;
            }

            logger.debug("Auto check: Starting internet test");
            runInAction(() => this.autoCheckStep = AutoCheckStep.TESTING_INTERNET);
            // Run speed test if forced (manual restart) or if cache is invalid
            if (forceSpeedTest || this.preCallStore.networkQualityStore.shouldRunSpeedTest) {
                await this.preCallStore.networkQualityStore.startSpeedTest();
            } else {
                logger.debug("Auto check: Speed test skipped (cache valid)");
            }
            logger.debug("Auto check: Internet test completed");

            if (!this.isMounted) {
                logger.debug("Auto check aborted: unmounted after internet test");
                return;
            }

            logger.debug("Auto check: All steps completed successfully");
            runInAction(() => this.autoCheckStep = AutoCheckStep.COMPLETED);

            // Auto-turn on camera/mic based on saved preferences after permission check
            await this.maybeStartDevicesBasedOnPrefs();
        } catch (error) {
            logger.error("Auto check failed", error);
            runInAction(() => this.autoCheckStep = AutoCheckStep.COMPLETED);
        }
    }

    /**
     * Auto-turns on camera and microphone based on saved preferences.
     * Only runs if permission is granted and the saved preference is true.
     */
    private async maybeStartDevicesBasedOnPrefs(): Promise<void> {
        try {
            // Auto-turn on camera if permission granted and pref is true
            if (this._initialCameraPref && this.meetingZone.isCameraPermissionGranted && !this.isVideoOn) {
                logger.debug("Auto-turning on camera based on saved preference");
                await this.startVideo();
            }
            // Auto-turn on mic if permission granted and pref is true
            if (this._initialMicPref && this.meetingZone.isMicrophonePermissionGranted && !this.isMicOn) {
                logger.debug("Auto-turning on microphone based on saved preference");
                await this.startMic();
            }
        } catch (error) {
            logger.warn("Failed to auto-start devices based on preferences", error);
        }
    }

    private runAutoSpeakerTest(): Promise<void> {
        logger.debug("Speaker test: Starting");
        return new Promise(async (resolve) => {
            try {
                await this.meetingZone.testSpeaker();
                logger.debug("Speaker test: Audio playback started");
            } catch (error) {
                logger.warn("Speaker test: Failed to start (likely autoplay blocked)", error);
                runInAction(() => this.speakerTestCompleted = true);
                resolve();
                return;
            }

            const checkInterval = setInterval(() => {
                if (!this.meetingZone.isTestingSpeaker) {
                    logger.debug("Speaker test: Audio ended naturally");
                    clearInterval(checkInterval);
                    runInAction(() => this.speakerTestCompleted = true);
                    resolve();
                }
            }, 100);

            // Auto-advance after 3 seconds so it doesn't feel stuck
            setTimeout(() => {
                logger.debug("Speaker test: 3s timeout reached, auto-advancing");
                clearInterval(checkInterval);
                if (this.meetingZone.isTestingSpeaker) {
                    this.meetingZone.testSpeaker(); // Stop it
                }
                runInAction(() => this.speakerTestCompleted = true);
                resolve();
            }, 3000);
        });
    }

    stopAutoCheck(): void {
        logger.debug("stopAutoCheck called, current step:", this.autoCheckStep);
        if (this.autoCheckStep === AutoCheckStep.TESTING_SPEAKER && this.meetingZone.isTestingSpeaker) {
            logger.debug("Stopping speaker test");
            this.meetingZone.testSpeaker();
        }
        if (this.autoCheckStep === AutoCheckStep.TESTING_INTERNET && this.preCallStore.networkQualityStore.isSpeedTestRunning) {
            logger.debug("Stopping speed test");
            this.preCallStore.networkQualityStore.stopSpeedTest();
        }
        runInAction(() => this.autoCheckStep = AutoCheckStep.IDLE);
        logger.debug("Auto check stopped, reset to IDLE");
    }

    restartAutoCheck(): void {
        logger.debug("restartAutoCheck called (manual trigger)");
        this.stopAutoCheck();
        runInAction(() => this.speakerTestCompleted = false);
        // Force speed test on manual restart
        setTimeout(() => this.runAutoCheck({ forceSpeedTest: true }), 100);
    }
    //#endregion


    //#region Video Player
    private ensureVideTrackCreated() {
        if (!this.localVideoTrack) {
            this.localVideoTrack = ZoomVideo.createLocalVideoTrack();
        }
        if (!this.videoElement) {
            this.videoElement = document.createElement("video");
        }
        return this.localVideoTrack;
    }


    private async startVideo() {
        try {
            logger.debug("Starting video");
            runInAction(() => {
                this.videoToggleState = DataState.loading();
            });
            const videoTrack = this.ensureVideTrackCreated();
            await videoTrack.start(this.videoElement!);
            runInAction(() => {
                this.videoToggleState = DataState.data(undefined);
                this.isVideoOn = true;
            });
            saveCameraPref(true);
        }
        catch (error) {
            logger.error("Failed to start video", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.videoToggleState = DataState.error(appError);
            });
        }
    }

    private async stopVideo() {
        try {
            logger.debug("Stopping video");
            runInAction(() => {
                this.videoToggleState = DataState.loading();
            });
            const videoTrack = this.localVideoTrack;
            if (videoTrack) {
                await videoTrack.stop();
                this.localVideoTrack = null;
            }
            runInAction(() => {
                this.videoToggleState = DataState.data(undefined);
                this.isVideoOn = false;
            });
            saveCameraPref(false);
        }
        catch (error) {
            logger.error("Failed to stop video", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.videoToggleState = DataState.error(appError);
            });
        }
    }

    async toggleVideo() {
        if (!(await this.meetingZone.shouldContinueCameraToggle())) {
            logger.debug("Camera toggle is not allowed");
            return;
        }
        if (this.isVideoOn) {
            await this.stopVideo();
        }
        else {
            await this.startVideo();
        }
    }
    //#endregion


    //#region Mic
    private ensureMicTrackCreated() {
        if (!this.localAudioTrack) {
            this.localAudioTrack = ZoomVideo.createLocalAudioTrack();
        }
        return this.localAudioTrack;
    }

    private async startMic() {
        try {
            logger.debug("Starting mic");
            runInAction(() => {
                this.micToggleState = DataState.loading();
            });
            const micTrack = this.ensureMicTrackCreated();
            await micTrack.start();
            runInAction(() => {
                this.micToggleState = DataState.data(undefined);
                this.isMicOn = true;
            });
            saveMicPref(true);
        }
        catch (error) {
            logger.error("Failed to start mic", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.micToggleState = DataState.error(appError);
            });
        }
    }

    private async stopMic() {
        try {
            logger.debug("Stopping mic");
            runInAction(() => {
                this.micToggleState = DataState.loading();
            });
            const micTrack = this.localAudioTrack;
            if (micTrack) {
                await micTrack.stop();
                this.localAudioTrack = null;
            }
            runInAction(() => {
                this.micToggleState = DataState.data(undefined);
                this.isMicOn = false;
            });
            saveMicPref(false);
        }
        catch (error) {
            logger.error("Failed to stop mic", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.micToggleState = DataState.error(appError);
            });
        }
    }

    async toggleMic() {
        if (!(await this.meetingZone.shouldContinueMicrophoneToggle())) {
            logger.debug("Mic toggle is not allowed");
            return;
        }
        if (this.isMicOn) {
            await this.stopMic();
        }
        else {
            await this.startMic();
        }
    }
    //#endregion

}