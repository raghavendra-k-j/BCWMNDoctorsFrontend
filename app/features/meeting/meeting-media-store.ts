import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import type { MeetingStore } from "./store";
import type { PiPState } from "./types";
import { InternetSpeedTester, type SpeedTestResult } from 'internet-speed-tester';

export type SpeedTestProgress = {
    type: 'download' | 'upload';
    speedMbps: number;
    progress: number;
};

export class MeetingMediaStore {

    parentStore: MeetingStore;

    isAudioMuted: boolean = true;
    isVideoMuted: boolean = true;

    pipState: PiPState = {
        pipWindow: null,
        isPiPActive: false,
    }

    // Speed Test State
    speedTester: InternetSpeedTester | null = null;
    isSpeedTestRunning: boolean = false;
    speedTestProgress: SpeedTestProgress | null = null;
    speedTestResult: SpeedTestResult | null = null;
    speedTestError: string | null = null;

    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            isAudioMuted: observable.ref,
            isVideoMuted: observable.ref,
            pipState: observable.ref,
            isSpeedTestRunning: observable,
            speedTestProgress: observable.ref,
            speedTestResult: observable.ref,
            speedTestError: observable,
        });
    }

    get meetingClient() {
        return this.parentStore.meetingClient;
    }


    //region Speed Test
    async startSpeedTest() {
        if (this.isSpeedTestRunning) return;

        logger.debug("Starting internet speed test");

        runInAction(() => {
            this.isSpeedTestRunning = true;
            this.speedTestProgress = null;
            this.speedTestResult = null;
            this.speedTestError = null;
        });

        try {
            this.speedTester = new InternetSpeedTester({
                downloadUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Brandenburger_Tor_abends.jpg',
                uploadUrl: 'https://httpbin.org/post'
            });

            this.speedTester.addEventListener('progress', (event: any) => {
                runInAction(() => {
                    this.speedTestProgress = event.detail;
                });
            });

            const result = await this.speedTester.startTest();

            runInAction(() => {
                this.speedTestResult = result;
                this.isSpeedTestRunning = false;
                this.speedTestProgress = null;
            });
            logger.debug("Speed test completed", result);

        } catch (error: any) {
            // Ignore aborted errors
            if (error?.code === 'TEST_ABORTED') {
                logger.debug("Speed test aborted");
                return;
            }

            logger.error("Speed test failed", error);
            runInAction(() => {
                this.speedTestError = error.message || "Speed test failed";
                this.isSpeedTestRunning = false;
                this.speedTestProgress = null;
            });
        }
    }

    stopSpeedTest() {
        if (this.speedTester && this.isSpeedTestRunning) {
            logger.debug("Stopping speed test");
            this.speedTester.stop();
            runInAction(() => {
                this.isSpeedTestRunning = false;
                this.speedTestProgress = null;
            });
        }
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