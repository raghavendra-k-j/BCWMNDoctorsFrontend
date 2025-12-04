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
            if (this.isAudioMuted) {
                await this.meetingClient.startAudio();
            }
            else {
                await this.meetingClient.stopAudio();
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
            logger.debug("Resolved camera state from SDK:", this.isVideoMuted ? "Muted" : "Unmuted");
            if (!this.isVideoMuted) {
                await this.meetingClient.stopVideo();
            }
            else {
                await this.meetingClient.startVideo();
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
    async togglePiP() {
        logger.debug("Toggling PiP, Current state:", this.pipState.isPiPActive ? "Active" : "Inactive");

        if (this.pipState.isPiPActive && this.pipState.pipWindow) {
            this.pipState.pipWindow.close();
            return;
        }

        // Check if Document Picture-in-Picture API is supported
        if (!("documentPictureInPicture" in window)) {
            logger.warn("Document Picture-in-Picture API is not supported.");
            return;
        }

        try {
            // Request a new Picture-in-Picture window
            // @ts-ignore - documentPictureInPicture is not yet in standard types
            const pipWindow = await window.documentPictureInPicture.requestWindow({
                width: 360,
                height: 740,
            });

            // Copy all stylesheets from the main window to the PiP window
            [...document.styleSheets].forEach((styleSheet) => {
                try {
                    if (styleSheet.href) {
                        const link = document.createElement("link");
                        link.rel = "stylesheet";
                        link.type = styleSheet.type;
                        link.media = styleSheet.media.toString();
                        link.href = styleSheet.href;
                        pipWindow.document.head.appendChild(link);
                    } else {
                        const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join("");
                        const style = document.createElement("style");
                        style.textContent = cssRules;
                        pipWindow.document.head.appendChild(style);
                    }
                } catch (e) {
                    logger.warn("Failed to copy stylesheet to PiP window", e);
                }
            });

            // Handle PiP window close event
            pipWindow.addEventListener("pagehide", () => {
                runInAction(() => {
                    this.pipState = {
                        pipWindow: null,
                        isPiPActive: false,
                    };
                });
                logger.debug("PiP window closed");
            });

            // Update state
            runInAction(() => {
                this.pipState = {
                    pipWindow: pipWindow,
                    isPiPActive: true,
                };
            });

            logger.debug("PiP activated");

        } catch (error) {
            logger.error("Failed to open PiP window", error);
        }
    }

    closePiP() {
        if (this.pipState.pipWindow) {
            logger.debug("Closing PiP window");
            this.pipState.pipWindow.close();
        }
    }
    //#endregion

}