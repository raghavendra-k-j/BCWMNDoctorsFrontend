import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { minutesToSeconds } from "@/core/utils/time-conversion";
import { AddGuestParticipantReqSchema, AddGuestParticipantResSchema, type AddGuestParticipantReq, type AddGuestParticipantRes } from "@/domain/appt/models/appt-upsert-models";
import { addGuestParticipantEndpoint, getActiveMeetingEndpoint, getMeetingDetailsByIdEndpoint, joinMeetingEndpoint, leaveMeetingEndpoint, removeGuestParticipantEndpoint, sendHeartbeatEndpoint } from "@/features/shared/endpoints/meeting";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { ActiveMeetingFetchPurpose } from "../models/active-meeting-fetch-purpose";
import { MeetingConfigSchema, type MeetingConfig } from "../models/meeting-config";
import { ActiveMeetingInfoSchema, MeetingDetailsSchema, MeetingStatusResSchema, MeetingTokenSchema, type ActiveMeetingInfo, type HeartbeatReq, type MeetingDetails, type MeetingStatusRes, type MeetingToken } from "../models/meeting-details";

//#region Meeting Config
export async function getMeetingConfig(link: string): Promise<ResEither<AppError, MeetingConfig>> {
    try {
        return ResEither.data(MeetingConfigSchema.parse({
            startWarningSeconds: minutesToSeconds(1),
            earlyJoinWarningSeconds: minutesToSeconds(0),
            minDownloadBandwidthMbps: 2,
            minUploadBandwidthMbps: 1,
            blockJoinOnLowBandwidth: true,
            lowBandwidthAction: 'block',
            requiredDevicePermissions: ["camera", "microphone", "speaker"],
            speedTestCacheDurationMs: 3 * 60 * 60 * 1000,
        }));
    }
    catch (error) {
        logger.error('Error fetching meeting config:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Active Meeting
export async function getActiveMeeting(purpose: ActiveMeetingFetchPurpose): Promise<ResEither<AppError, ActiveMeetingInfo | null>> {
    try {
        const response = await api.client.get(getActiveMeetingEndpoint(purpose));
        if (response.status === 204) {
            return ResEither.data(null);
        }
        return ResEither.data(ActiveMeetingInfoSchema.parse(response.data));
    } catch (error) {
        logger.error('Error checking active meeting:', error);
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}
//#endregion

//#region Meeting Details
export async function fetchMeetingDetails(meetingId: string, participantId: string, password: string): Promise<ResEither<AppError, MeetingDetails>> {
    try {
        const params = { participantId, password };
        const response = await api.client.get(getMeetingDetailsByIdEndpoint(meetingId), { params });
        return ResEither.data(MeetingDetailsSchema.parse(response.data));
    } catch (error) {
        logger.error('Error fetching meeting details:', error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Join Meeting
export async function joinMeeting(meetingId: string, meetingParticipantId: string, password: string): Promise<ResEither<AppError, MeetingToken>> {
    try {
        const params = { meetingParticipantId, password };
        const response = await api.client.post(joinMeetingEndpoint(meetingId), null, { params });
        return ResEither.data(MeetingTokenSchema.parse(response.data));
    } catch (error) {
        logger.error('Error joining meeting:', error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Guest Participants
export async function addGuestParticipant(meetingId: string, payload: AddGuestParticipantReq): Promise<ResEither<AppError, AddGuestParticipantRes>> {
    try {
        const parsedReq = AddGuestParticipantReqSchema.parse(payload);
        const res = await api.client.post(addGuestParticipantEndpoint(meetingId), parsedReq);
        return ResEither.data(AddGuestParticipantResSchema.parse(res.data));
    } catch (error) {
        logger.error('Error adding guest participant:', error);
        return ResEither.error(parseApiError(error));
    }
}

export async function removeGuestParticipant(meetingId: string, participantId: string): Promise<ResEither<AppError, void>> {
    try {
        await api.client.delete(removeGuestParticipantEndpoint(meetingId, participantId));
        return ResEither.data(undefined);
    } catch (error) {
        logger.error('Error removing guest participant:', error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Leave Meeting
export async function leaveMeeting(sessionToken: string): Promise<ResEither<AppError, void>> {
    try {
        const params = { sessionToken };
        await api.client.post(leaveMeetingEndpoint(), null, { params });
        return ResEither.data(undefined);
    } catch (error) {
        logger.error('Error leaving meeting:', error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion


/** Sends a heartbeat to the server to update presence and get meeting status. */
export async function sendHeartbeat(meetingId: string, request: HeartbeatReq): Promise<ResEither<AppError, MeetingStatusRes>> {
    try {
        const response = await api.client.post(sendHeartbeatEndpoint(meetingId), request);
        return ResEither.data(MeetingStatusResSchema.parse(response.data));
    } catch (error) {
        logger.debug('Heartbeat failed:', error);
        return ResEither.error(parseApiError(error));
    }
}
