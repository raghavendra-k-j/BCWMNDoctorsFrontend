import { errorToast } from "@/ui/components/toast";

export function showApplyTranscriptionError(e: unknown) {
    errorToast("Failed to apply transcription");
}