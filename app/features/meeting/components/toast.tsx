import { meetingNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { toast } from "sonner";
import { MEETING_CONST } from "../constants";
import type { MeetingChatMessage } from "../core/modals";

//#region Reusable Meeting Toast Components

type MeetingToastVariant = "default" | "warning" | "danger";

interface MeetingToastContainerProps {
    variant?: MeetingToastVariant;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

/**
 * Base container for meeting toast notifications with consistent styling
 */
function MeetingToastContainer({ variant = "default", children, className, onClick }: MeetingToastContainerProps) {
    const accentStyles = {
        default: "border-l-primary",
        warning: "border-l-warning",
        danger: "border-l-destructive",
    };

    return (
        <div
            onClick={onClick}
            className={cn(
                "w-[calc(100vw-2rem)] max-w-[24rem] border border-(--meeting-surface-border) border-l-4",
                "bg-(--meeting-panel-bg) backdrop-blur-xl px-3 py-2.5 text-(--meeting-text-default)",
                "rounded-(--meeting-radius-md) shadow-(--meeting-shadow-md)",
                accentStyles[variant],
                className
            )}
        >
            {children}
        </div>
    );
}

function MeetingToastTextBlock({
    title,
    description,
    meta,
}: {
    title?: string;
    description?: string;
    meta?: string;
}) {
    if (!title && !description && !meta) {
        return null;
    }

    return (
        <div className="min-w-0">
            {title && (
                <p className="text-sm font-semibold leading-5 text-(--meeting-text-default)">
                    {title}
                </p>
            )}
            {description && (
                <p className={cn("text-sm leading-5 text-(--meeting-text-secondary)", title ? "mt-0.5" : "")}>
                    {description}
                </p>
            )}
            {meta && (
                <p className="mt-0.5 text-xs leading-4 text-(--meeting-text-muted)">
                    {meta}
                </p>
            )}
        </div>
    );
}

function MeetingToastActionRow({ children }: { children: React.ReactNode }) {
    return (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
            {children}
        </div>
    );
}

function MeetingActionToast({
    variant,
    title,
    description,
    className,
    children,
}: {
    variant: MeetingToastVariant;
    title: string;
    description?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <MeetingToastContainer variant={variant} className={cn("max-w-[28rem]", className)}>
            <div className="flex flex-col gap-3">
                <MeetingToastTextBlock
                    title={title}
                    description={description}
                />
                <MeetingToastActionRow>
                    {children}
                </MeetingToastActionRow>
            </div>
        </MeetingToastContainer>
    );
}

type MeetingButtonVariant = "primary" | "secondary" | "danger" | "danger-outline";

interface MeetingToastActionButtonProps {
    label: string;
    onClick: () => void;
    variant?: MeetingButtonVariant;
}

/**
 * Action button for meeting toast notifications with primary, secondary, and danger variants
 */
function MeetingToastActionButton({ label, onClick, variant = "primary" }: MeetingToastActionButtonProps) {
    const buttonStyles = {
        primary: cn(
            "bg-(--meeting-action-btn-active-bg) hover:bg-(--meeting-action-btn-active-bg-hover)",
            "text-(--meeting-action-btn-active-text)"
        ),
        secondary: cn(
            "bg-(--meeting-surface-secondary) hover:bg-(--meeting-surface-tertiary)",
            "text-(--meeting-text-secondary) hover:text-(--meeting-text-default)",
            "border border-(--meeting-border-default)"
        ),
        danger: cn(
            "bg-destructive text-on-destructive border border-destructive hover:bg-destructive-700"
        ),
        "danger-outline": cn(
            "bg-destructive/10 border border-destructive/20 text-destructive",
            "hover:bg-destructive/10"
        ),
    };

    return (
        <button
            onClick={onClick}
            className={cn(
                "min-w-[7.25rem] px-3 py-1.5 text-sm font-semibold rounded-(--button-radius) shrink-0",
                "transition-colors duration-150 cursor-pointer outline-none",
                "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-(--meeting-panel-bg)",
                buttonStyles[variant]
            )}
        >
            {label}
        </button>
    );
}

//#endregion

//#region Chat Message Toast

/**
 * Custom toast component for chat messages in the meeting
 * Shows sender avatar, name, and message preview
 */
export function showChatMessageToast(message: MeetingChatMessage, onClick?: () => void) {
    toast.custom(
        (toastId) => (
            <ChatMessageToast
                message={message}
                onClick={() => {
                    toast.dismiss(toastId);
                    onClick?.();
                }}
            />
        ),
        {
            duration: 5000,
            position: "top-right",
        }
    );
}

function ChatMessageToast({
    message,
    onClick
}: {
    message: MeetingChatMessage;
    onClick?: () => void;
}) {
    const formattedTime = formatTimestamp(message.timestamp);

    return (
        <MeetingToastContainer
            variant="default"
            onClick={onClick}
            className={cn(
                "cursor-pointer transition-colors duration-150 hover:bg-(--meeting-surface-secondary)"
            )}
        >
            <MeetingToastTextBlock
                title={`New message from ${message.sender.name}`}
                description={message.message}
                meta={formattedTime}
            />
        </MeetingToastContainer>
    );
}

function formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

//#endregion

//#region Speaking While Muted Toast

/**
 * Toast notification for when user speaks while muted
 * Shows a message with an unmute action button
 */
export function showSpeakingWhileMutedToast(t: TFunction, onUnmute: () => void) {
    toast.custom(
        (toastId) => (
            <SpeakingWhileMutedToast
                t={t}
                onUnmute={() => {
                    toast.dismiss(toastId);
                    onUnmute();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            duration: 6000,
            position: "top-center",
        }
    );
}

function SpeakingWhileMutedToast({
    t,
    onUnmute,
    onDismiss
}: {
    t: TFunction;
    onUnmute: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingActionToast
            variant="warning"
            title={t("toast.speakingWhileMuted.title", { ns: meetingNamespace })}
            description={t("toast.speakingWhileMuted.description", { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("toast.speakingWhileMuted.dismiss", { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t("toast.speakingWhileMuted.unmute", { ns: meetingNamespace })}
                onClick={onUnmute}
                variant="primary"
            />
        </MeetingActionToast>
    );
}

//#endregion

//#region Meeting Overtime Toast

/**
 * Toast notification for when meeting time exceeds the scheduled duration.
 * Only shown to doctors.
 */
export function showMeetingOvertimeToast(t: TFunction, duration: string, onEndCall: () => void) {
    toast.custom(
        (toastId) => (
            <MeetingOvertimeToast
                t={t}
                duration={duration}
                onEndCall={() => {
                    toast.dismiss(toastId);
                    onEndCall();
                }}
            />
        ),
        {
            duration: 8000,
            position: "top-center",
        }
    );
}

function MeetingOvertimeToast({
    t,
    duration,
    onEndCall,
}: {
    t: TFunction;
    duration: string;
    onEndCall: () => void;
}) {
    return (
        <MeetingActionToast
            variant="danger"
            title={t("timer.overtimeToastTitle", { ns: meetingNamespace })}
            description={t("timer.overtimeToastMessage", { duration, ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("footer.endCall", { ns: meetingNamespace })}
                onClick={onEndCall}
                variant="danger"
            />
        </MeetingActionToast>
    );
}

//#endregion

//#region No Participants Toast

/**
 * Toast notification for when user is alone in the meeting.
 * Persistent until user takes action or another participant joins.
 */
export function showNoParticipantsToast(
    t: TFunction,
    onKeepWaiting: () => void,
    onLeave: () => void
) {
    return toast.custom(
        (toastId) => (
            <NoParticipantsToast
                t={t}
                onKeepWaiting={() => {
                    toast.dismiss(toastId);
                    onKeepWaiting();
                }}
                onLeave={() => {
                    toast.dismiss(toastId);
                    onLeave();
                }}
            />
        ),
        {
            id: "no-participants-warning",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function NoParticipantsToast({
    t,
    onKeepWaiting,
    onLeave,
}: {
    t: TFunction;
    onKeepWaiting: () => void;
    onLeave: () => void;
}) {
    return (
        <MeetingActionToast
            variant="warning"
            title={t("modals.noParticipants.toastTitle", { ns: meetingNamespace })}
            description={t("modals.noParticipants.toastDescription", { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("modals.noParticipants.leaveBtn", { ns: meetingNamespace })}
                onClick={onLeave}
                variant="danger-outline"
            />
            <MeetingToastActionButton
                label={t("modals.noParticipants.keepWaitingBtn", { ns: meetingNamespace })}
                onClick={onKeepWaiting}
                variant="primary"
            />
        </MeetingActionToast>
    );
}

//#endregion

/**
 * Dismiss the no participants warning toast
 */
export function dismissNoParticipantsToast() {
    toast.dismiss("no-participants-warning");
}

//#region Early Join Warning Toast

/**
 * Toast notification for when a doctor tries to join a meeting before the scheduled time.
 * Shows a warning with the scheduled time and a continue button.
 */
export function showEarlyJoinWarningToast(
    t: TFunction,
    scheduledTime: string,
    onContinue: () => void
) {
    return toast.custom(
        (toastId) => (
            <EarlyJoinWarningToast
                t={t}
                scheduledTime={scheduledTime}
                onContinue={() => {
                    toast.dismiss(toastId);
                    onContinue();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "early-join-warning",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function EarlyJoinWarningToast({
    t,
    scheduledTime,
    onContinue,
    onDismiss
}: {
    t: TFunction;
    scheduledTime: string;
    onContinue: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingActionToast
            variant="warning"
            title={t("earlyJoinWarning.title", { ns: meetingNamespace })}
            description={t("earlyJoinWarning.description", { scheduledTime, ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("earlyJoinWarning.cancelBtn", { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t("earlyJoinWarning.continueBtn", { ns: meetingNamespace })}
                onClick={onContinue}
                variant="primary"
            />
        </MeetingActionToast>
    );
}

/**
 * Dismiss the early join warning toast
 */
export function dismissEarlyJoinWarningToast() {
    toast.dismiss("early-join-warning");
}

//#endregion

//#region Switch Meeting Warning Toast

/**
 * Variant of the switch meeting warning toast.
 *
 * - "preCall": Warning when switching between meetings that are open but not in call
 * - "activeCall": Warning when leaving an active call to join another meeting
 */
export type SwitchMeetingWarningVariant = "preCall" | "activeCall";

/**
 * Shows a confirmation toast when the user attempts to switch to a different meeting.
 *
 * This toast warns the user about the consequences of switching meetings:
 * - **preCall**: "You'll leave that meeting and join this one instead."
 * - **activeCall**: "You'll leave your current meeting before joining the other one."
 *
 * @param t - i18next translation function
 * @param variant - Whether to show pre-call or active-call warning
 * @param onConfirm - Callback when user confirms the switch
 * @returns Toast ID that can be used to dismiss programmatically
 *
 * @see dismissSwitchMeetingWarningToast
 */
export function showSwitchMeetingWarningToast(
    t: TFunction,
    variant: SwitchMeetingWarningVariant,
    onConfirm: () => void
) {
    return toast.custom(
        (toastId) => (
            <SwitchMeetingWarningToast
                t={t}
                variant={variant}
                onConfirm={() => {
                    toast.dismiss(toastId);
                    onConfirm();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "switch-meeting-warning",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function SwitchMeetingWarningToast({
    t,
    variant,
    onConfirm,
    onDismiss,
}: {
    t: TFunction;
    variant: SwitchMeetingWarningVariant;
    onConfirm: () => void;
    onDismiss: () => void;
}) {
    const key = variant === "activeCall"
        ? "switchMeetingWarning.activeCall"
        : "switchMeetingWarning.preCall";
    const toastVariant = variant === "activeCall" ? "danger" : "warning";
    const confirmVariant = variant === "activeCall" ? "danger" : "primary";

    return (
        <MeetingActionToast
            variant={toastVariant}
            title={t(`${key}.title`, { ns: meetingNamespace })}
            description={t(`${key}.description`, { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t(`${key}.cancelLabel`, { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t(`${key}.confirmLabel`, { ns: meetingNamespace })}
                onClick={onConfirm}
                variant={confirmVariant}
            />
        </MeetingActionToast>
    );
}

/**
 * Programmatically dismisses the switch meeting warning toast.
 *
 * Use this to hide the confirmation toast without user action,
 * for example when the meeting switch is no longer relevant.
 *
 * @see showSwitchMeetingWarningToast
 */
export function dismissSwitchMeetingWarningToast() {
    toast.dismiss("switch-meeting-warning");
}

//#endregion

//#region Low Bandwidth Warning Toast

/**
 * Toast notification for when network is below thresholds but policy is 'warn'.
 * Shows a confirmation flow: user can acknowledge and proceed, or cancel.
 */
export function showLowBandwidthWarningToast(
    t: TFunction,
    onContinue: () => void,
) {
    return toast.custom(
        (toastId) => (
            <LowBandwidthWarningToast
                t={t}
                onContinue={() => {
                    toast.dismiss(toastId);
                    onContinue();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "low-bandwidth-warning",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function LowBandwidthWarningToast({
    t,
    onContinue,
    onDismiss,
}: {
    t: TFunction;
    onContinue: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingActionToast
            variant="warning"
            title={t("networkWarning.title", { ns: meetingNamespace })}
            description={t("networkWarning.description", { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("networkWarning.cancelBtn", { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t("networkWarning.continueBtn", { ns: meetingNamespace })}
                onClick={onContinue}
                variant="primary"
            />
        </MeetingActionToast>
    );
}

export function dismissLowBandwidthWarningToast() {
    toast.dismiss("low-bandwidth-warning");
}

//#endregion

//#region Participant Joined Toast

/**
 * Toast notification shown when the other participant joins while the meeting window is minimized.
 * Simple notification — no action button.
 */
export function showParticipantJoinedToast(t: TFunction, participantName: string) {
    toast.custom(
        (toastId) => (
            <ParticipantJoinedToast
                t={t}
                participantName={participantName}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "participant-joined-toast",
            duration: MEETING_CONST.PARTICIPANT_JOINED_TOAST_DURATION,
            position: "top-center",
        }
    );
}

function ParticipantJoinedToast({
    t,
    participantName,
    onDismiss
}: {
    t: TFunction;
    participantName: string;
    onDismiss: () => void;
}) {
    return (
        <MeetingToastContainer variant="default">
            <MeetingToastTextBlock
                title={t("toast.participantJoined.message", { name: participantName, ns: meetingNamespace })}
            />
        </MeetingToastContainer>
    );
}

//#endregion

//#region Participant Left Toast

/**
 * Toast notification shown when the other participant leaves while the meeting window is minimized.
 * Simple notification — no action button.
 */
export function showParticipantLeftToast(t: TFunction, participantName: string) {
    toast.custom(
        (toastId) => (
            <ParticipantLeftToast
                t={t}
                participantName={participantName}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "participant-left-toast",
            duration: MEETING_CONST.PARTICIPANT_LEFT_TOAST_DURATION,
            position: "top-center",
        }
    );
}

function ParticipantLeftToast({
    t,
    participantName,
    onDismiss
}: {
    t: TFunction;
    participantName: string;
    onDismiss: () => void;
}) {
    return (
        <MeetingToastContainer variant="warning">
            <MeetingToastTextBlock
                title={t("toast.participantLeft.message", { name: participantName, ns: meetingNamespace })}
            />
        </MeetingToastContainer>
    );
}

//#endregion

//#region Refresh Confirmation Toast

/**
 * Toast notification for confirming page refresh during an active call.
 * Shows role-based warnings and confirmation buttons.
 */
export function showRefreshConfirmationToast(
    t: TFunction,
    isDoctor: boolean,
    onConfirm: () => void
) {
    return toast.custom(
        (toastId) => (
            <RefreshConfirmationToast
                t={t}
                isDoctor={isDoctor}
                onConfirm={() => {
                    toast.dismiss(toastId);
                    onConfirm();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "refresh-confirmation",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function RefreshConfirmationToast({
    t,
    isDoctor,
    onConfirm,
    onDismiss,
}: {
    t: TFunction;
    isDoctor: boolean;
    onConfirm: () => void;
    onDismiss: () => void;
}) {
    const roleKey = isDoctor ? "doctor" : "patient";
    const toastVariant = isDoctor ? "danger" : "warning";
    const confirmVariant = isDoctor ? "danger" : "primary";

    return (
        <MeetingActionToast
            variant={toastVariant}
            title={t(`reloadWarning.${roleKey}.title`, { ns: meetingNamespace })}
            description={t(`reloadWarning.${roleKey}.description`, { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t(`reloadWarning.${roleKey}.cancelLabel`, { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t(`reloadWarning.${roleKey}.confirmLabel`, { ns: meetingNamespace })}
                onClick={onConfirm}
                variant={confirmVariant}
            />
        </MeetingActionToast>
    );
}

/**
 * Dismiss the refresh confirmation toast
 */
export function dismissRefreshConfirmationToast() {
    toast.dismiss("refresh-confirmation");
}

//#endregion

//#region End Call Confirmation Toast

/**
 * Toast notification for confirming end call from minimized view.
 * Only shown when user is in an active call (CALL_ROOM phase).
 */
export function showEndCallConfirmationToast(
    t: TFunction,
    onConfirm: () => void
) {
    return toast.custom(
        (toastId) => (
            <EndCallConfirmationToast
                t={t}
                onConfirm={() => {
                    toast.dismiss(toastId);
                    onConfirm();
                }}
                onDismiss={() => toast.dismiss(toastId)}
            />
        ),
        {
            id: "end-call-confirmation",
            duration: Infinity,
            position: "top-center",
        }
    );
}

function EndCallConfirmationToast({
    t,
    onConfirm,
    onDismiss,
}: {
    t: TFunction;
    onConfirm: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingActionToast
            variant="danger"
            title={t("window.endCallConfirmation.title", { ns: meetingNamespace })}
            description={t("window.endCallConfirmation.description", { ns: meetingNamespace })}
        >
            <MeetingToastActionButton
                label={t("window.endCallConfirmation.cancelLabel", { ns: meetingNamespace })}
                onClick={onDismiss}
                variant="secondary"
            />
            <MeetingToastActionButton
                label={t("window.endCallConfirmation.confirmLabel", { ns: meetingNamespace })}
                onClick={onConfirm}
                variant="danger"
            />
        </MeetingActionToast>
    );
}

/**
 * Dismiss the end call confirmation toast
 */
export function dismissEndCallConfirmationToast() {
    toast.dismiss("end-call-confirmation");
}

//#endregion
