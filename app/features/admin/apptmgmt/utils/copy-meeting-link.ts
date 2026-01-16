import { joinMeetingFullURL, type MeetingUrlParams } from "@/features/meeting/utils";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";

export function copyMeetingLink(linkId: string, params: MeetingUrlParams, message: string) {
    const url = joinMeetingFullURL(linkId, params);
    copyToClipboard(url, { message });
}