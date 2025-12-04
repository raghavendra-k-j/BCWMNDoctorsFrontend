import { MeetingClient } from "./meeting-client";
import type { JoinParams } from "./modals";

export class ZoomMeetingClient extends MeetingClient {


    async join({ sessionId, userName, sesssionToken }: JoinParams): Promise<void> {
        
    }

}