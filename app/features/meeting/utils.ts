import { meetingRoute } from "../shared/routes/shared-routes";
import { replaceRouteParams } from "../shared/utils/route-utils";

export function joinMeetingURL(meetingLink: string) {
    return replaceRouteParams(meetingRoute, { meetingLink: meetingLink });
}

export function formatApptDateTime(startsAt: Date) {
    return new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
    }).format(startsAt);
}