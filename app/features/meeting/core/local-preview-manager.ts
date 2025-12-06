import { logger } from "@/core/utils/logger";
import ZoomVideo from "@zoom/videosdk";
import { makeObservable, observable, runInAction } from "mobx";

// Type for the local video track returned by ZoomVideo.createLocalVideoTrack
type LocalVideoTrack = ReturnType<typeof ZoomVideo.createLocalVideoTrack>;
type LocalAudioTrack = ReturnType<typeof ZoomVideo.createLocalAudioTrack>;

/**
 * Manages local video and audio track preview before joining a session.
 * Uses the Zoom Video SDK's static methods to create local tracks.
 */
export class LocalPreviewManager {

    private _localVideoTrack: LocalVideoTrack | null = null;
    private _localAudioTrack: LocalAudioTrack | null = null;
    private _videoElement: HTMLVideoElement | null = null;

    isVideoPreviewActive: boolean = false;
    isAudioPreviewActive: boolean = false;
    microphoneVolume: number = 0;

    private _volumeInterval: ReturnType<typeof setInterval> | null = null;

    constructor() {
        makeObservable(this, {
            isVideoPreviewActive: observable,
            isAudioPreviewActive: observable,
            microphoneVolume: observable,
        });
    }

    //#region Video Preview
    /**
     * Start camera preview on the given video element
     */
    async startVideoPreview(
        element: HTMLVideoElement,
        deviceId: string
    ): Promise<void> {
        try {
            logger.debug(`[LocalPreviewManager] Starting video preview with device: ${deviceId}`);

            // Stop any existing preview
            await this.stopVideoPreview();

            // Create and start the local video track
            this._localVideoTrack = ZoomVideo.createLocalVideoTrack(deviceId);
            this._videoElement = element;

            await this._localVideoTrack.start(element);

            runInAction(() => {
                this.isVideoPreviewActive = true;
            });

            logger.debug("[LocalPreviewManager] Video preview started successfully");
        } catch (error) {
            logger.error("[LocalPreviewManager] Failed to start video preview:", error);
            throw error;
        }
    }

    /**
     * Stop current camera preview
     */
    async stopVideoPreview(): Promise<void> {
        if (this._localVideoTrack) {
            try {
                logger.debug("[LocalPreviewManager] Stopping video preview");
                await this._localVideoTrack.stop();

                runInAction(() => {
                    this.isVideoPreviewActive = false;
                });

                logger.debug("[LocalPreviewManager] Video preview stopped");
            } catch (error) {
                logger.error("[LocalPreviewManager] Error stopping video preview:", error);
            } finally {
                this._localVideoTrack = null;
                this._videoElement = null;
            }
        }
    }

    /**
     * Switch to a different camera
     */
    async switchCamera(deviceId: string): Promise<void> {
        if (this._localVideoTrack) {
            try {
                logger.debug(`[LocalPreviewManager] Switching camera to: ${deviceId}`);
                await this._localVideoTrack.switchCamera(deviceId);
                logger.debug("[LocalPreviewManager] Camera switched successfully");
            } catch (error) {
                logger.error("[LocalPreviewManager] Failed to switch camera:", error);
                throw error;
            }
        } else if (this._videoElement) {
            // If no track but we have an element, start with the new device
            await this.startVideoPreview(this._videoElement, deviceId);
        }
    }
    //#endregion

    //#region Audio Preview
    /**
     * Start microphone preview to capture audio levels
     */
    async startAudioPreview(deviceId: string): Promise<void> {
        try {
            logger.debug(`[LocalPreviewManager] Starting audio preview with device: ${deviceId}`);

            // Stop any existing audio preview
            await this.stopAudioPreview();

            // Create and start the local audio track
            this._localAudioTrack = ZoomVideo.createLocalAudioTrack(deviceId);
            await this._localAudioTrack.start();
            await this._localAudioTrack.unmute();

            // Start volume monitoring
            this._startVolumeMonitoring();

            runInAction(() => {
                this.isAudioPreviewActive = true;
            });

            logger.debug("[LocalPreviewManager] Audio preview started successfully");
        } catch (error) {
            logger.error("[LocalPreviewManager] Failed to start audio preview:", error);
            throw error;
        }
    }

    /**
     * Stop microphone preview
     */
    async stopAudioPreview(): Promise<void> {
        this._stopVolumeMonitoring();

        if (this._localAudioTrack) {
            try {
                logger.debug("[LocalPreviewManager] Stopping audio preview");
                await this._localAudioTrack.mute();
                await this._localAudioTrack.stop();

                runInAction(() => {
                    this.isAudioPreviewActive = false;
                    this.microphoneVolume = 0;
                });

                logger.debug("[LocalPreviewManager] Audio preview stopped");
            } catch (error) {
                logger.error("[LocalPreviewManager] Error stopping audio preview:", error);
            } finally {
                this._localAudioTrack = null;
            }
        }
    }

    /**
     * Switch to a different microphone
     */
    async switchMicrophone(deviceId: string): Promise<void> {
        if (this._localAudioTrack) {
            try {
                logger.debug(`[LocalPreviewManager] Switching microphone to: ${deviceId}`);

                // Stop and recreate with new device
                await this._localAudioTrack.stop();
                this._localAudioTrack = ZoomVideo.createLocalAudioTrack(deviceId);
                await this._localAudioTrack.start();
                await this._localAudioTrack.unmute();

                logger.debug("[LocalPreviewManager] Microphone switched successfully");
            } catch (error) {
                logger.error("[LocalPreviewManager] Failed to switch microphone:", error);
                throw error;
            }
        } else if (this.isAudioPreviewActive) {
            // If audio was supposed to be active, restart with new device
            await this.startAudioPreview(deviceId);
        }
    }

    private _startVolumeMonitoring(): void {
        this._volumeInterval = setInterval(() => {
            if (this._localAudioTrack) {
                const volume = this._localAudioTrack.getCurrentVolume();
                runInAction(() => {
                    this.microphoneVolume = volume;
                });
            }
        }, 100);
    }

    private _stopVolumeMonitoring(): void {
        if (this._volumeInterval) {
            clearInterval(this._volumeInterval);
            this._volumeInterval = null;
        }
    }
    //#endregion

    //#region Cleanup
    /**
     * Clean up all preview resources
     */
    async dispose(): Promise<void> {
        logger.debug("[LocalPreviewManager] Disposing preview manager");
        await this.stopVideoPreview();
        await this.stopAudioPreview();
    }
    //#endregion
}

// Singleton instance for the app
let _localPreviewManager: LocalPreviewManager | null = null;

export function getLocalPreviewManager(): LocalPreviewManager {
    if (!_localPreviewManager) {
        _localPreviewManager = new LocalPreviewManager();
    }
    return _localPreviewManager;
}
