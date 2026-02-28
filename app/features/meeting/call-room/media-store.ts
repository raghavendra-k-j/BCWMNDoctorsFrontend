import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { isMobileDevice, MobileCameraFacingMode, type MobileCameraFacingModeType } from "../core/device-specs";
import { getCameraPref, getMicPref, saveCameraPref, saveMicPref } from "../core/local-prefs";
import { MediaDeviceState } from "../models";
import type { CallRoomStore } from "./store";


/**
 * MediaStore handles all media-related functionality for the call room.
 * Responsibilities:
 * - Microphone toggle and state management
 * - Video/camera toggle and state management
 * - Device switching (camera, microphone, speaker)
 * - Audio/video stream initialization
 */
export class MediaStore {

    callRoomStore: CallRoomStore;

    micState: MediaDeviceState = MediaDeviceState.OFF;
    videoState: MediaDeviceState = MediaDeviceState.OFF;
    micToggleState: DataState<void> = DataState.init();
    videoToggleState: DataState<void> = DataState.init();
    isAudioStreamStarted: boolean = false;
    isVideoStreamStarted: boolean = false;
    currentFacingMode: MobileCameraFacingModeType = MobileCameraFacingMode.USER;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            micState: observable.ref,
            videoState: observable.ref,
            micToggleState: observable.ref,
            videoToggleState: observable.ref,
            currentFacingMode: observable.ref,
        });
    }

    //#region Common Getters
    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
    }
    //#endregion


    //#region Audio Stream Management
    async maybeStartAudioStream() {
        logger.debug("Checking if audio stream needs to be started");
        if (this.meetingZone.isMicrophonePermissionGranted) {
            if (!this.isAudioStreamStarted) {
                await this.meetingClient.startAudio();
                this.isAudioStreamStarted = true;
            }
        }
    }
    //#endregion


    //#region Microphone Toggle
    async updateMicStateOnJoin() {
        logger.debug("Updating microphone state on join based on saved preferences");
        const micPref = getMicPref();
        await this.toggleMic({ targetState: micPref == true ? MediaDeviceState.ON : MediaDeviceState.OFF });
    }

    async toggleMic({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueMicrophoneToggle())) {
            return;
        }
        if (this.micToggleState.isLoading) {
            logger.debug("Microphone toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.micToggleState = DataState.loading();
            });
            const currentMicState = this.micState;
            const targetMicState = targetState !== undefined ? targetState : (currentMicState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            await this.maybeStartAudioStream();
            if (targetMicState === MediaDeviceState.ON) {
                await this.meetingClient.unmuteAudio();
            }
            else {
                await this.meetingClient.muteAudio();
            }
            runInAction(() => {
                this.micState = targetMicState;
                this.micToggleState = DataState.data(undefined);
                saveMicPref(targetMicState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle microphone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.micToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Video Toggle
    async updateVideoStateOnJoin() {
        logger.debug("Updating video state on join based on saved preferences");
        const videoPref = getCameraPref();
        await this.toggleVideo({ targetState: videoPref == true ? MediaDeviceState.ON : MediaDeviceState.OFF });
    }

    async toggleVideo({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueCameraToggle())) {
            return;
        }
        if (this.videoToggleState.isLoading) {
            logger.debug("Video toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.videoToggleState = DataState.loading();
            });
            const currentVideoState = this.videoState;
            const targetVideoState = targetState !== undefined ? targetState : (currentVideoState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            if (targetVideoState === MediaDeviceState.ON) {
                await this.meetingClient.startVideo();
            }
            else {
                await this.meetingClient.stopVideo();
            }
            runInAction(() => {
                this.videoState = targetVideoState;
                this.videoToggleState = DataState.data(undefined);
                saveCameraPref(targetVideoState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle video", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.videoToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Mobile Camera Toggle
    /**
     * Toggles between front (user) and back (environment) camera on mobile devices.
     * Only works when video is ON and on a mobile device.
     */
    async toggleMobileCamera(): Promise<void> {
        if (!isMobileDevice()) return;

        const newFacingMode = this.currentFacingMode === MobileCameraFacingMode.USER
            ? MobileCameraFacingMode.ENVIRONMENT
            : MobileCameraFacingMode.USER;

        await this.switchCamera(newFacingMode);

        runInAction(() => {
            this.currentFacingMode = newFacingMode;
        });
    }
    //#endregion


    //#region Device Switching
    async switchCamera(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching camera to device: ${deviceId}`);
            await this.meetingClient.switchCamera(deviceId);
            logger.debug("Camera switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch camera", error);
            throw error;
        }
    }

    async switchMicrophone(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching microphone to device: ${deviceId}`);
            await this.meetingClient.switchMicrophone(deviceId);
            logger.debug("Microphone switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch microphone", error);
            throw error;
        }
    }

    async switchSpeaker(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching speaker to device: ${deviceId}`);
            await this.meetingClient.switchSpeaker(deviceId);
            logger.debug("Speaker switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch speaker", error);
            throw error;
        }
    }
    //#endregion
}
