import { meetingNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Loader2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { VideoTileBg } from "../../components/video-tile-bg";
import { VideoQualityLevel, type MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { ParticipantBadge } from "./participant-badge";
import { ParticipantVideo } from "./participant-video";
import { PinButton } from "./pin-button";

export function ParticipantPlaceholder({ participant, profilePictureUrl }: {
    participant: MeetingParticipant;
    profilePictureUrl?: string | null;
}) {
    return (
        <div className="w-full h-full flex items-center justify-center">
            <Avatar
                id={participant.userIdentity}
                name={participant.name}
                imageUrl={serverFileUrlSafe(profilePictureUrl)}
                className="size-8 @xs:size-10 @sm:size-14 @md:size-16 @lg:size-20 @xl:size-24"
                textSizeClass="text-base @xs:text-lg @sm:text-xl @md:text-2xl @lg:text-3xl @xl:text-4xl"
            />
        </div>
    );
}

function ReconnectingOverlay({ participant, profilePictureUrl }: {
    participant: MeetingParticipant;
    profilePictureUrl?: string | null;
}) {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm z-20 absolute inset-0">
            <Avatar
                id={participant.userIdentity}
                name={participant.name}
                imageUrl={serverFileUrlSafe(profilePictureUrl)}
                className="size-8 @xs:size-10 @sm:size-14 @md:size-16 @lg:size-20 @xl:size-24 opacity-50"
                textSizeClass="text-base @xs:text-lg @sm:text-xl @md:text-2xl @lg:text-3xl @xl:text-4xl"
            />
        </div>
    );
}

export function ParticipantTile({ participant, callRoomStore, quality = VideoQualityLevel.MEDIUM, showPinButton = true, className }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
    quality?: VideoQualityLevel;
    showPinButton?: boolean;
    className?: string;
}) {
    const { t } = useTranslation([meetingNamespace]);
    const isCurrentUser = participant.id === callRoomStore.participantStore.currentParticipantId;
    const profilePictureUrl = callRoomStore.meetingStore.getProfilePictureUrl(participant.userIdentity);

    return (
        <Observer>
            {() => {
                const spotlightStore = callRoomStore.spotlightStore;
                const isPinned = spotlightStore.isUserPinned(participant.id);
                const isActiveSpeaker = callRoomStore.participantStore.isActiveSpeaker(participant.id);
                const isInFailover = participant.isInFailover;

                return (
                    <div
                        className={cn(
                            "relative w-full h-full",
                            "rounded-(--meeting-room-tile-radius) @lg:rounded-(--meeting-room-tile-radius-lg)",
                            isActiveSpeaker && !isInFailover && "meeting-room-active-speaker-highlight",
                            className
                        )}
                    >
                        <VideoTileBg
                            participantId={participant.userIdentity}
                            className="w-full h-full rounded-[inherit] overflow-hidden"
                        >
                            {isInFailover ? (
                                <ReconnectingOverlay participant={participant} profilePictureUrl={profilePictureUrl} />
                            ) : participant.isVideoOn ? (
                                <ParticipantVideo participant={participant} callRoomStore={callRoomStore} quality={quality} />
                            ) : (
                                <ParticipantPlaceholder participant={participant} profilePictureUrl={profilePictureUrl} />
                            )}

                            <div className="absolute inset-x-0 bottom-0 p-1.5 @sm:p-2 z-10">
                                <ParticipantBadge
                                    name={participant.name}
                                    isMicOn={participant.isMicOn}
                                    isCurrentUser={isCurrentUser}
                                    youLabel={t("badges.you")}
                                    size="sm"
                                />
                            </div>

                            {showPinButton && (
                                <div className="absolute top-1.5 right-1.5 @sm:top-2 @sm:right-2 z-10">
                                    <PinButton
                                        isPinned={isPinned}
                                        onClick={() => spotlightStore.togglePinUser(participant.id)}
                                    />
                                </div>
                            )}

                            {isInFailover && (
                                <div className="absolute top-1.5 left-1.5 @sm:top-2 @sm:left-2 z-30">
                                    <span className="bg-(--meeting-room-badge-bg) backdrop-blur-md text-amber-400 border border-amber-400/30 text-[10px] @sm:text-xs px-2 py-0.5 @sm:py-1 rounded-full font-medium flex items-center gap-1">
                                        <Loader2 className="size-2.5 @sm:size-3 animate-spin" />
                                        <span className="hidden @xs:inline">{t("status.reconnecting")}</span>
                                    </span>
                                </div>
                            )}
                        </VideoTileBg>
                    </div>
                );
            }}
        </Observer>
    );
}

