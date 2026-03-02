import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { Mic, Timer, UserX, X } from "lucide-react";
import { toast } from "sonner";
import type { MeetingChatMessage } from "../core/modals";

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
        <div
            className={cn(
                "flex items-center gap-3 px-4 py-3 min-w-80 max-w-[calc(100vw-2rem)]",
                "bg-(--meeting-panel-bg) backdrop-blur-xl",
                "border border-(--meeting-surface-border)",
                "rounded-(--meeting-radius-md)",
                "shadow-lg"
            )}
        >
            {/* Icon */}
            <div className="size-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                <Mic className="size-4 text-amber-500" aria-hidden="true" />
            </div>

            {/* Message */}
            <span className="text-sm text-(--meeting-text-default) flex-1">
                {t("toast.speakingWhileMuted.message")}
            </span>

            {/* Unmute Button */}
            <button
                onClick={onUnmute}
                className={cn(
                    "px-3 py-1.5 text-sm font-medium rounded-lg shrink-0",
                    "bg-(--meeting-action-btn-active-bg) hover:bg-(--meeting-action-btn-active-bg-hover)",
                    "text-(--meeting-action-btn-active-text)",
                    "transition-colors duration-150 cursor-pointer"
                )}
            >
                {t("toast.speakingWhileMuted.unmute")}
            </button>

            {/* Dismiss Button */}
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
        </div>
    );
}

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
        <div
            className={cn(
                "flex items-center gap-3 px-4 py-3 min-w-80 max-w-[calc(100vw-2rem)]",
                "bg-(--meeting-panel-bg) backdrop-blur-xl",
                "border border-rose-500/40",
                "rounded-(--meeting-radius-md)",
                "shadow-lg"
            )}
        >
            {/* Icon */}
            <div className="size-8 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
                <Timer className="size-4 text-rose-400" aria-hidden="true" />
            </div>

            {/* Content & Action */}
            <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--meeting-text-default)">
                        {t("timer.overtimeToastTitle")}
                    </p>
                    <p className="text-xs text-(--meeting-text-secondary) mt-0.5 line-clamp-3">
                        {t("timer.overtimeToastMessage", { duration })}
                    </p>
                </div>

                {/* End Call Button */}
                <button
                    onClick={onEndCall}
                    className={cn(
                        "px-3 py-1.5 text-sm font-medium rounded-lg shrink-0",
                        "bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-400 border border-red-500/20",
                        "transition-colors duration-150 cursor-pointer"
                    )}
                >
                    {t("footer.endCall")}
                </button>
            </div>

            {/* Dismiss Button */}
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
        </div>
    );
}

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
        <div
            className={cn(
                "flex flex-col gap-3 px-4 py-3 min-w-80 max-w-[calc(100vw-2rem)]",
                "bg-(--meeting-panel-bg) backdrop-blur-xl",
                "border border-amber-500/40",
                "rounded-(--meeting-radius-md)",
                "shadow-lg"
            )}
        >
            {/* First Row: Icon + Message + Dismiss */}
            <div className="flex items-center gap-3">
                {/* Icon */}
                <div className="size-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                    <UserX className="size-4 text-amber-500" aria-hidden="true" />
                </div>

                {/* Message */}
                <span className="text-sm text-(--meeting-text-default) flex-1">
                    {t("modals.noParticipants.toastMessage")}
                </span>

                {/* Dismiss Button */}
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
            </div>

            {/* Second Row: Action Buttons */}
            <div className="flex items-center justify-end gap-2">
                <button
                    onClick={onKeepWaiting}
                    className={cn(
                        "px-3 py-1.5 text-sm font-medium rounded-lg",
                        "bg-(--meeting-action-btn-active-bg) hover:bg-(--meeting-action-btn-active-bg-hover)",
                        "text-(--meeting-action-btn-active-text)",
                        "transition-colors duration-150 cursor-pointer"
                    )}
                >
                    {t("modals.noParticipants.keepWaitingBtn")}
                </button>
                <button
                    onClick={onLeave}
                    className={cn(
                        "px-3 py-1.5 text-sm font-medium rounded-lg",
                        "bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-400 border border-red-500/20",
                        "transition-colors duration-150 cursor-pointer"
                    )}
                >
                    {t("modals.noParticipants.leaveBtn")}
                </button>
            </div>
        </div>
    );
}

/**
 * Dismiss the no participants warning toast
 */
export function dismissNoParticipantsToast() {
    toast.dismiss("no-participants-warning");
}
