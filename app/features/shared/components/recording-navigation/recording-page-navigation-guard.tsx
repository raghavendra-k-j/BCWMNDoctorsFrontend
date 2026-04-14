import { baseNamespace } from "@/i18n/namespaces";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { Button } from "@/ui/components/button";
import { AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useBlocker } from "react-router-dom";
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

            <AlertDialog
                open={mode === "unsaved"}
                onOpenChange={(open) => {
                    if (!open && mode === "unsaved") {
                        resetPendingNavigation();
                    }
                }}
            >
                <AlertDialogContent
                    className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
                    style={{ borderRadius: "var(--dialog-border-radius)" }}
                >
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <div className="px-5 pt-6 pb-5">
                            <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                                <AlertDialogMedia
                                    className="relative"
                                    style={{
                                        width: "var(--dialog-status-icon-size)",
                                        height: "var(--dialog-status-icon-size)",
                                        borderRadius: "var(--dialog-status-icon-radius)",
                                        backgroundColor: "var(--color-warning-100)",
                                    }}
                                >
                                    <AlertCircle
                                        className="relative"
                                        style={{
                                            color: "var(--color-warning-600)",
                                            width: "var(--dialog-status-icon-inner-size)",
                                            height: "var(--dialog-status-icon-inner-size)",
                                        }}
                                    />
                                </AlertDialogMedia>

                                <AlertDialogTitle
                                    style={{
                                        fontSize: "var(--dialog-title-font-size)",
                                        fontWeight: "var(--dialog-title-font-weight)",
                                        lineHeight: "var(--dialog-title-line-height)",
                                    }}
                                >
                                    {t("unsavedChangesDialog.title")}
                                </AlertDialogTitle>

                                <AlertDialogDescription
                                    className="text-secondary"
                                    style={{
                                        fontSize: "var(--dialog-body-font-size)",
                                        lineHeight: "var(--dialog-body-line-height)",
                                    }}
                                >
                                    {t("unsavedChangesDialog.description")}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                        </div>
                    </div>

                    <AlertDialogFooter
                        className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                        style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                    >
                        <Button variant="outline" onClick={resetPendingNavigation}>
                            {t("unsavedChangesDialog.primaryAction")}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                onDiscardUnsavedChanges?.();
                                proceedPendingNavigation();
                            }}
                        >
                            {t("unsavedChangesDialog.secondaryAction")}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
