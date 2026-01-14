import { meetingRoute } from "../shared/routes/shared-routes";
import { buildRouteUrl } from "../shared/utils/route-utils";

/**
 * Constructs the relative route path for joining a meeting.
 * Used for internal client-side navigation.
 */
export function joinMeetingURL(meetingLink: string, { meetingParticipantId }: { meetingParticipantId: string }) {
    return buildRouteUrl(meetingRoute, {
        pathParams: { meetingLink: meetingLink },
        queryParams: { meetingParticipantId: meetingParticipantId }
    });
}

/**
 * Generates the fully qualified URL for joining a meeting.
 * Intended for sharing or external navigation usage.
 */
export function joinMeetingFullURL(meetingLink: string, { meetingParticipantId }: { meetingParticipantId: string }) {
    const url = joinMeetingURL(meetingLink, {
        meetingParticipantId: meetingParticipantId
    });
    return new URL(url, window.location.origin).href;
}