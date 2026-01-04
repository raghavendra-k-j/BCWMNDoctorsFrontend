import { joinMeetingFullURL } from "@/features/meeting/utils";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";

export function copyMeetingLink(linkId: string, message: string) {
    const url = joinMeetingFullURL(linkId);
    copyToClipboard(url, { message });
}