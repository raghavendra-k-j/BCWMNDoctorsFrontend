import type { VideoClient } from "@zoom/videosdk";
import ZoomVideo from "@zoom/videosdk";
import type { JoinCallParams, MeetingParticipant } from "./modals";
import { mapMeetingParticipant } from "./meeting-client-helper";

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

}