import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { MessageSquare, RefreshCw, Send } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { reaction } from "mobx";
import React, { useEffect, useRef, useState } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { MeetingButton } from "../components/button";
import { MEETING_CONST } from "../constants";
import type { MeetingChatMessage } from "../core/modals";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelBody,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
} from "./panel";
import { useCallRoomStore } from "./store";

/**
 * ChatPanel provides the main interface for the call room chat.
 * Orchestrates the header, message list, and input area.
 */
export function ChatPanel() {
    const callRoomStore = useCallRoomStore();
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        // Double rAF ensures React has flushed DOM updates before we scroll
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                const el = scrollContainerRef.current;
                if (el) el.scrollTop = el.scrollHeight;
            });
        });
    };

    return (
        <CallRoomPanel>
            <ChatHeader />
            <ChatMessageList scrollContainerRef={scrollContainerRef} scrollToBottom={scrollToBottom} />
            <ChatInput onMessageSent={scrollToBottom} />
        </CallRoomPanel>
    );
}

/**
 * Header component for the chat panel.
 * Contains the title, refresh button, and close button.
 */
function ChatHeader() {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefreshMessages = async () => {
        if (isRefreshing) return;
        try {
            setIsRefreshing(true);
            await callRoomStore.chatStore.syncMessages();
        } catch (error) {
            console.error("Failed to refresh messages:", error);
        } finally {
            setIsRefreshing(false);
        }
    };

    return (
        <CallRoomPanelHeader>
            <Observer>
                {() => (
                    <CallRoomPanelHeaderTitle>
                        {t("chat.title")}
                    </CallRoomPanelHeaderTitle>
                )}
            </Observer>
            <div className="flex items-center gap-2">
                <MeetingButton
                    variant="ghost"
                    size="icon-sm"
                    onClick={handleRefreshMessages}
                    disabled={isRefreshing}
                    className="rounded-(--meeting-icon-radius)"
                    aria-label={t("chat.actions.refresh")}
                >
                    <RefreshCw className={cn(
                        "size-4",
                        isRefreshing && "animate-spin"
                    )} />
                </MeetingButton>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.CHAT)}
                />
            </div>
        </CallRoomPanelHeader>
    );
}

/**
 * Lists all chat messages or shows an empty state.
 * Handles auto-scrolling to the bottom when new messages arrive.
 */
function ChatMessageList({ scrollContainerRef, scrollToBottom }: {
    scrollContainerRef: React.RefObject<HTMLDivElement | null>;
    scrollToBottom: () => void;
}) {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const messagesLengthRef = useRef(0);

    // Auto-scroll to bottom when new messages arrive using MobX reaction
    useEffect(() => {
        const dispose = reaction(
            () => callRoomStore.chatStore.messages.length,
            (length) => {
                if (length > messagesLengthRef.current) {
                    messagesLengthRef.current = length;
                    scrollToBottom();
                }
            }
        );
        return dispose;
    }, [callRoomStore.chatStore, scrollToBottom]);

    return (
        <CallRoomPanelBody ref={scrollContainerRef} className="flex flex-col gap-4 p-4">
            <Observer>
                {() => (
                    <>
                        {callRoomStore.chatStore.messages.length === 0 ? (
                            <ChatEmptyState t={t} />
                        ) : (
                            <>
                                {callRoomStore.chatStore.messages.map((msg, index) => (
                                    <ChatMessageItem
                                        key={msg.id || index}
                                        message={msg}
                                        isCurrentUser={msg.sender.userId === callRoomStore.participantStore.currentParticipantId}
                                    />
                                ))}
                            </>
                        )}
                    </>
                )}
            </Observer>
        </CallRoomPanelBody>
    );
}

/**
 * Input area for typing and sending messages.
 * Includes character count and send button.
 */
function ChatInput({ onMessageSent }: { onMessageSent: () => void }) {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const [messageInput, setMessageInput] = useState("");
    const [isSending, setIsSending] = useState(false);

    const handleSendMessage = async () => {
        const trimmedMessage = messageInput.trim();
        if (!trimmedMessage || isSending || trimmedMessage.length > MEETING_CONST.CHAT_MESSAGE_MAX_LENGTH) return;

        try {
            setIsSending(true);
            await callRoomStore.meetingClient.sendMessage(trimmedMessage);
            setMessageInput("");
            
            // Sync messages and then trigger scroll
            await callRoomStore.chatStore.syncMessages();
            onMessageSent();
        } catch (error) {
            console.error("Failed to send message:", error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="p-4 shrink-0 border-t border-(--meeting-panel-border-default) bg-(--meeting-panel-bg)">
            <div className={cn(
                `flex flex-col gap-2 relative
                bg-(--meeting-panel-surface-bg)
                rounded-(--meeting-radius-md)
                p-3
                focus-within:ring-2 focus-within:ring-primary-500/50 transition-all duration-200`
            )}>
                <div className="flex items-center gap-2">
                    <TextareaAutosize
                        value={messageInput}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                            if (e.target.value.length <= MEETING_CONST.CHAT_MESSAGE_MAX_LENGTH) {
                                setMessageInput(e.target.value);
                            }
                        }}
                        onKeyDown={(e: React.KeyboardEvent) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                            }
                        }}
                        placeholder={t("chat.input.placeholder")}
                        disabled={isSending}
                        minRows={1}
                        maxRows={3}
                        className={cn(
                            `flex-1 bg-transparent outline-none resize-none
                            text-sm text-(--meeting-panel-text-default)
                            placeholder:text-(--meeting-panel-text-secondary)
                            disabled:opacity-50
                            py-2
                            meeting-scrollbar`
                        )}
                        autoComplete="off"
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={!messageInput.trim() || isSending || messageInput.length > MEETING_CONST.CHAT_MESSAGE_MAX_LENGTH}
                        className={cn(
                            `size-8 flex items-center justify-center rounded-lg shrink-0
                            bg-primary-500 hover:bg-primary-600
                            text-white
                            transition-all duration-200 cursor-pointer
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-primary-500/20 disabled:text-(--meeting-panel-text-secondary)`
                        )}
                        aria-label={t("chat.input.send")}
                    >
                        <Send className="size-4" />
                    </button>
                </div>
            </div>
            {messageInput.length > 0 && (
                <div className={cn(
                    `text-[10px] text-right mt-1.5 px-1`,
                    messageInput.length >= MEETING_CONST.CHAT_MESSAGE_MAX_LENGTH ? "text-red-400" : "text-(--meeting-panel-text-secondary)"
                )}>
                    {messageInput.length} / {MEETING_CONST.CHAT_MESSAGE_MAX_LENGTH}
                </div>
            )}
        </div>
    );
}

/**
 * Renders a single chat message item.
 * Displays avatar, sender name (if not current user), message content, and timestamp.
 */
function ChatMessageItem({
    message,
    isCurrentUser
}: {
    message: MeetingChatMessage;
    isCurrentUser: boolean;
}) {
    const formattedTime = formatTimestamp(message.timestamp);

    return (
        <div className={cn(
            `flex items-end gap-2.5 mb-2`,
            isCurrentUser && "flex-row-reverse"
        )}>
            {/* Avatar */}
            <Avatar
                id={message.sender.userId.toString()}
                name={message.sender.name}
                sizeClass="size-8"
                textSizeClass="text-[10px]"
                imageUrl={null}
                className="rounded-full shrink-0 shadow-sm"
            />

            {/* Message Content */}
            <div className={cn(
                `flex flex-col max-w-[75%] min-w-0`,
                isCurrentUser && "items-end"
            )}>
                {/* Sender Name (Only for others) */}
                {!isCurrentUser && (
                    <span className="text-xs-m font-medium text-(--meeting-panel-text-secondary) ml-1 mb-1 block truncate w-full">
                        {message.sender.name}
                    </span>
                )}

                {/* Message Bubble */}
                <div className={cn(
                    `relative px-3.5 py-2 text-sm leading-relaxed shadow-sm wrap-break-word whitespace-pre-wrap break-all`,
                    // break-words + whitespace-pre-wrap handles normal text.
                    // break-all forces wrapping for long continuous strings (like URLs or gibberish) that would otherwise overflow.
                    isCurrentUser
                        ? "bg-primary-500/20 text-primary-200 rounded-2xl rounded-br-sm"
                        : "bg-(--meeting-surface-hover) text-(--meeting-text-default) rounded-2xl rounded-bl-sm"
                )}>
                    {message.message}

                    {/* Time */}
                    <div className={cn(
                        `text-[10px] mt-1 text-right w-full select-none opacity-70`,
                        isCurrentUser ? "text-primary-200" : "text-(--meeting-text-tertiary)"
                    )}>
                        {formattedTime}
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * Displayed when there are no messages in the chat.
 */
function ChatEmptyState({ t }: { t: (key: string) => string }) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-70">
            <div className={cn(
                `size-16 rounded-2xl mb-4
                bg-(--meeting-panel-surface-bg) border border-(--meeting-panel-border-default)
                flex items-center justify-center`
            )}>
                <MessageSquare className="size-6 text-(--meeting-panel-text-secondary)" />
            </div>
            <p className="text-sm font-medium text-(--meeting-panel-text-default) text-center">
                {t("chat.empty.title")}
            </p>
            <p className="text-xs text-(--meeting-panel-text-secondary) text-center mt-1">
                {t("chat.empty.hint")}
            </p>
        </div>
    );
}

/**
 * Formats a timestamp into a readable time string.
 * Uses today's time format if the date is today, otherwise shows date and time.
 */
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
