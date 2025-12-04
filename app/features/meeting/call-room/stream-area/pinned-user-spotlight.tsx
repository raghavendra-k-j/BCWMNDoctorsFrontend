import { Observer } from "mobx-react-lite";
import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { PinButton } from "./pin-button";
import { ParticipantPlaceholder } from "./participant-tile";
import { ParticipantVideo } from "./participant-video";
import { SpotlightContainer, SpotlightBottomOverlay, SpotlightTopRightAction, SpotlightNameBadge } from "./spotlight-container";

/**
 * Spotlight component for displaying a pinned user's video in the main spotlight area.
 * Shows video stream or placeholder with name badge and unpin button.
 */
export function PinnedUserSpotlight({ callRoomStore, participant }: {
    callRoomStore: CallRoomStore;
    participant: MeetingParticipant;
}) {
    const spotlightStore = callRoomStore.spotlightStore;

    return (
        <Observer>
            {() => {
                const isActiveSpeaker = callRoomStore.isActiveSpeaker(participant.id);

                return (
                    <SpotlightContainer isActiveSpeaker={isActiveSpeaker} className="spotlight-speaker-enter">
                        {/* Video or Placeholder */}
                        {participant.isVideoOn ? (
                            <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality={VideoQualityLevel.HIGH} />
                        ) : (
                            <ParticipantPlaceholder participant={participant} />
                        )}

                        {/* Bottom overlay with name */}
                        <SpotlightBottomOverlay>
                            <SpotlightNameBadge name={participant.name} />
                        </SpotlightBottomOverlay>

                        {/* Unpin Button - Top Right (always visible) */}
                        <SpotlightTopRightAction>
                            <PinButton
                                isPinned={true}
                                onClick={() => spotlightStore.unpinUser()}
                            />
                        </SpotlightTopRightAction>
                    </SpotlightContainer>
                );
            }}
        </Observer>
    );
}