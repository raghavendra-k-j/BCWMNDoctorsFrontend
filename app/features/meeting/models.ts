import type { AttendeeRole } from "@/domain/appt/models/meeting-details";

export enum CallPhase {
    PRE_CALL, CALL_ROOM
}

/* 
A representation of the participant from the link type
*/
export type LocalParticipant = {
    id: string;
    name: string;
    profilePictureUrl?: string | null;
    role: AttendeeRole;
}

export enum ActivePermissionModal {
    CAMERA, MICROPHONE, CAMERA_MICROPHONE
}