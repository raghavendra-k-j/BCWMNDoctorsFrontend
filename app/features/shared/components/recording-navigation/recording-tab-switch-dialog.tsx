import type { RecordButtonStatus } from "@/features/transcribe";
import { transcribeNamespace } from "@/i18n/namespaces";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { CalloutCard } from "@/ui/components/alert-dialog/callout-card";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { AlertCircle, LoaderCircle, Mic, PauseCircle, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

type DialogStatus = Exclude<RecordButtonStatus, "idle">;

type StatusIntent = "error" | "warning" | "primary" | "danger";

const STATUS_CONFIG: Record<Exclude<DialogStatus, "error">, { icon: LucideIcon; intent: StatusIntent; pulse?: boolean; spin?: boolean }> = {
    recording: { icon: Mic, intent: "error", pulse: true },
    paused: { icon: PauseCircle, intent: "warning" },
    processing: { icon: LoaderCircle, intent: "primary", spin: true },
};

const INTENT_STYLES: Record<StatusIntent, { bg: string; fg: string }> = {
    error: { bg: "var(--color-error-100)", fg: "var(--color-error-600)" },
    warning: { bg: "var(--color-warning-100)", fg: "var(--color-warning-600)" },
    primary: { bg: "var(--color-primary-100)", fg: "var(--color-primary-600)" },
    danger: { bg: "var(--dialog-media-bg-danger)", fg: "var(--color-error-600)" },
};

export interface RecordingTabSwitchDialogProps {
    open: boolean;
    status: RecordButtonStatus;
    errorMessage?: string | null;
    errorDescription?: string | null;
    isCompleting?: boolean;
    onOpenChange: (open: boolean) => void;
    onStayHere: () => void;
    onCompleteRecording: () => void;
}

export function RecordingTabSwitchDialog({
    open,
    status,
    errorMessage = null,
    errorDescription = null,
    isCompleting = false,
    onOpenChange,
    onStayHere,
    onCompleteRecording,
}: RecordingTabSwitchDialogProps) {
    const { t } = useTranslation(transcribeNamespace);

    // idle should never actually appear in this dialog
    if (status === "idle") return null;

    const isError = status === "error";
    const isProcessing = status === "processing";
    const statusKey = `recordingTabSwitch.${status}`;

    const title = t(`${statusKey}.title`);
    const description = t(`${statusKey}.description`);
    const primaryLabel = t(`${statusKey}.primaryAction`);
    const secondaryLabel = !isProcessing ? t(`${statusKey}.secondaryAction`) : null;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent
                className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
                style={{ borderRadius: "var(--dialog-border-radius)" }}
            >
                <div className="flex-1 min-h-0 overflow-y-auto">
                    {isError ? (
                        <ErrorSection
                            title={title}
                            description={description}
                            errorMessage={errorMessage}
                            errorDescription={errorDescription}
                        />
                    ) : (
                        <StatusSection
                            status={status as Exclude<DialogStatus, "error">}
                            title={title}
                            description={description}
                        />
                    )}
                </div>

                <AlertDialogFooter
                    className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                    style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                >
                    {secondaryLabel && (
                        <Button variant="outline" onClick={onStayHere}>
                            {secondaryLabel}
                        </Button>
                    )}
                    <Button
                        variant="default"
                        onClick={isProcessing ? onStayHere : onCompleteRecording}
                        loading={isCompleting && !isError}
                    >
                        {primaryLabel}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function StatusSection({
    status,
    title,
    description,
}: {
    status: Exclude<DialogStatus, "error">;
    title: string;
    description: string;
}) {
    const config = STATUS_CONFIG[status];
    const styles = INTENT_STYLES[config.intent];

    return (
        <AlertDialogHeader className="items-center gap-2 px-5 py-6 text-center space-y-0">
            <AlertDialogMedia
                className="relative"
                style={{
                    width: "var(--dialog-status-icon-size)",
                    height: "var(--dialog-status-icon-size)",
                    borderRadius: "var(--dialog-status-icon-radius)",
                    backgroundColor: styles.bg,
                }}
            >
                {config.pulse && (
                    <span
                        className="absolute inset-0 animate-ping opacity-30"
                        style={{
                            backgroundColor: styles.bg,
                            borderRadius: "var(--dialog-status-icon-radius)",
                        }}
                    />
                )}
                <config.icon
                    className={cn("relative", config.spin && "animate-spin")}
                    style={{
                        color: styles.fg,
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
                {title}
            </AlertDialogTitle>

            <AlertDialogDescription
                className="text-secondary"
                style={{
                    fontSize: "var(--dialog-body-font-size)",
                    lineHeight: "var(--dialog-body-line-height)",
                }}
            >
                {description}
            </AlertDialogDescription>
        </AlertDialogHeader>
    );
}

function ErrorSection({
    title,
    description,
    errorMessage,
    errorDescription,
}: {
    title: string;
    description: string;
    errorMessage: string | null;
    errorDescription: string | null;
}) {
    const styles = INTENT_STYLES.danger;
    const hasServerDetail = !!errorMessage || !!errorDescription;

    return (
        <div className="px-5 pt-6 pb-5">
            <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                <AlertDialogMedia
                    className="relative"
                    style={{
                        width: "var(--dialog-status-icon-size)",
                        height: "var(--dialog-status-icon-size)",
                        borderRadius: "var(--dialog-status-icon-radius)",
                        backgroundColor: styles.bg,
                    }}
                >
                    <AlertCircle
                        className="relative"
                        style={{
                            color: styles.fg,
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
                    {title}
                </AlertDialogTitle>
            </AlertDialogHeader>

            <div className="mt-4">
                <CalloutCard
                    intent="error"
                    message={hasServerDetail ? (errorMessage ?? undefined) : undefined}
                    detail={hasServerDetail ? (errorDescription ?? undefined) : description}
                />
            </div>
        </div>
    );
}
