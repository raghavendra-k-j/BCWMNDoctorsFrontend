import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { minutesToSeconds } from "@/core/utils/time-conversion";
import { generateMeetingTokenEndpoint, getMeetingDetailsEndpoint } from "@/features/shared/endpoints/meeting";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseMeetingConfig, type MeetingConfig } from "../models/meeting-config";
import { parseMeetingDetails, parseMeetingToken, type MeetingDetails, type MeetingToken } from "../models/meeting-details";


export async function getMeetingDetails(link: string, participantId: string, password: string): Promise<ResEither<AppError, MeetingDetails>> {
    try {
        const params: Record<string, any> = {
            participantId,
            password
        };
        
        const response = await api.client.get(getMeetingDetailsEndpoint(link), { params });
        const details = parseMeetingDetails(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching meeting details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function generateMeetingToken(link: string, guestUserId?: string | null, participantId?: string, password?: string): Promise<ResEither<AppError, MeetingToken>> {
    try {
        // const params = guestUserId ? { guestUserId } : undefined;
        // Old logic was simple, now we need a more robust object construction
        const params: Record<string, any> = {};
        if (guestUserId) params.guestUserId = guestUserId;
        if (participantId) params.participantId = participantId;
        if (password) params.password = password;

        const response = await api.client.post(generateMeetingTokenEndpoint(link), null, { params });
        const token = parseMeetingToken(response.data);
        return ResEither.data(token);
    }
    catch (error) {
        logger.error('Error generating meeting token:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getMeetingConfig(link: string): Promise<ResEither<AppError, MeetingConfig>> {
    try {
        return ResEither.data(parseMeetingConfig({
            startWarningSeconds: minutesToSeconds(1),
            endWarningSeconds: minutesToSeconds(1),
            minDownloadBandwidthMbps: 1,
            minUploadBandwidthMbps: 1,
            blockJoinOnLowBandwidth: true,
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

