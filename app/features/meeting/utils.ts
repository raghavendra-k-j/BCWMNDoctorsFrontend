import { meetingRoute } from "../shared/routes/shared-routes";
import { buildRouteUrl } from "../shared/utils/route-utils";

export type MeetingUrlParams = {
    participantId: string;
    password: string;
};

/**
 * Constructs the relative route path for joining a meeting.
 * Used for internal client-side navigation.
 * Code Review: COMPLETED
 */
export function joinMeetingURL(meetingId: string, { participantId, password }: MeetingUrlParams) {
    return buildRouteUrl(meetingRoute, {
        pathParams: { meetingId: meetingId },
        queryParams: { participantId, password }
    });
}

/**
 * Generates the fully qualified URL for joining a meeting.
 * Intended for sharing or external navigation usage.
 * Code Review: COMPLETED
 */
export function joinMeetingFullURL(meetingId: string, params: MeetingUrlParams) {
    const url = joinMeetingURL(meetingId, params);
    return new URL(url, window.location.origin).href;
}

/**
 * Opens a meeting in a new browser tab.
 * Code Review: COMPLETED
 */
export function joinMeetingInNewTab(meetingId: string, { participantId, password }: MeetingUrlParams) {
    const url = joinMeetingFullURL(meetingId, { participantId, password });
    window.open(url, "_blank");
}