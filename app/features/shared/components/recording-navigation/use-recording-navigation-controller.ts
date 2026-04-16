import type { AppError } from "@/core/error/app-error";
import type { RecordButtonCompletion, RecordButtonRef, RecordButtonStatus } from "@/features/transcribe";
import { useRef, useState, type MutableRefObject } from "react";

export interface RecordingNavigationController {
    recordButtonRef: MutableRefObject<RecordButtonRef | null>;
    status: RecordButtonStatus;
    error: AppError | null;
    completionEventId: number;
    completionOutcome: RecordButtonCompletion | null;
    handleStatusChange: (status: RecordButtonStatus) => void;
    handleCompletionChange: (completion: RecordButtonCompletion) => void;
    handleErrorChange: (error: AppError | null) => void;
    complete: () => void;
}

export function useRecordingNavigationController({
    recordButtonRef,
    onStatusChange,
    onCompletionChange,
    onErrorChange,
}: {
    recordButtonRef?: MutableRefObject<RecordButtonRef | null>;
    onStatusChange?: (status: RecordButtonStatus) => void;
    onCompletionChange?: (completion: RecordButtonCompletion) => void;
    onErrorChange?: (error: AppError | null) => void;
} = {}): RecordingNavigationController {
    const internalRecordButtonRef = useRef<RecordButtonRef | null>(null);
    const resolvedRecordButtonRef = recordButtonRef ?? internalRecordButtonRef;
    const [status, setStatus] = useState<RecordButtonStatus>("idle");
    const [error, setError] = useState<AppError | null>(null);
    const [completionState, setCompletionState] = useState<{
        id: number;
        outcome: RecordButtonCompletion | null;
    }>({
        id: 0,
        outcome: null,
    });

    const handleStatusChange = (nextStatus: RecordButtonStatus) => {
        setStatus(nextStatus);
        if (nextStatus !== "error") {
            setError(null);
            onErrorChange?.(null);
        }
        onStatusChange?.(nextStatus);
    };

    const handleCompletionChange = (nextOutcome: RecordButtonCompletion) => {
        setCompletionState((current) => ({
            id: current.id + 1,
            outcome: nextOutcome,
        }));
        if (nextOutcome === "success") {
            setError(null);
            onErrorChange?.(null);
        }
        onCompletionChange?.(nextOutcome);
    };

    const handleErrorChange = (nextError: AppError | null) => {
        setError(nextError);
        onErrorChange?.(nextError);
    };

    const complete = () => {
        switch (status) {
            case "recording":
            case "paused":
                resolvedRecordButtonRef.current?.stop();
                return;
            case "error":
                resolvedRecordButtonRef.current?.retry();
                return;
            default:
                return;
        }
    };

    return {
        recordButtonRef: resolvedRecordButtonRef,
        status,
        error,
        completionEventId: completionState.id,
        completionOutcome: completionState.outcome,
        handleStatusChange,
        handleCompletionChange,
        handleErrorChange,
        complete,
    };
}
