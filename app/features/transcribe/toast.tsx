import i18n from "@/i18n/i18n";
import { transcribeNamespace } from "@/i18n/namespaces";
import { errorToast, infoToast, warningToast } from "@/ui/components/toast";
import { TranscriberErrorKeys } from "./translation-keys";

export function showApplyTranscriptionError(e: unknown, { message = "Failed to apply transcription" }: { message?: string } = {}) {
    errorToast(message);
}

export function showApplyTranscriptionSuccess({ message = "Transcription applied successfully" }: { message?: string } = {}) {
    infoToast(message);
}

export function showNoChangeTranscriptionWarning() {
    warningToast(
        i18n.t(TranscriberErrorKeys.noChange.message, { ns: transcribeNamespace }),
        {
            description: i18n.t(TranscriberErrorKeys.noChange.description, { ns: transcribeNamespace }),
            duration: 5000,
        }
    );
}

export function showNoVoiceDetectedWarning() {
    warningToast(
        i18n.t(TranscriberErrorKeys.noVoice.message, { ns: transcribeNamespace }),
        {
            description: i18n.t(TranscriberErrorKeys.noVoice.description, { ns: transcribeNamespace }),
            duration: 5000,
        }
    );
}

export function showContentMismatchWarning() {
    warningToast(
        i18n.t(TranscriberErrorKeys.contentMismatch.message, { ns: transcribeNamespace }),
        {
            description: i18n.t(TranscriberErrorKeys.contentMismatch.description, { ns: transcribeNamespace }),
            duration: 5000,
        }
    );
}