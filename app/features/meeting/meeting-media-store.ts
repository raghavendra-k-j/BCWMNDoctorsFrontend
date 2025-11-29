import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import type { MeetingStore } from "./store";
import type { PiPState } from "./types";

export class MeetingMediaStore {

    parentStore: MeetingStore;

    isAudioMuted: boolean = true;
    isVideoMuted: boolean = true;

    pipState: PiPState = {
        pipWindow: null,
        isPiPActive: false,
    }

    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            isAudioMuted: observable.ref,
            isVideoMuted: observable.ref,
            pipState: observable.ref,
        });
    }

    get meetingClient() {
        return this.parentStore.meetingClient;
    }

    //endregion


    //region Toggle Mic and Camera
    async toggleMic() {
        try {
            logger.debug("Toggling mic, Current state:", this.isAudioMuted ? "Muted" : "Unmuted");
            const mediaStream = this.meetingClient.getMediaStream();
            if (this.isAudioMuted) {
                await mediaStream.startAudio();
            }
            else {
                await mediaStream.stopAudio();
            }
            runInAction(() => {
                this.isAudioMuted = !this.isAudioMuted;
            });
            logger.debug("Toggled mic. New state:", this.isAudioMuted ? "Muted" : "Unmuted");
        }
        catch (error) {
            logger.error("Failed to toggle mic", error);
            return;
        }
    }

    async toggleCamera() {
        // TODO: Toggling camera needs some delay to reflect the actual state from SDK
        try {
            const mediaStream = this.meetingClient.getMediaStream();
            logger.debug("Resolved camera state from SDK:", this.isVideoMuted ? "Muted" : "Unmuted");
            if (!this.isVideoMuted) {
                await mediaStream.stopVideo();
            }
            else {
                await mediaStream.startVideo();
            }
            runInAction(() => {
                this.isVideoMuted = !this.isVideoMuted;
            });
            logger.debug("Toggled camera. New state:", this.isVideoMuted ? "Muted" : "Unmuted");
        }
        catch (error) {
            logger.error("Failed to toggle camera", error);
            return;
        }
    }
    //endregion



    //#region PiP
    togglePiP(): void {
        logger.debug("Toggling PiP, Current state:", this.pipState.isPiPActive ? "Active" : "Inactive");
        if (this.pipState.isPiPActive) {
            runInAction(() => {
                this.pipState = {
                    pipWindow: null,
                    isPiPActive: false,
                };
            });
        }
        else {
            runInAction(() => {
                this.pipState = {
                    pipWindow: null,
                    isPiPActive: true,
                }
            });
        }
        logger.debug("Toggled PiP. New state:", this.pipState.isPiPActive ? "Active" : "Inactive");
    }
    //#endregion



}