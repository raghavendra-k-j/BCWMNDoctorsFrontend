import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { AlertCircle, Calendar, Mic, X } from "lucide-react";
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
                "bg-(--call-room-panel-bg) backdrop-blur-xl",
                "border border-(--call-room-panel-border)",
                "rounded-(--call-room-panel-card-radius)",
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
                    <span className="text-sm font-semibold call-room-text-default truncate">
                        {message.sender.name}
                    </span>
                    <span className="text-xs text-(--call-room-text-muted) shrink-0">
                        {formattedTime}
                    </span>
                </div>

                {/* Message Preview */}
                <p className="text-sm call-room-text-secondary line-clamp-2">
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
                "flex items-center gap-3 px-4 py-3 max-w-[calc(100vw-2rem)]",
                "bg-(--call-room-panel-bg) backdrop-blur-xl",
                "border border-(--call-room-panel-border)",
                "rounded-(--call-room-panel-card-radius)",
                "shadow-lg"
            )}
        >
            {/* Icon */}
            <div className="size-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                <Mic className="size-4 text-amber-500" aria-hidden="true" />
            </div>

            {/* Message */}
            <span className="text-sm call-room-text-default flex-1 truncate">
                {t("speaking_while_muted_message")}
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
                {t("speaking_while_muted_btn_unmute")}
            </button>

            {/* Dismiss Button */}
            <button
                onClick={onDismiss}
                className={cn(
                    "p-1 rounded-full shrink-0",
                    "text-(--call-room-text-muted) hover:text-(--call-room-text-secondary)",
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
 * Toast notification for when meeting time has expired
 * Shows options to end the call or continue
 */
export function showMeetingTimeExpiredToast({
    t,
    startsAt,
    endsAt,
    onEndCall,
    onContinue
}: {
    t: TFunction;
    startsAt: Date;
    endsAt: Date;
    onEndCall: () => void;
    onContinue: () => void;
}) {
    toast.custom(
        (toastId) => (
            <MeetingTimeExpiredToast
                t={t}
                startsAt={startsAt}
                endsAt={endsAt}
                onEndCall={() => {
                    toast.dismiss(toastId);
                    onEndCall();
                }}
                onContinue={() => {
                    toast.dismiss(toastId);
                    onContinue();
                }}
            />
        ),
        {
            duration: Infinity, // Persist until user takes action
            position: "top-center",
        }
    );
}

function MeetingTimeExpiredToast({
    t,
    startsAt,
    endsAt,
    onEndCall,
    onContinue
}: {
    t: TFunction;
    startsAt: Date;
    endsAt: Date;
    onEndCall: () => void;
    onContinue: () => void;
}) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 p-4 w-96 max-w-[calc(100vw-2rem)]",
                "bg-(--call-room-panel-bg) backdrop-blur-xl",
                "border border-amber-500/30",
                "rounded-(--call-room-panel-radius)",
                "shadow-lg"
            )}
        >
            {/* Header */}
            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                    <AlertCircle className="size-5 text-amber-500" aria-hidden="true" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold call-room-text-default">
                        {t("time_expired_toast_title")}
                    </h3>
                    <p className="text-xs call-room-text-secondary mt-0.5">
                        {t("time_expired_toast_description")}
                    </p>
                </div>
            </div>

            {/* Scheduled Time Info */}
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                <Calendar className="size-4 text-(--call-room-text-muted) shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                    <div className="text-xs text-(--call-room-text-muted)">
                        {t("time_expired_toast_scheduled_time_label")}
                    </div>
                    <div className="text-sm call-room-text-default font-medium truncate">
                        {formatDate(startsAt)} • {formatTime(startsAt)} – {formatTime(endsAt)}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onContinue}
                    className={cn(
                        "flex-1 px-3 py-2 text-sm font-medium rounded-lg",
                        "bg-(--meeting-action-btn-bg) hover:bg-(--meeting-action-btn-bg-hover)",
                        "text-(--meeting-action-btn-text)",
                        "border border-(--meeting-action-btn-border)",
                        "transition-colors duration-150 cursor-pointer"
                    )}
                >
                    {t("time_expired_toast_btn_continue")}
                </button>
                <button
                    onClick={onEndCall}
                    className={cn(
                        "flex-1 px-3 py-2 text-sm font-medium rounded-lg",
                        "bg-(--meeting-action-btn-destructive-bg) hover:bg-(--meeting-action-btn-destructive-bg-hover)",
                        "text-(--meeting-action-btn-destructive-text)",
                        "transition-colors duration-150 cursor-pointer"
                    )}
                >
                    {t("time_expired_toast_btn_end_call")}
                </button>
            </div>
        </div>
    );
}
