import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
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


