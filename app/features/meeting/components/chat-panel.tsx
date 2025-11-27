import { cn } from "@/ui/utils/cn";
import { Send, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useMeetingStore } from "../context";

export function ChatPanel({ className }: { className?: string }) {
    const store = useMeetingStore();
    const [message, setMessage] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [store.chatMessages.length, store.isChatOpen]);

    const handleSend = () => {
        if (!message.trim()) return;
        store.sendChat(message);
        setMessage("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <Observer>
            {() => {
                if (!store.isChatOpen) return null;

                return (
                    <div className={cn(
                        "flex flex-col h-full bg-meeting-surface border-l border-white/5 shadow-2xl w-80 sm:w-96",
                        className
                    )}>
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-meeting-surface-glass">
                            <h3 className="text-stone-200 font-medium">In-Call Messages</h3>
                            <button
                                onClick={() => store.toggleChat()}
                                className="p-2 hover:bg-white/5 rounded-lg text-stone-400 hover:text-stone-200 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Messages List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                            {store.chatMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                                    <div className="w-12 h-12 rounded-full bg-stone-800/50 flex items-center justify-center mb-3">
                                        <Send className="w-5 h-5 text-stone-500" />
                                    </div>
                                    <p className="text-stone-400 text-sm">No messages yet</p>
                                    <p className="text-stone-500 text-xs mt-1">Messages sent here are visible to everyone in the meeting.</p>
                                </div>
                            ) : (
                                store.chatMessages.map((msg, index) => {
                                    const isMe = msg.sender.userId === store.currentParticipantId;
                                    return (
                                        <div
                                            key={index}
                                            className={cn(
                                                "flex flex-col max-w-[85%]",
                                                isMe ? "ml-auto items-end" : "mr-auto items-start"
                                            )}
                                        >
                                            <div className="flex items-baseline gap-2 mb-1 px-1">
                                                <span className="text-xs font-medium text-stone-400">
                                                    {isMe ? "You" : msg.sender.name}
                                                </span>
                                                <span className="text-[10px] text-stone-600">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div
                                                className={cn(
                                                    "px-3 py-2 rounded-2xl text-sm break-words",
                                                    isMe
                                                        ? "bg-orange-600 text-white rounded-tr-none"
                                                        : "bg-stone-800 text-stone-200 rounded-tl-none"
                                                )}
                                            >
                                                {msg.message}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-white/5 bg-meeting-surface">
                            <div className="relative">
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Type a message..."
                                    className="w-full bg-stone-900/50 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-stone-200 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500/50 resize-none h-[52px] max-h-32 scrollbar-hide"
                                    rows={1}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!message.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-orange-600 hover:bg-orange-500 disabled:bg-stone-800 disabled:text-stone-600 text-white rounded-lg transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-[10px] text-stone-600 mt-2 text-center">
                                Press Enter to send
                            </p>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
