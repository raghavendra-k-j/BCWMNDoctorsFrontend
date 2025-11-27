import ZoomVideoSDKClient from "@zoom/videosdk";

export { ZoomVideoSDKClient as ZoomVideoSDK };

export type MeetingStartOptions = {
    meetingLink: string;
}


export enum CurrentState {
    PRE_SESSION, IN_SESSION, POST_SESSION
}

export type MeetingJoinOptions = {
    sessionName: string;
    userName: string;
    token: string;
}

export type CameraState = {
    isAvailable: boolean;
    isPermissionAllowed: boolean;
    isPermissionPermanentlyDenied: boolean;
}

export type MicState = {
    isAvailable: boolean;
    isPermissionAllowed: boolean;
    isPermissionPermanentlyDenied: boolean;
}