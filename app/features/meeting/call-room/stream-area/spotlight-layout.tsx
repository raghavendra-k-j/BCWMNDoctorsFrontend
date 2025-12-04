import { Observer } from "mobx-react-lite";
import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import { SpotlightMode } from "../models";
import type { CallRoomStore } from "../store";
import { ParticipantTile } from "./participant-tile";
import { PinnedUserSpotlight } from "./pinned-user-spotlight";
import { ScreenShareSpotlight } from "./screen-share-spotlight";

//#region Spotlight Layout
/**
 * Layout with a main spotlight area and a sidebar for other participants
 */
export function SpotlightLayout({ callRoomStore, participants }: {
    callRoomStore: CallRoomStore;
    participants: MeetingParticipant[];
}) {
    return (
        <div className="flex flex-1 h-full gap-3 p-4">
            {/* Main Spotlight Area */}
            <div className="flex-1 min-w-0">
                <Observer>
                    {() => {
                        const spotlightStore = callRoomStore.spotlightStore;
                        const spotlight = spotlightStore.spotlightContent;

                        if (spotlight.mode === SpotlightMode.SCREEN_SHARE && spotlight.userId !== null) {
                            return (
                                <ScreenShareSpotlight
                                    callRoomStore={callRoomStore}
                                    sharerId={spotlight.userId}
                                />
                            );
                        }

                        if (spotlight.mode === SpotlightMode.PINNED_USER && spotlight.userId !== null) {
                            const pinnedParticipant = participants.find(p => p.id === spotlight.userId);
                            if (pinnedParticipant) {
                                return (
                                    <PinnedUserSpotlight
                                        callRoomStore={callRoomStore}
                                        participant={pinnedParticipant}
                                    />
                                );
                            }
                        }

                        return null;
                    }}
                </Observer>
            </div>

            {/* Sidebar with participant thumbnails (excluding pinned user) */}
            <Observer>
                {() => {
                    const spotlightStore = callRoomStore.spotlightStore;
                    const spotlight = spotlightStore.spotlightContent;
                    const pinnedUserId = spotlight.mode === SpotlightMode.PINNED_USER ? spotlight.userId : null;
                    
                    // Filter out the pinned user from sidebar
                    const sidebarParticipants = pinnedUserId !== null
                        ? participants.filter(p => p.id !== pinnedUserId)
                        : participants;

                    return (
                        <div className="w-48 lg:w-56 flex flex-col gap-2 overflow-y-auto shrink-0">
                            {sidebarParticipants.map(participant => (
                                <div key={participant.id} className="group aspect-video shrink-0">
                                    <ParticipantTile
                                        participant={participant}
                                        callRoomStore={callRoomStore}
                                        quality={VideoQualityLevel.LOW}
                                        className="w-full h-full"
                                    />
                                </div>
                            ))}
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion
