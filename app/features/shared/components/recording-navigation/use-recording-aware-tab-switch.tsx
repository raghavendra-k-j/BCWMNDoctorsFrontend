import { useEffect, useState } from "react";
import { recordingNavigationFeatureFlags } from "./feature-flags";
import { RecordingTabSwitchDialog } from "./recording-tab-switch-dialog";
import type { RecordingNavigationController } from "./use-recording-navigation-controller";

type PendingTabTarget<T> = {
    value: T;
    label?: string;
};

export interface UseRecordingAwareTabSwitchOptions<T extends string> {
    currentValue: T;
    onCommit: (value: T) => void;
    recordingController: RecordingNavigationController;
    navigateOnComplete?: boolean;
}

export function useRecordingAwareTabSwitch<T extends string>({
    currentValue,
    onCommit,
    recordingController,
    navigateOnComplete = recordingNavigationFeatureFlags.navigateToPendingTargetOnComplete,
}: UseRecordingAwareTabSwitchOptions<T>) {
    const [pendingTarget, setPendingTarget] = useState<PendingTabTarget<T> | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [lastHandledCompletionId, setLastHandledCompletionId] = useState(0);

    const closeDialog = () => {
        setIsDialogOpen(false);
        setPendingTarget(null);
        setIsCompleting(false);
    };

    const stayHere = () => {
        closeDialog();
    };

    const requestTabChange = (value: T, label?: string) => {
        if (value === currentValue) {
            return;
        }

        if (recordingController.status === "idle") {
            onCommit(value);
            return;
        }

        setLastHandledCompletionId(recordingController.completionEventId);
        setPendingTarget({ value, label });
        setIsDialogOpen(true);
        setIsCompleting(false);
    };

    const stopAndContinue = () => {
        if (!pendingTarget) {
            closeDialog();
            return;
        }

        recordingController.abandon();
        onCommit(pendingTarget.value);
        closeDialog();
    };

    const completeRecording = () => {
        if (!pendingTarget) {
            return;
        }

        setLastHandledCompletionId(recordingController.completionEventId);
        recordingController.complete();

        if (!navigateOnComplete) {
            closeDialog();
            return;
        }

        setIsDialogOpen(true);
        setIsCompleting(true);
    };

    useEffect(() => {
        if (!isCompleting) {
            return;
        }

        if (recordingController.completionEventId === 0 || recordingController.completionEventId === lastHandledCompletionId) {
            return;
        }

        setLastHandledCompletionId(recordingController.completionEventId);

        if (recordingController.completionOutcome === "success" && pendingTarget) {
            onCommit(pendingTarget.value);
            closeDialog();
            return;
        }

        if (recordingController.completionOutcome === "error") {
            setIsCompleting(false);
        }
    }, [
        isCompleting,
        lastHandledCompletionId,
        onCommit,
        pendingTarget,
        recordingController.completionEventId,
        recordingController.completionOutcome,
    ]);

    useEffect(() => {
        if (isCompleting || !isDialogOpen || !pendingTarget) {
            return;
        }

        if (recordingController.completionEventId === 0 || recordingController.completionEventId === lastHandledCompletionId) {
            return;
        }

        setLastHandledCompletionId(recordingController.completionEventId);

        if (recordingController.completionOutcome !== "success") {
            return;
        }

        if (navigateOnComplete) {
            onCommit(pendingTarget.value);
        }

        closeDialog();
    }, [
        isCompleting,
        isDialogOpen,
        lastHandledCompletionId,
        navigateOnComplete,
        onCommit,
        pendingTarget,
        recordingController.completionEventId,
        recordingController.completionOutcome,
    ]);

    return {
        requestTabChange,
        dialog: (
            <RecordingTabSwitchDialog
                open={isDialogOpen}
                status={recordingController.status}
                targetLabel={pendingTarget?.label ?? null}
                isCompleting={isCompleting}
                onOpenChange={(open) => {
                    if (!open) {
                        stayHere();
                        return;
                    }

                    setIsDialogOpen(true);
                }}
                onStopAndContinue={stopAndContinue}
                onStayHere={stayHere}
                onCompleteRecording={completeRecording}
            />
        ),
    };
}
