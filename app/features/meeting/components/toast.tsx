import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, LogOut, Mic, Timer, UserPlus, UserX, Wifi, X } from "lucide-react";
import { toast } from "sonner";
import { MEETING_CONST } from "../constants";
import type { MeetingChatMessage } from "../core/modals";

//#region Reusable Meeting Toast Components

type MeetingToastVariant = "default" | "warning" | "danger";

interface MeetingToastContainerProps {
    variant?: MeetingToastVariant;
    children: React.ReactNode;
    className?: string;
}

/**
 * Base container for meeting toast notifications with consistent styling
 */
function MeetingToastContainer({ variant = "default", children, className }: MeetingToastContainerProps) {
    const borderStyles = {
        default: "border-(--meeting-surface-border)",
        warning: "border-amber-500/40",
        danger: "border-rose-500/40",
    };

    return (
        <div
            className={cn(
                "flex items-center gap-3 px-4 py-3 min-w-80 max-w-[calc(100vw-2rem)]",
                "bg-(--meeting-panel-bg) backdrop-blur-xl",
                "border",
                borderStyles[variant],
                "rounded-(--meeting-radius-md)",
                "shadow-lg",
                className
            )}
        >
            {children}
        </div>
    );
}

interface MeetingToastIconProps {
    icon: LucideIcon;
    variant?: "warning" | "danger";
}

/**
 * Icon component for meeting toast notifications with colored circle background
 */
function MeetingToastIcon({ icon: Icon, variant = "warning" }: MeetingToastIconProps) {
    const iconStyles = {
        warning: {
            bg: "bg-amber-500/20",
            text: "text-amber-500",
        },
        danger: {
            bg: "bg-rose-500/20",
            text: "text-rose-400",
        },
    };

    const styles = iconStyles[variant];

    return (
        <div className={cn("size-8 rounded-full flex items-center justify-center shrink-0", styles.bg)}>
            <Icon className={cn("size-4", styles.text)} aria-hidden="true" />
        </div>
    );
}

interface MeetingToastDismissButtonProps {
    onDismiss: () => void;
}

/**
 * Dismiss button (X) for meeting toast notifications
 */
function MeetingToastDismissButton({ onDismiss }: MeetingToastDismissButtonProps) {
    return (
        <button
            onClick={onDismiss}
            className={cn(
                "p-1 rounded-full shrink-0",
                "text-(--meeting-text-muted) hover:text-(--meeting-text-secondary)",
                "transition-colors duration-150 cursor-pointer"
            )}
            aria-label="Dismiss"
        >
            <X className="size-4" />
        </button>
    );
}

type MeetingButtonVariant = "primary" | "secondary" | "danger";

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
            "bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-400 border border-red-500/20"
        ),
    };

    return (
        <button
            onClick={onClick}
            className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-lg shrink-0",
                "transition-colors duration-150 cursor-pointer",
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
        <div
            onClick={onClick}
            className={cn(
                "flex items-start gap-3 p-3 w-80 max-w-[calc(100vw-2rem)]",
                "bg-(--meeting-panel-bg) backdrop-blur-xl",
                "border border-(--meeting-surface-border)",
                "rounded-(--meeting-panel-radius)",
                "shadow-lg cursor-pointer",
                "transition-all duration-200",
                "hover:scale-[1.02] hover:shadow-xl"
            )}
        >
            {/* Avatar */}
            <Avatar
                id={message.sender.userId.toString()}
                name={message.sender.name}
                sizeClass="size-10"
                textSizeClass="text-sm"
                imageUrl={null}
            />

            {/* Content */}
            <div className="flex-1 min-w-0">
                {/* Header: Name & Time */}
                <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-(--meeting-text-default) truncate">
                        {message.sender.name}
                    </span>
                    <span className="text-xs text-(--meeting-text-muted) shrink-0">
                        {formattedTime}
                    </span>
                </div>

                {/* Message Preview */}
                <p className="text-sm text-(--meeting-text-secondary) line-clamp-2">
                    {message.message}
                </p>
            </div>
        </div>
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
        <MeetingToastContainer variant="default">
            <MeetingToastIcon icon={Mic} variant="warning" />
            <span className="text-sm text-(--meeting-text-default) flex-1">
                {t("toast.speakingWhileMuted.message")}
            </span>
            <MeetingToastActionButton
                label={t("toast.speakingWhileMuted.unmute")}
                onClick={onUnmute}
                variant="primary"
            />
            <MeetingToastDismissButton onDismiss={onDismiss} />
        </MeetingToastContainer>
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
                onDismiss={() => toast.dismiss(toastId)}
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
    onDismiss
}: {
    t: TFunction;
    duration: string;
    onEndCall: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingToastContainer variant="danger">
            <MeetingToastIcon icon={Timer} variant="danger" />
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-(--meeting-text-default)">
                    {t("timer.overtimeToastTitle")}
                </p>
                <p className="text-xs text-(--meeting-text-secondary) mt-0.5 line-clamp-3">
                    {t("timer.overtimeToastMessage", { duration })}
                </p>
            </div>
            <MeetingToastActionButton
                label={t("footer.endCall")}
                onClick={onEndCall}
                variant="danger"
            />
            <MeetingToastDismissButton onDismiss={onDismiss} />
        </MeetingToastContainer>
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
                onDismiss={() => toast.dismiss(toastId)}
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
    onDismiss
}: {
    t: TFunction;
    onKeepWaiting: () => void;
    onLeave: () => void;
    onDismiss: () => void;
}) {
    return (
        <MeetingToastContainer variant="warning" className="flex-col">
            {/* First Row: Icon + Message + Dismiss */}
            <div className="flex items-center gap-3 w-full">
                <MeetingToastIcon icon={UserX} variant="warning" />
                <span className="text-sm text-(--meeting-text-default) flex-1">
                    {t("modals.noParticipants.toastMessage")}
                </span>
                <MeetingToastDismissButton onDismiss={onDismiss} />
            </div>

            {/* Second Row: Action Buttons */}
            <div className="flex items-center justify-end gap-2 w-full">
                <MeetingToastActionButton
                    label={t("modals.noParticipants.keepWaitingBtn")}
                    onClick={onKeepWaiting}
                    variant="primary"
                />
                <MeetingToastActionButton
                    label={t("modals.noParticipants.leaveBtn")}
                    onClick={onLeave}
                    variant="danger"
                />
            </div>
        </MeetingToastContainer>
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
        <MeetingToastContainer variant="warning" className="flex-col">
            {/* First Row: Icon + Message + Dismiss */}
            <div className="flex items-center gap-3 w-full">
                <MeetingToastIcon icon={AlertTriangle} variant="warning" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--meeting-text-default)">
                        {t("earlyJoinWarning.title")}
                    </p>
                    <p className="text-xs text-(--meeting-text-secondary) mt-0.5">
                        {t("earlyJoinWarning.description", { scheduledTime })}
                    </p>
                </div>
                <MeetingToastDismissButton onDismiss={onDismiss} />
            </div>

            {/* Second Row: Action Buttons */}
            <div className="flex items-center justify-end gap-2 w-full">
                <MeetingToastActionButton
                    label={t("earlyJoinWarning.cancelBtn")}
                    onClick={onDismiss}
                    variant="secondary"
                />
                <MeetingToastActionButton
                    label={t("earlyJoinWarning.continueBtn")}
                    onClick={onContinue}
                    variant="primary"
                />
            </div>
        </MeetingToastContainer>
    );
}

/**
 * Dismiss the early join warning toast
 */
export function dismissEarlyJoinWarningToast() {
    toast.dismiss("early-join-warning");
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
        <MeetingToastContainer variant="warning" className="flex-col">
            <div className="flex items-center gap-3 w-full">
                <MeetingToastIcon icon={Wifi} variant="warning" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--meeting-text-default)">
                        {t("networkWarning.title")}
                    </p>
                    <p className="text-xs text-(--meeting-text-secondary) mt-0.5">
                        {t("networkWarning.description")}
                    </p>
                </div>
                <MeetingToastDismissButton onDismiss={onDismiss} />
            </div>
            <div className="flex items-center justify-end gap-2 w-full">
                <MeetingToastActionButton
                    label={t("networkWarning.cancelBtn")}
                    onClick={onDismiss}
                    variant="secondary"
                />
                <MeetingToastActionButton
                    label={t("networkWarning.continueBtn")}
                    onClick={onContinue}
                    variant="primary"
                />
            </div>
        </MeetingToastContainer>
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
            <div className="size-8 rounded-full flex items-center justify-center shrink-0 bg-blue-500/20">
                <UserPlus className="size-4 text-blue-500" aria-hidden="true" />
            </div>
            <span className="text-sm text-(--meeting-text-default) flex-1">
                {t("toast.participantJoined.message", { name: participantName })}
            </span>
            <MeetingToastDismissButton onDismiss={onDismiss} />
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
            <div className="size-8 rounded-full flex items-center justify-center shrink-0 bg-amber-500/20">
                <LogOut className="size-4 text-amber-500" aria-hidden="true" />
            </div>
            <span className="text-sm text-(--meeting-text-default) flex-1">
                {t("toast.participantLeft.message", { name: participantName })}
            </span>
            <MeetingToastDismissButton onDismiss={onDismiss} />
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

    return (
        <MeetingToastContainer variant="warning" className="flex-col">
            <div className="flex items-center gap-3 w-full">
                <MeetingToastIcon icon={AlertTriangle} variant="warning" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--meeting-text-default)">
                        {t(`reloadWarning.${roleKey}.title`)}
                    </p>
                    <p className="text-xs text-(--meeting-text-secondary) mt-0.5">
                        {t(`reloadWarning.${roleKey}.description`)}
                    </p>
                </div>
                <MeetingToastDismissButton onDismiss={onDismiss} />
            </div>
            <div className="flex items-center justify-end gap-2 w-full">
                <MeetingToastActionButton
                    label={t(`reloadWarning.${roleKey}.cancelLabel`)}
                    onClick={onDismiss}
                    variant="secondary"
                />
                <MeetingToastActionButton
                    label={t(`reloadWarning.${roleKey}.confirmLabel`)}
                    onClick={onConfirm}
                    variant="danger"
                />
            </div>
        </MeetingToastContainer>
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
        <MeetingToastContainer variant="warning" className="flex-col">
            <div className="flex items-center gap-3 w-full">
                <MeetingToastIcon icon={AlertTriangle} variant="warning" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--meeting-text-default)">
                        {t("window.endCallConfirmation.title")}
                    </p>
                    <p className="text-xs text-(--meeting-text-secondary) mt-0.5">
                        {t("window.endCallConfirmation.description")}
                    </p>
                </div>
                <MeetingToastDismissButton onDismiss={onDismiss} />
            </div>
            <div className="flex items-center justify-end gap-2 w-full">
                <MeetingToastActionButton
                    label={t("window.endCallConfirmation.cancelLabel")}
                    onClick={onDismiss}
                    variant="secondary"
                />
                <MeetingToastActionButton
                    label={t("window.endCallConfirmation.confirmLabel")}
                    onClick={onConfirm}
                    variant="danger"
                />
            </div>
        </MeetingToastContainer>
    );
}

/**
 * Dismiss the end call confirmation toast
 */
export function dismissEndCallConfirmationToast() {
    toast.dismiss("end-call-confirmation");
}

//#endregion
