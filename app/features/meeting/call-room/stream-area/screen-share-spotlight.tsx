import type { CallRoomStore } from "../store";
import { LocalScreenSharePreview } from "./local-screen-share-preview";
import { RemoteScreenSharePreview } from "./remote-screen-share-preview";
import { SpotlightContainer, SpotlightBottomOverlay, SpotlightStatusBadge } from "./spotlight-container";

/**
 * Spotlight component for displaying screen shares in the main spotlight area.
 * Determines whether the screen share is from the local user or a remote participant
 * and renders the appropriate preview component.
 */
export function ScreenShareSpotlight({ callRoomStore, sharerId }: {
    callRoomStore: CallRoomStore;
    sharerId: number;
}) {
    const currentUserId = callRoomStore._currentParticipant?.id;
    const isLocalShare = sharerId === currentUserId;

    // Get sharer name from participants list
    const sharer = callRoomStore.participants.find(p => p.id === sharerId);
    const sharerName = sharer?.name ?? "Someone";

    return (
        <SpotlightContainer>
            {isLocalShare ? (
                <LocalScreenSharePreview callRoomStore={callRoomStore} />
            ) : (
                <RemoteScreenSharePreview callRoomStore={callRoomStore} sharerId={sharerId} />
            )}
            <SpotlightBottomOverlay>
                <SpotlightStatusBadge>
                    {isLocalShare ? "You are sharing your screen" : `${sharerName} is sharing their screen`}
                </SpotlightStatusBadge>
            </SpotlightBottomOverlay>
        </SpotlightContainer>
    );
}