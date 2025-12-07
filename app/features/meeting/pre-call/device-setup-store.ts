import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { LocalAudioTrack, LocalVideoTrack } from "@zoom/videosdk";
import ZoomVideo from "@zoom/videosdk";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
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


    constructor({ preCallStore }: { preCallStore: PreCallStore }) {
        this.preCallStore = preCallStore;
        makeObservable(this, {
            isMicOn: observable,
            isVideoOn: observable,
            videoToggleState: observable.ref,
            micToggleState: observable.ref,
            videoElement: observable.ref,
        });
    }

    get meetingZone() {
        return this.preCallStore.meetingZone;
    }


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