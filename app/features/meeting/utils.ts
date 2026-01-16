import { meetingRoute } from "../shared/routes/shared-routes";
import { buildRouteUrl } from "../shared/utils/route-utils";

export type MeetingUrlParams = {
    participantId: string;
    password: string;
};

/**
 * Constructs the relative route path for joining a meeting.
 * Used for internal client-side navigation.
 */
export function joinMeetingURL(meetingLink: string, { participantId, password }: MeetingUrlParams) {
    return buildRouteUrl(meetingRoute, {
        pathParams: { meetingLink: meetingLink },
        queryParams: { participantId, password }
    });
}

/**
 * Generates the fully qualified URL for joining a meeting.
 * Intended for sharing or external navigation usage.
 */
export function joinMeetingFullURL(meetingLink: string, params: MeetingUrlParams) {
    const url = joinMeetingURL(meetingLink, params);
    return new URL(url, window.location.origin).href;
}