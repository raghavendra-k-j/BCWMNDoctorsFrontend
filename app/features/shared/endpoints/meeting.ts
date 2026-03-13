import type { ActiveMeetingFetchPurpose } from "@/domain/appt/models/active-meeting-fetch-purpose";

export const getActiveMeetingEndpoint = (purpose: ActiveMeetingFetchPurpose) => `/dev/api/appointments/meeting/active?purpose=${purpose}`;
export const getMeetingDetailsByIdEndpoint = (meetingId: string) => `/dev/api/appointments/meeting/${meetingId}`;
export const joinMeetingEndpoint = (meetingId: string) => `/dev/api/appointments/meeting/${meetingId}/join`;
export const leaveMeetingEndpoint = () => `/dev/api/appointments/meeting/leave`;
export const sendHeartbeatEndpoint = (meetingId: string) => `/dev/api/appointments/meeting/${meetingId}/heartbeat`;

export const addGuestParticipantEndpoint = (meetingId: string) => `/dev/api/appointments/meeting/${meetingId}/guest-participants`;
export const removeGuestParticipantEndpoint = (meetingId: string, participantId: string | number) => `/dev/api/appointments/meeting/${meetingId}/guest-participants/${participantId}`;