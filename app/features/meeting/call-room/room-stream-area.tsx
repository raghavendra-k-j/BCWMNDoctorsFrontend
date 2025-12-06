import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { OpenedCallPanel } from "./models";
import { ParticipantsPanel } from "./participants-panel";
import { SettingsPanel } from "./settings-panel";
import { useCallRoomStore } from "./store";
import { GridLayout } from "./stream-area/grid-layout";
import { SpotlightLayout } from "./stream-area/spotlight-layout";

export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();

    return (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden p-3 gap-3">
            <Observer>
                {() => {
                    const openedPanel = callRoomStore.openedPanel;
                    const isPanelOpen = openedPanel !== OpenedCallPanel.NONE;
                    const spotlightStore = callRoomStore.spotlightStore;
                    const shouldShowSpotlight = spotlightStore.shouldShowSpotlight;
                    const participants = callRoomStore.participants;
                    return (
                        <>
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

                            {isPanelOpen && (
                                <div
                                    className={cn(
                                        "flex flex-col w-full h-full",
                                        "lg:w-[380px] shrink-0",
                                        "rounded-[var(--call-room-radius-xl)]",
                                        "bg-[var(--call-room-panel-bg)]",
                                        "border border-[var(--call-room-panel-border)]",
                                        "backdrop-blur-xl",
                                        "overflow-hidden"
                                    )}
                                >
                                    {openedPanel === OpenedCallPanel.SETTINGS && <SettingsPanel />}
                                    {openedPanel === OpenedCallPanel.PARTICIPANTS && <ParticipantsPanel />}
                                </div>
                            )}
                        </>
                    );
                }}
            </Observer>
        </div>
    );
}