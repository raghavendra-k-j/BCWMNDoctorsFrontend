export type JoinCallParams = {
    sessionId: string;
    userName: string;
    sesssionToken: string;
}

export type MediaDeviceInfo = {
    deviceId: string;
    label: string;
};

export type MeetingParticipant = {
    id: number;
    name: string;
}