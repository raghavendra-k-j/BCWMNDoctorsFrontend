import i18n from "@/i18n/i18n";
import { transcribeNamespace } from "@/i18n/namespaces";
import { errorToast, infoToast, warningToast } from "@/ui/components/toast";
import { openSpeakingGuide } from "./guide/guide-opener";

export function showApplyTranscriptionError(e: unknown, { message = "Failed to apply transcription" }: { message?: string } = {}) {
    errorToast(message);
}

export function showApplyTranscriptionSuccess({ message = "Transcription applied successfully" }: { message?: string } = {}) {
    infoToast(message);
}

export function showNoChangeTranscriptionWarning() {
    warningToast(
        i18n.t("feedback.noChange.title", { ns: transcribeNamespace }),
        {
            description: i18n.t("feedback.noChange.description", { ns: transcribeNamespace }),
            duration: 5000,
            action: {
                label: i18n.t("feedback.noChange.actionLabel", { ns: transcribeNamespace }),
                onClick: openSpeakingGuide,
            },
        }
    );
}

export function showNoVoiceDetectedWarning() {
    warningToast(
        i18n.t("feedback.noVoice.title", { ns: transcribeNamespace }),
        {
            description: i18n.t("feedback.noVoice.description", { ns: transcribeNamespace }),
            duration: 5000,
        }
    );
}
