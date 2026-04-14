import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { useTranslation } from "react-i18next";
import { baseNamespace } from "@/i18n/namespaces";
import { RecordingTabSwitchDialog } from "./recording-tab-switch-dialog";
import type { RecordingNavigationController } from "./use-recording-navigation-controller";

type GuardMode = "recording" | "unsaved" | null;

type PendingNavigation = {
    proceed?: () => void;
    reset?: () => void;
};

interface RecordingPageNavigationGuardProps {
    recordingController: RecordingNavigationController;
    hasUnsavedChanges?: () => boolean;
    onDiscardUnsavedChanges?: () => void;
}

export function RecordingPageNavigationGuard({
    recordingController,
    hasUnsavedChanges = () => false,
    onDiscardUnsavedChanges,
}: RecordingPageNavigationGuardProps) {
    const { t } = useTranslation(baseNamespace);
    const [mode, setMode] = useState<GuardMode>(null);
    const [isCompleting, setIsCompleting] = useState(false);
    const [lastHandledCompletionId, setLastHandledCompletionId] = useState(0);
    const pendingNavigationRef = useRef<PendingNavigation | null>(null);

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        (recordingController.status !== "idle" || hasUnsavedChanges()) &&
        currentLocation.pathname !== nextLocation.pathname
    );

    const clearGuardState = () => {
        setMode(null);
        setIsCompleting(false);
    };

    const resetPendingNavigation = () => {
        pendingNavigationRef.current?.reset?.();
        pendingNavigationRef.current = null;
        clearGuardState();
    };

    const proceedPendingNavigation = () => {
        pendingNavigationRef.current?.proceed?.();
        pendingNavigationRef.current = null;
        clearGuardState();
    };

    const continueAfterRecording = () => {
        if (hasUnsavedChanges()) {
            setMode("unsaved");
            setIsCompleting(false);
            return;
        }

        proceedPendingNavigation();
    };

    useEffect(() => {
        if (blocker.state !== "blocked") {
            return;
        }

        pendingNavigationRef.current = {
            proceed: blocker.proceed,
            reset: blocker.reset,
        };
        setMode(recordingController.status !== "idle" ? "recording" : "unsaved");
        setIsCompleting(false);
        setLastHandledCompletionId(recordingController.completionEventId);
    }, [blocker.proceed, blocker.reset, blocker.state, recordingController.completionEventId, recordingController.status]);

    useEffect(() => {
        if (mode !== "recording") {
            return;
        }

        if (
            recordingController.completionEventId === 0 ||
            recordingController.completionEventId === lastHandledCompletionId
        ) {
            return;
        }

        setLastHandledCompletionId(recordingController.completionEventId);

        if (recordingController.completionOutcome === "success") {
            continueAfterRecording();
            return;
        }

        if (recordingController.completionOutcome === "error") {
            setIsCompleting(false);
        }
    }, [
        hasUnsavedChanges,
        lastHandledCompletionId,
        mode,
        recordingController.completionEventId,
        recordingController.completionOutcome,
    ]);

    return (
        <>
            <RecordingTabSwitchDialog
                open={mode === "recording"}
                status={recordingController.status}
                errorMessage={recordingController.error?.message ?? null}
                errorDescription={recordingController.error?.description ?? null}
                isCompleting={isCompleting}
                onOpenChange={(open) => {
                    if (!open) {
                        resetPendingNavigation();
                    }
                }}
                onStayHere={resetPendingNavigation}
                onCompleteRecording={() => {
                    setLastHandledCompletionId(recordingController.completionEventId);
                    recordingController.complete();
                    setIsCompleting(true);
                }}
            />

            <ConfirmationDialog
                open={mode === "unsaved"}
                onOpenChange={(open) => {
                    if (!open && mode === "unsaved") {
                        resetPendingNavigation();
                    }
                }}
                title={t("unsavedChangesDialog.title")}
                description={t("unsavedChangesDialog.description")}
                confirmLabel={t("unsavedChangesDialog.confirm")}
                cancelLabel={t("unsavedChangesDialog.cancel")}
                variant="destructive"
                onConfirm={() => {
                    onDiscardUnsavedChanges?.();
                    proceedPendingNavigation();
                }}
                onCancel={resetPendingNavigation}
            />
        </>
    );
}
