import ZoomVideoSDKClient from "@zoom/videosdk";

export { ZoomVideoSDKClient as ZoomVideoSDK };

export type MeetingStartOptions = {
    meetingLink: string;
}

export enum CurrentState {
    PRE_SESSION, IN_SESSION, POST_SESSION
}