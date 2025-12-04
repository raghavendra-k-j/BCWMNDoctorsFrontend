import { logger } from "@/core/utils/logger";
import ZoomVideo, { type VideoClient, type VideoPlayer, type VideoQuality } from "@zoom/videosdk";
import { mapMeetingParticipant } from "./meeting-client-helper";
import type { JoinCallParams, MeetingParticipant } from "./modals";

export class MeetingClient {





    private isInitialized: boolean = false;
    _zoomClient: typeof VideoClient | null = null;

    //#region Common Getters
    get zoomClient(): typeof VideoClient {
        if (!this._zoomClient) {
            throw new Error("Zoom client is not initialized");
        }
        return this._zoomClient;
    }

    get mediaStream() {
        return this.zoomClient.getMediaStream();
    }

    //#endregion


    //#region Initialize Client
    async initialize(): Promise<boolean> {
        if (this.isInitialized) {
            return true;
        }
        const zoomClient = ZoomVideo.createClient();
        await zoomClient.init("en-IN", "CDN", { patchJsMedia: true });
        this._zoomClient = zoomClient;
        this.isInitialized = true;
        return true;
    }
    //#endregion


    async join({ sessionId, userName, sesssionToken }: JoinCallParams): Promise<void> {
        await this.zoomClient.join(sessionId, sesssionToken, userName);
    }

    async leave({ end }: { end: boolean; }): Promise<void> {
        this.zoomClient.leave(end);
    }

    async getAllParticipants(): Promise<MeetingParticipant[]> {
        const participants = this.zoomClient.getAllUser();
        return participants.map(participant => mapMeetingParticipant(participant));
    }

    get currenParticipant(): MeetingParticipant | null {
        const participant = this.zoomClient.getCurrentUserInfo();
        return participant ? mapMeetingParticipant(participant) : null;
    }

    get requireCurrentParticipant(): MeetingParticipant {
        const participant = this.currenParticipant;
        if (!participant) {
            throw new Error("No current participant available");
        }
        return participant;
    }


    async startAudio() {
        logger.debug("Starting audio stream via MeetingClient");
        await this.mediaStream.startAudio();
    }

    async stopAudio() {
        logger.debug("Stopping audio stream via MeetingClient");
        await this.mediaStream.stopAudio();
    }

    async muteAudio() {
        logger.debug("Muting audio via MeetingClient");
        await this.mediaStream.muteAudio();
    }

    async unmuteAudio() {
        logger.debug("Unmuting audio via MeetingClient");
        await this.mediaStream.unmuteAudio();
    }

    async startVideo() {
        logger.debug("Starting video stream via MeetingClient");
        await this.mediaStream.startVideo();
    }

    async stopVideo() {
        logger.debug("Stopping video stream via MeetingClient");
        await this.mediaStream.stopVideo();
    }

    async attachVideo(id: number, videoQuality: VideoQuality): Promise<HTMLElement | Error> {
        logger.debug(`Attaching video for user ${id} via MeetingClient`);
        const result = await this.mediaStream.attachVideo(id, videoQuality);
        if (result instanceof HTMLElement) {
            return result as VideoPlayer;
        }
        const errorMessage = `code: ${result.errorCode}, type: ${result.type}, reason: ${result.reason}`;
        return new Error(errorMessage);
    }

    async detachVideo(id: number): Promise<void> {
        logger.debug(`Detaching video for user ${id} via MeetingClient`);
        await this.mediaStream.detachVideo(id);
    }



}