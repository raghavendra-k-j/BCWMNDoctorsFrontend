import { errorToast, infoToast } from "@/ui/components/toast";

export function showApplyTranscriptionError(e: unknown) {
    errorToast("Failed to apply transcription");
}

export function showApplyTranscriptionSuccess() {
    infoToast("Transcription applied successfully");
}