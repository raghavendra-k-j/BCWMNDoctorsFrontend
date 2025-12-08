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
 * Layout with a main spotlight area and a sidebar/bottom bar for other participants.
 * Responsive design:
 * - Mobile: Vertical layout with spotlight on top, horizontal scrolling participants at bottom
 * - Tablet/Desktop: Horizontal layout with spotlight on left, vertical scrolling sidebar on right
 */
export function SpotlightLayout({ callRoomStore, participants }: {
    callRoomStore: CallRoomStore;
    participants: MeetingParticipant[];
}) {
    return (
        <div className="flex flex-col @md:flex-row flex-1 h-full gap-2 @md:gap-3 p-2 @md:p-4">
            {/* Main Spotlight Area */}
            <div className="flex-1 min-h-0 @md:min-w-0">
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

            {/* Participants bar - horizontal on mobile, vertical sidebar on desktop */}
            <Observer>
                {() => {
                    const spotlightStore = callRoomStore.spotlightStore;
                    const spotlight = spotlightStore.spotlightContent;
                    const pinnedUserId = spotlight.mode === SpotlightMode.PINNED_USER ? spotlight.userId : null;

                    // Filter out the pinned user from sidebar
                    const sidebarParticipants = pinnedUserId !== null
                        ? participants.filter(p => p.id !== pinnedUserId)
                        : participants;

                    if (sidebarParticipants.length === 0) {
                        return null;
                    }

                    return (
                        <div className="
                            flex @md:flex-col
                            overflow-x-auto @md:overflow-x-visible @md:overflow-y-auto
                            call-room-scrollbar
                            shrink-0
                            h-24 @sm:h-28 @md:h-auto
                            @md:w-40 @lg:w-48 @xl:w-56
                        ">
                            <div className="flex @md:flex-col gap-2 p-1">
                                {sidebarParticipants.map(participant => (
                                    <div
                                        key={participant.id}
                                        className="
                                            shrink-0
                                            aspect-video
                                            h-full @md:h-auto @md:w-full
                                        "
                                    >
                                        <ParticipantTile
                                            participant={participant}
                                            callRoomStore={callRoomStore}
                                            quality={VideoQualityLevel.LOW}
                                            showPinButton={true}
                                            className="w-full h-full"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion
