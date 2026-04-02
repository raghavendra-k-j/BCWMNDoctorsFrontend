import type { RecordButtonCompletion, RecordButtonRef, RecordButtonStatus } from "@/features/transcribe";
import { useRef, useState, type MutableRefObject } from "react";

export interface RecordingNavigationController {
    recordButtonRef: MutableRefObject<RecordButtonRef | null>;
    status: RecordButtonStatus;
    completionEventId: number;
    completionOutcome: RecordButtonCompletion | null;
    handleStatusChange: (status: RecordButtonStatus) => void;
    handleCompletionChange: (completion: RecordButtonCompletion) => void;
    abandon: () => void;
    complete: () => void;
}

export function useRecordingNavigationController({
    recordButtonRef,
    onStatusChange,
    onCompletionChange,
}: {
    recordButtonRef?: MutableRefObject<RecordButtonRef | null>;
    onStatusChange?: (status: RecordButtonStatus) => void;
    onCompletionChange?: (completion: RecordButtonCompletion) => void;
} = {}): RecordingNavigationController {
    const internalRecordButtonRef = useRef<RecordButtonRef | null>(null);
    const resolvedRecordButtonRef = recordButtonRef ?? internalRecordButtonRef;
    const [status, setStatus] = useState<RecordButtonStatus>("idle");
    const [completionState, setCompletionState] = useState<{
        id: number;
        outcome: RecordButtonCompletion | null;
    }>({
        id: 0,
        outcome: null,
    });

    const handleStatusChange = (nextStatus: RecordButtonStatus) => {
        setStatus(nextStatus);
        onStatusChange?.(nextStatus);
    };

    const handleCompletionChange = (nextOutcome: RecordButtonCompletion) => {
        setCompletionState((current) => ({
            id: current.id + 1,
            outcome: nextOutcome,
        }));
        onCompletionChange?.(nextOutcome);
    };

    const abandon = () => {
        resolvedRecordButtonRef.current?.cancel();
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
        completionEventId: completionState.id,
        completionOutcome: completionState.outcome,
        handleStatusChange,
        handleCompletionChange,
        abandon,
        complete,
    };
}
