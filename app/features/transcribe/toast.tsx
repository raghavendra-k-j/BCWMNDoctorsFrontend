import { errorToast, infoToast } from "@/ui/components/toast";

export function showApplyTranscriptionError(e: unknown, { message = "Failed to apply transcription" }: { message?: string } = {}) {
    errorToast(message);
}

export function showApplyTranscriptionSuccess({ message = "Transcription applied successfully" }: { message?: string } = {}) {
    infoToast(message);
}