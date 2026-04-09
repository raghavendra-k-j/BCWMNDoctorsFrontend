import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { AlertCircle, LoaderCircle, Mic, PauseCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { transcribeNamespace } from "@/i18n/namespaces";
import type { CSSProperties } from "react";
import type { RecordButtonStatus } from "@/features/transcribe";

const STATUS_META: Record<
    RecordButtonStatus,
    {
        icon: typeof Mic;
        iconContainerStyle: CSSProperties;
        iconStyle: CSSProperties;
        labelStyle: CSSProperties;
        showPulse: boolean;
    }
> = {
    idle: {
        icon: Mic,
        iconContainerStyle: { backgroundColor: "var(--color-neutral-soft)" },
        iconStyle: { color: "var(--color-neutral-on-soft)" },
        labelStyle: { color: "var(--color-text-default)" },
        showPulse: false,
    },
    recording: {
        icon: Mic,
        iconContainerStyle: { backgroundColor: "var(--color-rose-soft)" },
        iconStyle: { color: "var(--color-rose-on-soft)" },
        labelStyle: { color: "var(--color-rose-on-soft)" },
        showPulse: true,
    },
    paused: {
        icon: PauseCircle,
        iconContainerStyle: { backgroundColor: "var(--color-amber-soft)" },
        iconStyle: { color: "var(--color-amber-on-soft)" },
        labelStyle: { color: "var(--color-amber-on-soft)" },
        showPulse: false,
    },
    processing: {
        icon: LoaderCircle,
        iconContainerStyle: { backgroundColor: "var(--color-sky-soft)" },
        iconStyle: { color: "var(--color-sky-on-soft)" },
        labelStyle: { color: "var(--color-sky-on-soft)" },
        showPulse: true,
    },
    error: {
        icon: AlertCircle,
        iconContainerStyle: { backgroundColor: "var(--color-red-soft)" },
        iconStyle: { color: "var(--color-red-on-soft)" },
        labelStyle: { color: "var(--color-red-on-soft)" },
        showPulse: false,
    },
};

export interface RecordingTabSwitchDialogProps {
    open: boolean;
    status: RecordButtonStatus;
    targetLabel?: string | null;
    isCompleting?: boolean;
    onOpenChange: (open: boolean) => void;
    onStopAndContinue: () => void;
    onStayHere: () => void;
    onCompleteRecording: () => void;
}

export function RecordingTabSwitchDialog({
    open,
    status,
    targetLabel: _targetLabel,
    isCompleting = false,
    onOpenChange,
    onStopAndContinue,
    onStayHere,
    onCompleteRecording,
}: RecordingTabSwitchDialogProps) {
    const { t } = useTranslation(transcribeNamespace);
    const meta = STATUS_META[status];
    const StatusIcon = meta.icon;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-sm overflow-hidden p-0 gap-0">
                {/* Hidden title for screen readers */}
                <AlertDialogHeader className="sr-only">
                    <AlertDialogTitle>
                        {t("recordingTabSwitch.title")}
                    </AlertDialogTitle>
                </AlertDialogHeader>

                {/* Status banner */}
                <div className="flex flex-col items-center gap-4 border-b border-default px-6 py-6 text-center">
                    {/* Icon with optional pulse ring */}
                    <div className="relative shrink-0">
                        {meta.showPulse && (
                            <span
                                className="absolute inset-0 rounded-full animate-ping opacity-40"
                                style={meta.iconContainerStyle}
                                aria-hidden
                            />
                        )}
                        <div
                            className="relative flex h-12 w-12 items-center justify-center rounded-full"
                            style={meta.iconContainerStyle}
                        >
                            <StatusIcon
                                className={cn(
                                    "h-5 w-5",
                                    status === "processing" && "animate-spin"
                                )}
                                style={meta.iconStyle}
                            />
                        </div>
                    </div>

                    {/* Text */}
                    <div className="min-w-0 space-y-2">
                        <p
                            className="text-sm font-semibold tracking-tight"
                            style={meta.labelStyle}
                        >
                            {t(`recordingTabSwitch.status.${status}`)}
                        </p>
                        <AlertDialogDescription className="mx-auto max-w-[28rem] text-sm leading-relaxed text-secondary">
                            {isCompleting && status === "processing"
                                ? t("recordingTabSwitch.waiting")
                                : t(`recordingTabSwitch.description.${status}`)}
                        </AlertDialogDescription>
                    </div>
                </div>

                {/* Actions */}
                <AlertDialogFooter className="flex-col gap-3 px-6 py-5 sm:flex-col sm:space-x-0">
                    {/* Primary CTA — complete recording is the happy path */}
                    <Button
                        variant="default"
                        onClick={onCompleteRecording}
                        loading={isCompleting}
                        className="w-full justify-center"
                    >
                        {t("recordingTabSwitch.actions.completeRecording")}
                    </Button>

                    {/* Secondary row */}
                    <div className="grid w-full grid-cols-2 gap-2">
                        <Button
                            variant="outline"
                            onClick={onStayHere}
                            className="h-auto w-full justify-center whitespace-normal py-2 text-center"
                        >
                            {t("recordingTabSwitch.actions.stayHere")}
                        </Button>
                        <Button
                            variant="destructive-outline"
                            onClick={onStopAndContinue}
                            className="h-auto w-full justify-center whitespace-normal py-2 text-center"
                        >
                            {t("recordingTabSwitch.actions.stopAndContinue")}
                        </Button>
                    </div>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
