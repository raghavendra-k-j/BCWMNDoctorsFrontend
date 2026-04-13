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

// ─────────────────────────────────────────────────────────────────────────────
// Status Visual Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps each recording status to its visual tokens (icon, colors, animation).
 *
 * @remarks
 * This dialog has a bespoke layout (centered icon with pulse animation,
 * status-aware color theming) that doesn't fit the `StandardizedAlertDialog`
 * template. The StandardizedAlertDialog is designed for static dialogs with
 * a simple icon badge, title, body, and footer. This recording dialog needs:
 *
 * 1. A **dynamic icon** that changes based on recording state
 * 2. A **pulse animation** ring for recording/processing states
 * 3. **Status-specific color theming** across the entire banner
 * 4. A **vertically-centered** layout with the icon as the visual hero
 *
 * Rather than forcing these into the StandardizedAlertDialog via overrides,
 * this component uses the same Atlassian visual language (clean surfaces,
 * subtle borders, structured footer) while maintaining its unique layout.
 */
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

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface RecordingTabSwitchDialogProps {
    /** Whether the dialog is open */
    open: boolean;
    /** Current recording status — drives icon, colors, and available actions */
    status: RecordButtonStatus;
    /** Optional label of the tab the user is trying to navigate to */
    targetLabel?: string | null;
    /** Error message from the recording controller (shown in error state) */
    errorMessage?: string | null;
    /** Extended error description (shown below the error message) */
    errorDescription?: string | null;
    /** Whether the recording is currently being completed (shows a loading spinner) */
    isCompleting?: boolean;
    /** Callback when the dialog's open state changes */
    onOpenChange: (open: boolean) => void;
    /** Callback when the user chooses to stay on the current tab */
    onStayHere: () => void;
    /** Callback when the user chooses to complete the recording and proceed */
    onCompleteRecording: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Dialog shown when the user attempts to switch tabs while an audio recording
 * is active, paused, processing, or in an error state.
 *
 * This dialog uses a bespoke layout with a centered status icon, pulse
 * animation, and status-aware color theming — distinct from the standard
 * `StandardizedAlertDialog` template but following the same Atlassian visual
 * language (clean surfaces, subtle borders, structured footer).
 *
 * ## Recording Status → UI Mapping
 *
 * | Status       | Icon        | Animation   | Primary Action       |
 * |-------------|-------------|-------------|---------------------|
 * | `idle`      | Mic         | None        | Complete Recording  |
 * | `recording` | Mic         | Pulse ring  | Complete Recording  |
 * | `paused`    | PauseCircle | None        | Complete Recording  |
 * | `processing`| LoaderCircle| Pulse + Spin| Complete Recording  |
 * | `error`     | AlertCircle | None        | Retry               |
 *
 * ## Edge Cases Handled
 *
 * - **Error state**: Shows "Retry" instead of "Complete Recording". Displays
 *   the error message and optional description from the recording controller.
 * - **Processing while completing**: Shows a "Processing…" message and the
 *   primary button enters a loading state.
 * - **External completion while dialog open**: The parent hook (`useRecordingAwareTabSwitch`)
 *   monitors `completionEventId` and auto-closes the dialog on success.
 */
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
    const meta = STATUS_META[status];
    const StatusIcon = meta.icon;
    const isErrorState = status === "error";
    const primaryActionLabel = isErrorState
        ? t("recordingTabSwitch.actions.retry")
        : t("recordingTabSwitch.actions.completeRecording");
    const statusLabel = isErrorState
        ? errorMessage ?? t(`recordingTabSwitch.status.${status}`)
        : t(`recordingTabSwitch.status.${status}`);
    const description = isCompleting && status === "processing"
        ? t("recordingTabSwitch.waiting")
        : isErrorState
            ? errorDescription ?? (errorMessage ? null : t(`recordingTabSwitch.description.${status}`))
            : t(`recordingTabSwitch.description.${status}`);

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-sm overflow-hidden p-0 gap-0 shadow-lg border-none rounded-xl">
                {/* Hidden title for screen readers */}
                <AlertDialogHeader className="sr-only">
                    <AlertDialogTitle>
                        {t("recordingTabSwitch.title")}
                    </AlertDialogTitle>
                </AlertDialogHeader>

                {/* Status banner — centered icon with optional pulse ring */}
                <div className="flex flex-col items-center gap-4 border-b border-neutral-100 px-6 py-6 text-center">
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

                    {/* Status text */}
                    <div className="min-w-0 space-y-2">
                        <p
                            className="text-sm font-semibold tracking-tight"
                            style={meta.labelStyle}
                        >
                            {statusLabel}
                        </p>
                        {description ? (
                            <AlertDialogDescription className="mx-auto max-w-[28rem] text-sm leading-relaxed text-secondary">
                                {description}
                            </AlertDialogDescription>
                        ) : null}
                    </div>
                </div>

                {/* Actions — consistent Atlassian-style footer */}
                <AlertDialogFooter className="flex-col gap-3 px-6 py-5 sm:flex-col sm:space-x-0 bg-neutral-50/40">
                    {/* Primary CTA — complete recording is the happy path */}
                    <Button
                        variant="default"
                        onClick={onCompleteRecording}
                        loading={isCompleting}
                        className="w-full justify-center"
                    >
                        {primaryActionLabel}
                    </Button>

                    <Button
                        variant="outline"
                        onClick={onStayHere}
                        className="h-auto w-full justify-center whitespace-normal py-2 text-center"
                    >
                        {t("recordingTabSwitch.actions.stayHere")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
