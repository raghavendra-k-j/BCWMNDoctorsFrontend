import { meetingRoute } from "../shared/routes/shared-routes";
import { replaceRouteParams } from "../shared/utils/route-utils";

export function joinMeetingURL(meetingLink: string) {
    return replaceRouteParams(meetingRoute, { meetingLink: meetingLink });
}

