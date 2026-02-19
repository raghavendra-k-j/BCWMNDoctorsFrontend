import { meetingNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { ParticipantBadge } from "./participant-badge";
import { ParticipantPlaceholder } from "./participant-tile";
import { ParticipantVideo } from "./participant-video";
import { PinButton } from "./pin-button";
import { SpotlightContainer, SpotlightTopRightAction } from "./spotlight-container";

/**
 * Spotlight component for displaying a pinned user's video in the main spotlight area.
 * Shows video stream or placeholder with name badge and unpin button.
 */
export function PinnedUserSpotlight({ callRoomStore, participant }: {
    callRoomStore: CallRoomStore;
    participant: MeetingParticipant;
}) {
    const { t } = useTranslation([meetingNamespace]);
    const spotlightStore = callRoomStore.spotlightStore;
    const isCurrentUser = participant.id === callRoomStore.participantStore.currentParticipantId;
    const profilePictureUrl = callRoomStore.meetingStore.getProfilePictureUrl(participant.userIdentity);

    return (
        <Observer>
            {() => {
                const isActiveSpeaker = callRoomStore.participantStore.isActiveSpeaker(participant.id);

                return (
                    <SpotlightContainer
                        isActiveSpeaker={isActiveSpeaker}
                        className="spotlight-speaker-enter"
                        participantId={participant.userIdentity}
                    >
                        {/* Video or Placeholder */}
                        {participant.isVideoOn ? (
                            <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality={VideoQualityLevel.HIGH} />
                        ) : (
                            <ParticipantPlaceholder participant={participant} profilePictureUrl={profilePictureUrl} />
                        )}

                        {/* Bottom overlay with badge */}
                        <div className="absolute inset-x-0 bottom-0 p-2 @sm:p-3 z-10">
                            <ParticipantBadge
                                name={participant.name}
                                isMicOn={participant.isMicOn}
                                isCurrentUser={isCurrentUser}
                                youLabel={t("badges.you")}
                                size="md"
                            />
                        </div>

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
