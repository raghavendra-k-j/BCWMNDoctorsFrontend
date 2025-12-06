import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Send } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState, useEffect } from "react";
import type { MeetingChatMessage } from "../core/modals";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
    CallRoomScrollableContent
} from "./panel";
import { useCallRoomStore } from "./store";

export function ChatPanel() {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const [messageInput, setMessageInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSendMessage = async () => {
        const trimmedMessage = messageInput.trim();
        if (!trimmedMessage || isSending) return;

        try {
            setIsSending(true);
            await callRoomStore.meetingClient.sendMessage(trimmedMessage);
            setMessageInput("");
            // Sync messages after sending to get the latest
            await callRoomStore.syncMessages();
            scrollToBottom();
        } catch (error) {
            console.error("Failed to send message:", error);
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <CallRoomPanel>

            {/* Header */}
            <CallRoomPanelHeader>
                <Observer>
                    {() => (
                        <CallRoomPanelHeaderTitle>
                            {t("chat_panel_title")}
                        </CallRoomPanelHeaderTitle>
                    )}
                </Observer>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.CHAT)}
                />
            </CallRoomPanelHeader>

            {/* Messages List */}
            <CallRoomScrollableContent className="flex flex-col p-4 space-y-3">
                <Observer>
                    {() => (
                        <>
                            {callRoomStore.messages.length === 0 ? (
                                <EmptyMessages t={t} />
                            ) : (
                                <>
                                    {callRoomStore.messages.map((msg, index) => (
                                        <ChatMessage
                                            key={msg.id || index}
                                            message={msg}
                                            isCurrentUser={msg.sender.userId === callRoomStore.currentParticipantId}
                                        />
                                    ))}
                                </>
                            )}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </Observer>
            </CallRoomScrollableContent>

            {/* Message Input */}
            <div className={cn(
                "p-4 shrink-0",
                "border-t border-(--call-room-panel-border)"
            )}>
                <div className={cn(
                    "flex items-center gap-2",
                    "bg-(--call-room-panel-surface) border border-(--call-room-panel-border)",
                    "rounded-(--call-room-panel-card-radius)",
                    "px-3 py-2"
                )}>
                    <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t("chat_input_placeholder")}
                        disabled={isSending}
                        className={cn(
                            "flex-1 bg-transparent outline-none",
                            "text-sm call-room-text-default",
                            "placeholder:text-(--call-room-text-muted)",
                            "disabled:opacity-50"
                        )}
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={!messageInput.trim() || isSending}
                        className={cn(
                            "p-2 rounded-full",
                            "bg-(--meeting-action-btn-active-bg) hover:bg-(--meeting-action-btn-active-bg-hover)",
                            "text-(--meeting-action-btn-active-text)",
                            "transition-colors duration-150 cursor-pointer",
                            "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                        aria-label={t("chat_send_button")}
                    >
                        <Send className="size-4" />
                    </button>
                </div>
            </div>
        </CallRoomPanel>
    );
}

function ChatMessage({
    message,
    isCurrentUser
}: {
    message: MeetingChatMessage;
    isCurrentUser: boolean;
}) {
    const formattedTime = formatTimestamp(message.timestamp);

    return (
        <div className={cn(
            "flex gap-3",
            isCurrentUser && "flex-row-reverse"
        )}>
            {/* Avatar */}
            <Avatar
                id={message.sender.userId.toString()}
                name={message.sender.name}
                sizeClass="size-8"
                textSizeClass="text-xs"
                imageUrl={null}
            />

            {/* Message Content */}
            <div className={cn(
                "flex flex-col max-w-[75%]",
                isCurrentUser && "items-end"
            )}>
                {/* Sender Name & Time */}
                <div className={cn(
                    "flex items-center gap-2 mb-1",
                    isCurrentUser && "flex-row-reverse"
                )}>
                    <span className="text-xs font-medium call-room-text-secondary">
                        {isCurrentUser ? "You" : message.sender.name}
                    </span>
                    <span className="text-xs text-(--call-room-text-muted)">
                        {formattedTime}
                    </span>
                </div>

                {/* Message Bubble */}
                <div className={cn(
                    "px-3 py-2 rounded-xl",
                    "text-sm call-room-text-default",
                    isCurrentUser
                        ? "bg-(--meeting-action-btn-active-bg) rounded-tr-sm"
                        : "bg-(--call-room-panel-surface) border border-(--call-room-panel-border) rounded-tl-sm"
                )}>
                    {message.message}
                </div>
            </div>
        </div>
    );
}

function EmptyMessages({ t }: { t: (key: string) => string }) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center py-8">
            <div className={cn(
                "size-16 rounded-full mb-4",
                "bg-(--call-room-panel-surface) border border-(--call-room-panel-border)",
                "flex items-center justify-center"
            )}>
                <Send className="size-6 text-(--call-room-text-muted)" />
            </div>
            <p className="text-sm text-(--call-room-text-secondary) text-center">
                {t("chat_empty_message")}
            </p>
            <p className="text-xs text-(--call-room-text-muted) text-center mt-1">
                {t("chat_empty_hint")}
            </p>
        </div>
    );
}

function formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    return date.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
