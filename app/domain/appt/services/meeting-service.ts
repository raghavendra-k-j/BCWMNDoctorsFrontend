import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { minutesToSeconds } from "@/core/utils/time-conversion";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseMeetingConfig, type MeetingConfig } from "../models/meeting-config";
import { parseMeetingDetails, parseMeetingToken, type MeetingDetails, type MeetingToken } from "../models/meeting-details";


export async function getMeetingDetails(link: string): Promise<ResEither<AppError, MeetingDetails>> {
    try {
        const response = await api.client.get(`/dev/api/v2/appointments/meeting/${link}/details`);
        const details = parseMeetingDetails(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching meeting details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function generateMeetingToken(link: string): Promise<ResEither<AppError, MeetingToken>> {
    try {
        const response = await api.client.post(`/dev/api/v2/appointments/meeting/${link}/token`);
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