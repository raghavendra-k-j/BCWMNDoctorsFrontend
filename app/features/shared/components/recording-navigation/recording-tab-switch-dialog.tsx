import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { AlertCircle, LoaderCircle, Mic, PauseCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { transcribeNamespace } from "@/i18n/namespaces";
import type { CSSProperties } from "react";
import type { RecordButtonStatus } from "@/features/transcribe";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { CalloutCard } from "@/ui/components/alert-dialog/callout-card";

const STATUS_VISUALS: Record<
    Exclude<RecordButtonStatus, "error">,
    {
        icon: typeof Mic;
        containerStyle: CSSProperties;
        iconStyle: CSSProperties;
        labelStyle: CSSProperties;
        pulse: boolean;
        spin: boolean;
    }
> = {
    idle: {
        icon: Mic,
        containerStyle: { backgroundColor: "var(--color-neutral-soft)" },
        iconStyle: { color: "var(--color-neutral-on-soft)" },
        labelStyle: { color: "var(--color-text-default)" },
        pulse: false,
        spin: false,
    },
    recording: {
        icon: Mic,
        containerStyle: { backgroundColor: "var(--color-rose-soft)" },
        iconStyle: { color: "var(--color-rose-on-soft)" },
        labelStyle: { color: "var(--color-rose-on-soft)" },
        pulse: true,
        spin: false,
    },
    paused: {
        icon: PauseCircle,
        containerStyle: { backgroundColor: "var(--color-amber-soft)" },
        iconStyle: { color: "var(--color-amber-on-soft)" },
        labelStyle: { color: "var(--color-amber-on-soft)" },
        pulse: false,
        spin: false,
    },
    processing: {
        icon: LoaderCircle,
        containerStyle: { backgroundColor: "var(--color-sky-soft)" },
        iconStyle: { color: "var(--color-sky-on-soft)" },
        labelStyle: { color: "var(--color-sky-on-soft)" },
        pulse: true,
        spin: true,
    },
};

export interface RecordingTabSwitchDialogProps {
    open: boolean;
    status: RecordButtonStatus;
    targetLabel?: string | null;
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
    targetLabel: _targetLabel,
    errorMessage = null,
    errorDescription = null,
    isCompleting = false,
    onOpenChange,
    onStayHere,
    onCompleteRecording,
}: RecordingTabSwitchDialogProps) {
    const { t } = useTranslation(transcribeNamespace);
    const isError = status === "error";

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-sm overflow-hidden p-0 gap-0 rounded-lg flex flex-col max-h-[85dvh]">
                <AlertDialogHeader className="sr-only">
                    <AlertDialogTitle>
                        {t("recordingTabSwitch.title")}
                    </AlertDialogTitle>
                </AlertDialogHeader>

                <div className="flex-1 min-h-0 overflow-y-auto">
                    {isError ? (
                        <ErrorContent
                            errorMessage={errorMessage}
                            errorDescription={errorDescription}
                            t={t}
                        />
                    ) : (
                        <ActiveContent
                            status={status as Exclude<RecordButtonStatus, "error">}
                            isCompleting={isCompleting}
                            t={t}
                        />
                    )}
                </div>

                <AlertDialogFooter className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0">
                    <Button variant="outline" onClick={onStayHere}>
                        {t("recordingTabSwitch.actions.stayHere")}
                    </Button>
                    <Button
                        variant="default"
                        onClick={onCompleteRecording}
                        loading={isCompleting && !isError}
                    >
                        {isError
                            ? t("recordingTabSwitch.actions.retry")
                            : t("recordingTabSwitch.actions.completeRecording")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function ActiveContent({
    status,
    isCompleting,
    t,
}: {
    status: Exclude<RecordButtonStatus, "error">;
    isCompleting: boolean;
    t: ReturnType<typeof useTranslation>["t"];
}) {
    const visuals = STATUS_VISUALS[status];
    const StatusIcon = visuals.icon;

    const description =
        isCompleting && status === "processing"
            ? t("recordingTabSwitch.waiting")
            : t(`recordingTabSwitch.status.${status}.description`);

    return (
        <div className="flex flex-col items-center gap-4 px-5 py-6 text-center border-b border-neutral-100">
            <div className="relative shrink-0">
                {visuals.pulse && (
                    <span
                        className="absolute inset-0 animate-ping opacity-30"
                        style={{
                            ...visuals.containerStyle,
                            borderRadius: "var(--dialog-status-icon-radius)",
                        }}
                        aria-hidden
                    />
                )}
                <div
                    className="relative flex items-center justify-center"
                    style={{
                        ...visuals.containerStyle,
                        width: "var(--dialog-status-icon-size)",
                        height: "var(--dialog-status-icon-size)",
                        borderRadius: "var(--dialog-status-icon-radius)",
                    }}
                >
                    <StatusIcon
                        className={cn(visuals.spin && "animate-spin")}
                        style={{
                            ...visuals.iconStyle,
                            width: "var(--dialog-status-icon-inner-size)",
                            height: "var(--dialog-status-icon-inner-size)",
                        }}
                    />
                </div>
            </div>

            <div className="space-y-1">
                <p
                    className="tracking-tight"
                    style={{
                        ...visuals.labelStyle,
                        fontSize: "var(--dialog-title-font-size)",
                        fontWeight: "var(--dialog-title-font-weight)",
                        lineHeight: "var(--dialog-title-line-height)",
                    }}
                >
                    {t(`recordingTabSwitch.status.${status}.title`)}
                </p>
                {description && (
                    <AlertDialogDescription
                        className="text-secondary"
                        style={{
                            fontSize: "var(--dialog-body-font-size)",
                            lineHeight: "var(--dialog-body-line-height)",
                        }}
                    >
                        {description}
                    </AlertDialogDescription>
                )}
            </div>
        </div>
    );
}

function ErrorContent({
    errorMessage,
    errorDescription,
    t,
}: {
    errorMessage: string | null;
    errorDescription: string | null;
    t: ReturnType<typeof useTranslation>["t"];
}) {
    const hasServerDetail = errorMessage !== null || errorDescription !== null;

    return (
        <div className="px-5 pt-5 pb-4 border-b border-neutral-100">
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                <div
                    className="flex shrink-0 items-center justify-center mb-3 sm:mb-0 sm:row-span-2 sm:self-start"
                    style={{
                        width: "var(--dialog-icon-size)",
                        height: "var(--dialog-icon-size)",
                        borderRadius: "var(--dialog-icon-radius)",
                        backgroundColor: "var(--dialog-media-bg-danger)",
                    }}
                    aria-hidden
                >
                    <AlertCircle
                        className="text-red-600"
                        style={{
                            width: "var(--dialog-icon-inner-size)",
                            height: "var(--dialog-icon-inner-size)",
                        }}
                    />
                </div>

                <p
                    className="text-default tracking-tight self-end"
                    style={{
                        fontSize: "var(--dialog-title-font-size)",
                        fontWeight: "var(--dialog-title-font-weight)",
                        lineHeight: "var(--dialog-title-line-height)",
                    }}
                >
                    {t("recordingTabSwitch.status.error.title")}
                </p>
                <AlertDialogDescription
                    className="text-secondary self-start"
                    style={{
                        fontSize: "var(--dialog-body-font-size)",
                        lineHeight: "var(--dialog-body-line-height)",
                    }}
                >
                    {t("recordingTabSwitch.status.error.description")}
                </AlertDialogDescription>
            </div>

            {hasServerDetail && (
                <div className="mt-3">
                    <CalloutCard
                        intent="error"
                        message={errorMessage ?? undefined}
                        detail={errorDescription ?? undefined}
                    />
                </div>
            )}
        </div>
    );
}
