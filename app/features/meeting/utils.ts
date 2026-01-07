import { meetingRoute } from "../shared/routes/shared-routes";
import { buildRouteUrl } from "../shared/utils/route-utils";

export function joinMeetingURL(meetingLink: string) {
    return buildRouteUrl(meetingRoute, { pathParams: { meetingLink } });
}

export function joinMeetingFullURL(meetingLink: string) {
    return new URL(joinMeetingURL(meetingLink), window.location.origin).href;
}

