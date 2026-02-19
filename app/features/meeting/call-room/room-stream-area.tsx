import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { ChatPanel } from "./chat-panel";
import { InfoPanel } from "./info-panel";
import { OpenedCallPanel } from "./models";
import { ParticipantsPanel } from "./participants-panel";
import { SettingsPanel } from "./settings-panel";
import { useCallRoomStore, type CallRoomStore } from "./store";
import { GridLayout } from "./stream-area/grid-layout";
import { SpotlightLayout } from "./stream-area/spotlight-layout";

/*
 * Shows the main stream area and switches between grid and spotlight layouts.
 */
function StreamContent({ callRoomStore, isPanelOpen }: {
    callRoomStore: CallRoomStore;
    isPanelOpen: boolean;
}) {
    return (
        <Observer>
            {() => {
                const spotlightStore = callRoomStore.spotlightStore;
                const shouldShowSpotlight = spotlightStore.shouldShowSpotlight;
                const participants = callRoomStore.participantStore.visibleParticipants;
                return (
                    <div
                        className={cn(
                            "flex-1 min-h-0 flex-col",
                            isPanelOpen ? "hidden @lg:flex" : "flex"
                        )}
                    >
                        {shouldShowSpotlight ? (
                            <div className="flex-1 h-full min-h-0 animate-fade-in">
                                <SpotlightLayout
                                    callRoomStore={callRoomStore}
                                    participants={participants}
                                />
                            </div>
                        ) : (
                            <div className="flex-1 h-full min-h-0 animate-fade-in">
                                <GridLayout participants={participants} />
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

/*
 * Displays the side panel for settings, participants, chat, or meeting info.
 */
function StreamPanel({ openedPanel }: {
    openedPanel: OpenedCallPanel;
}) {
    if (openedPanel === OpenedCallPanel.NONE) return null;

    return (
        <div
            className={cn(
                "flex flex-col w-full h-full animate-slide-in-right",
                "@lg:w-[380px] shrink-0",
                "overflow-hidden",
                "p-2 @lg:py-4 @lg:pr-4"
            )}
        >
            {openedPanel === OpenedCallPanel.SETTINGS && <SettingsPanel />}
            {openedPanel === OpenedCallPanel.PARTICIPANTS && <ParticipantsPanel />}
            {openedPanel === OpenedCallPanel.CHAT && <ChatPanel />}
            {openedPanel === OpenedCallPanel.INFO && <InfoPanel />}
        </div>
    );
}

/*
 * Wraps the stream content and optional side panel for the call room layout.
 */
export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();

    return (
        <div className="flex-1 flex flex-col @lg:flex-row min-h-0 overflow-hidden">
            <Observer>
                {() => {
                    const openedPanel = callRoomStore.openedPanel;
                    const isPanelOpen = openedPanel !== OpenedCallPanel.NONE;

                    return (
                        <>
                            <StreamContent
                                callRoomStore={callRoomStore}
                                isPanelOpen={isPanelOpen}
                            />
                            <StreamPanel openedPanel={openedPanel} />
                        </>
                    );
                }}
            </Observer>
        </div>
    );
}