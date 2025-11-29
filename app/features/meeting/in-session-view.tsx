import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { ChatPanel, MeetingControls, MeetingStreamArea, ParticipantsPanel, SettingsPanel } from "./components";
import { useMeetingStore } from "./context";
import { MeetingOpendedPanel } from "./types";

export function InSessionView() {
    const store = useMeetingStore();

    return (
        <div className="w-full h-full flex flex-col flex-1 meeting-root overflow-hidden relative">
            <div className="flex-1 flex min-h-0 w-full border-b border-(--meeting-surface-divider) p-4 gap-4">
                <Observer>
                    {() => {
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
                        return (
                            <>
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
                            </>
                        );
                    }}
                </Observer>
            </div>
            <MeetingControls />
        </div>
    );
}
