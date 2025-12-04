import ZoomVideoSDKClient from "@zoom/videosdk";

export { ZoomVideoSDKClient as ZoomVideoSDK };


export type MeetingViewProps = {
    meetingLink: string;
}

export type MeetingStartOptions = {
    meetingLink: string;
}

export enum CurrentMeetingState {
    PRE_SESSION, IN_SESSION, POST_SESSION
}

export enum MeetingOpendedPanel {
    NONE, CHAT, USERS, SETTINGS
}


export type PiPState = {
    pipWindow: Window | null;
    isPiPActive: boolean;
}