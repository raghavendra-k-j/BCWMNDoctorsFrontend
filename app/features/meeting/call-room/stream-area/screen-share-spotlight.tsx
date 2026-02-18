import { meetingNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation([meetingNamespace]);
    const currentUserId = callRoomStore.participantStore.currentParticipant?.id;
    const isLocalShare = sharerId === currentUserId;

    // Get sharer name from participants list
    const sharer = callRoomStore.participantStore.participants.find(p => p.id === sharerId);
    const sharerName = sharer?.name ?? t("status.unknownUser");

    return (
        <SpotlightContainer>
            {isLocalShare ? (
                <LocalScreenSharePreview callRoomStore={callRoomStore} />
            ) : (
                <RemoteScreenSharePreview callRoomStore={callRoomStore} sharerId={sharerId} />
            )}
            <SpotlightBottomOverlay>
                <SpotlightStatusBadge>
                    {isLocalShare
                        ? t("status.screenShare.youAreSharing")
                        : t("status.screenShare.userIsSharing", { name: sharerName })}
                </SpotlightStatusBadge>
            </SpotlightBottomOverlay>
        </SpotlightContainer>
    );
}