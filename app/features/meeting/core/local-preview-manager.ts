import { logger } from "@/core/utils/logger";
import ZoomVideo, { type LocalAudioTrack, type LocalVideoTrack } from "@zoom/videosdk";

export class LocalPreviewManager {

    localVideoTrack: LocalVideoTrack | null = null;
    localAudioTrack: LocalAudioTrack | null = null;
    videoElement: HTMLVideoElement | null = null;

    ensureLocalVideoTrackCreated() {
        if (this.localAudioTrack == null) {
            logger.debug("Creating local audio track");
            this.localAudioTrack = ZoomVideo.createLocalAudioTrack();
        }
        if (this.videoElement == null) {
            logger.debug("Creating video element");
            this.videoElement = document.createElement("video");
        }
    }

    async startVideo() {
        this.ensureLocalVideoTrackCreated();
        logger.debug("Starting local video track");
        await this.localVideoTrack!.start(this.videoElement!);
    }

    async stopVideo() {
        if (this.localVideoTrack == null) {
            logger.debug("Local video track is null");
            return;
        }
        logger.debug("Stopping local video track");
        this.localVideoTrack.stop();
    }

    switchCamera({deviceId}: {deviceId: string}) {
        this.ensureLocalVideoTrackCreated();
        logger.debug("Switching camera");
        this.localVideoTrack!.switchCamera(deviceId);
    }


}