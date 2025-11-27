import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export function ParticipantsPanel({ className }: { className?: string }) {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                if (!store.isParticipantsOpen) return null;

                return (
                    <div className={cn(
                        "flex flex-col h-full bg-[#1c1917] border-l border-white/5 shadow-2xl w-80 sm:w-96",
                        className
                    )}>
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#1c1917]/95 backdrop-blur-xl">
                            <h3 className="text-stone-200 font-medium">Participants ({store.participants.length})</h3>
                            <button
                                onClick={() => store.toggleParticipants()}
                                className="p-2 hover:bg-white/5 rounded-lg text-stone-400 hover:text-stone-200 transition-colors"
                            >
                                <span className="sr-only">Close</span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        {/* Participants List */}
                        <div className="flex-1 overflow-y-auto p-2 space-y-1">
                            {store.participants.map((participant) => {
                                const isMe = participant.userId === store.currentParticipantId;
                                const isMuted = participant.bAudioMuted;
                                const isVideoOff = !participant.bVideoOn;

                                return (
                                    <div
                                        key={participant.userId}
                                        className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 group"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-xs font-medium text-stone-400">
                                                {participant.displayName?.charAt(0) || "?"}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-sm text-stone-200 truncate font-medium">
                                                    {participant.displayName}
                                                    {isMe && <span className="text-stone-500 ml-1">(You)</span>}
                                                </span>
                                                {/* Status indicators like host could go here */}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <div className={cn(
                                                "p-1.5 rounded-md",
                                                isMuted ? "text-red-400" : "text-stone-400"
                                            )}>
                                                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                            </div>
                                            <div className={cn(
                                                "p-1.5 rounded-md",
                                                isVideoOff ? "text-red-400" : "text-stone-400"
                                            )}>
                                                {isVideoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
