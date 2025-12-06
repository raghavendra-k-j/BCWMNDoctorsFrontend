import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { ChatPanel } from "./chat-panel";
import { InfoPanel } from "./info-panel";
import { OpenedCallPanel } from "./models";
import { ParticipantsPanel } from "./participants-panel";
import { SettingsPanel } from "./settings-panel";
import { useCallRoomStore } from "./store";
import { GridLayout } from "./stream-area/grid-layout";
import { SpotlightLayout } from "./stream-area/spotlight-layout";

export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();

    return (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden gap-3 lg:gap-6 p-4 lg:p-6">
            <Observer>
                {() => {
                    const openedPanel = callRoomStore.openedPanel;
                    const isPanelOpen = openedPanel !== OpenedCallPanel.NONE;
                    const spotlightStore = callRoomStore.spotlightStore;
                    const shouldShowSpotlight = spotlightStore.shouldShowSpotlight;
                    const participants = callRoomStore.participants;
                    return (
                        <>
                            {/* Main Streaming Area */}
                            <div
                                className={cn(
                                    "flex-1 min-h-0 flex-col",
                                    isPanelOpen ? "hidden lg:flex" : "flex"
                                )}
                            >
                                {shouldShowSpotlight ? (
                                    <SpotlightLayout
                                        callRoomStore={callRoomStore}
                                        participants={participants}
                                    />
                                ) : (
                                    <GridLayout participants={participants} />
                                )}
                            </div>

                            {/* Panel */}
                            {isPanelOpen && (
                                <div
                                    className={cn(
                                        "flex flex-col w-full h-full",
                                        "lg:w-[380px] shrink-0",
                                        "overflow-hidden"
                                    )}
                                >
                                    {openedPanel === OpenedCallPanel.SETTINGS && <SettingsPanel />}
                                    {openedPanel === OpenedCallPanel.PARTICIPANTS && <ParticipantsPanel />}
                                    {openedPanel === OpenedCallPanel.CHAT && <ChatPanel />}
                                    {openedPanel === OpenedCallPanel.INFO && <InfoPanel />}
                                </div>
                            )}
                        </>
                    );
                }}
            </Observer>
        </div>
    );
}