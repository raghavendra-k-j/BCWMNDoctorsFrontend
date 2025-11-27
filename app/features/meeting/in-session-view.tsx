/// <reference path="./types.d.ts" />

import { Observer } from "mobx-react-lite";
import { createPortal } from "react-dom";
import { ChatPanel, MeetingControls, ParticipantGrid, ParticipantsPanel } from "./components";
import { useMeetingStore } from "./context";
import "./styles.css";

export function InSessionView() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const isPiPActive = store.isPiPActive;
                const pipWindow = store.pipWindow;

                return (
                    <div className="flex flex-col h-full w-full bg-meeting-main overflow-hidden">
                        {/* Main Area */}
                        <div className="flex-1 min-h-0 w-full flex gap-4 px-4 pt-4">
                            <div className="flex-1 min-w-0 h-full relative">
                                {isPiPActive && pipWindow ? (
                                    <>
                                        {/* Placeholder in Main Window */}
                                        <div className="w-full h-full flex items-center justify-center bg-meeting-surface rounded-2xl sm:rounded-3xl border border-white/5">
                                            <div className="text-center">
                                                <p className="text-stone-400 text-lg font-medium">Meeting is playing in Picture-in-Picture</p>
                                                <button
                                                    onClick={() => store.togglePiP()}
                                                    className="mt-4 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg transition-colors"
                                                >
                                                    Bring back to tab
                                                </button>
                                            </div>
                                        </div>

                                        {/* PiP Content */}
                                        {createPortal(
                                            <div className="flex h-full w-full bg-meeting-main overflow-hidden p-4">
                                                <ParticipantGrid className="w-full h-full" />
                                            </div>,
                                            pipWindow.document.body
                                        )}
                                    </>
                                ) : (
                                    <div className="relative w-full h-full bg-meeting-surface rounded-2xl sm:rounded-3xl border border-white/5 overflow-hidden shadow-2xl ring-1 ring-white/5">
                                        <ParticipantGrid className="w-full h-full" />
                                    </div>
                                )}
                            </div>

                            {/* Side Panels */}
                            {(store.isChatOpen || store.isParticipantsOpen) && (
                                <div className="h-full shrink-0 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/5">
                                    {store.isChatOpen && <ChatPanel />}
                                    {store.isParticipantsOpen && <ParticipantsPanel />}
                                </div>
                            )}
                        </div>

                        {/* Meeting Controls */}
                        <MeetingControls />
                    </div>
                );
            }}
        </Observer>
    );
}