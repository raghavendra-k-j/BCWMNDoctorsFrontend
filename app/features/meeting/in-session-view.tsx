import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { cn } from "@/ui/utils/cn";
import { PictureInPicture2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChatPanel, MeetingControls, MeetingStreamArea, ParticipantsPanel, SettingsPanel } from "./components";
import { MeetingTimer } from "./components/meeting-timer";
import { TimeoutModal } from "./components/timeout-modal";
import { useMeetingStore } from "./context";
import { MeetingOpendedPanel } from "./types";

export function InSessionView() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const pipWindow = store.mediaStore.pipState.pipWindow;

                let PanelComponent: ReactNode | null = null;
                switch (store.openedPanel) {
                    case MeetingOpendedPanel.CHAT:
                        PanelComponent = <ChatPanel />;
                        break;
                    case MeetingOpendedPanel.USERS:
                        PanelComponent = <ParticipantsPanel />;
                        break;
                    case MeetingOpendedPanel.SETTINGS:
                        PanelComponent = <SettingsPanel />;
                        break;
                    default:
                        PanelComponent = null;
                        break;
                }

                const sessionContent = (
                    <div className="w-full h-full flex flex-col flex-1 meeting-root overflow-hidden relative">
                        <div className="flex-1 flex min-h-0 w-full border-b border-(--meeting-surface-divider) p-4 gap-4 relative">
                            {/* Timer Overlay */}
                            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                                <MeetingTimer className="pointer-events-auto shadow-lg" />
                            </div>

                            {/* Stream Area */}
                            <div className={cn(
                                "flex-1 min-h-0 w-full transition-all duration-300",
                                store.openedPanel ? "hidden md:flex" : "flex"
                            )}>
                                <MeetingStreamArea />
                            </div>

                            {/* Panel Area */}
                            {store.openedPanel !== MeetingOpendedPanel.NONE && (
                                <div className={cn(
                                    "shrink-0 h-full transition-all duration-300 ease-in-out w-full md:w-[360px]")}>
                                    {PanelComponent}
                                </div>
                            )}
                        </div>
                        <MeetingControls />
                        <TimeoutModal />
                    </div>
                );

                if (pipWindow) {
                    return (
                        <>

                            {createPortal(
                                <PortalContainerProvider container={pipWindow.document.body}>
                                    <style>{`body { margin: 0; padding: 0; overflow: hidden; display: flex; flex-direction: column; height: 100vh; }`}</style>
                                    {sessionContent}
                                </PortalContainerProvider>,
                                pipWindow.document.body
                            )}
                            <PiPPlaceholder onReturn={() => store.mediaStore.togglePiP()} />
                        </>
                    );
                }

                return sessionContent;
            }}
        </Observer>
    );
}

function PiPPlaceholder({ onReturn }: { onReturn: () => void }) {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-950">
            <div className="max-w-md w-full bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col items-center shadow-2xl">
                <div className="size-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 ring-1 ring-white/10">
                    <PictureInPicture2 className="size-10 text-primary" />
                </div>

                <h3 className="text-2xl font-semibold text-white mb-2">
                    Playing in Mini Player
                </h3>

                <p className="text-zinc-400 mb-8 leading-relaxed">
                    The meeting is currently active in a separate window. You can continue to use other tabs or applications while keeping an eye on the meeting.
                </p>

                <button
                    onClick={onReturn}
                    className="group relative inline-flex items-center justify-center px-8 py-3 font-medium text-white transition-all duration-200 bg-primary rounded-full hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-zinc-900 shadow-lg shadow-primary/20"
                >
                    <span className="relative flex items-center gap-2">
                        Return to Tab
                    </span>
                </button>
            </div>
        </div>
    );
}
