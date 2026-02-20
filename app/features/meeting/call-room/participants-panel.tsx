import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, MoreVertical, Pin, PinOff, UserMinus, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { MeetingButton } from "../components/button";
import { PopoverMenu, type PopoverMenuItem } from "../components/popover-menu";
import { ConfirmationModal, SimpleModalIcon } from "../components/simple-modal";
import type { MeetingParticipant } from "../core/modals";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelBody,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
} from "./panel";
import { type CallRoomStore, useCallRoomStore } from "./store";

/**
 * ParticipantsPanel displays the list of participants in the meeting.
 *
 * Features:
 * - Lists all connected participants
 * - Shows current user with a badge
 * - Displays media status (mic/video) for each participant
 * - Provides context menu with actions:
 *   - Pin/Unpin (available to all participants)
 *   - Remove participant (available only to DOCTOR role, not CO_HOST)
 */
export function ParticipantsPanel() {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;

    return (
        <CallRoomPanel>
            <CallRoomPanelHeader>
                <Observer>
                    {() => (
                        <CallRoomPanelHeaderTitle>
                            {t("participants.title")} ({callRoomStore.participantStore.participants.length})
                        </CallRoomPanelHeaderTitle>
                    )}
                </Observer>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.PARTICIPANTS)}
                />
            </CallRoomPanelHeader>

            <CallRoomPanelBody>
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-2">
                            {callRoomStore.participantStore.participants.map((participant) => (
                                <ParticipantItem
                                    key={participant.id}
                                    participant={participant}
                                    callRoomStore={callRoomStore}
                                />
                            ))}
                        </div>
                    )}
                </Observer>
            </CallRoomPanelBody>
        </CallRoomPanel>
    );
}

function ParticipantItem({
    participant,
    callRoomStore
}: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
}) {
    const { t } = callRoomStore;
    const participantStore = callRoomStore.participantStore;
    const isCurrentUser = participant.id === participantStore.currentParticipantId;
    const profilePictureUrl = callRoomStore.meetingStore.getProfilePictureUrl(participant.userIdentity);
    const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
    const [participantToRemove, setParticipantToRemove] = useState<MeetingParticipant | null>(null);

    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-(--meeting-panel-surface-bg)">
            <Avatar
                id={participant.userIdentity}
                name={participant.name}
                imageUrl={serverFileUrlSafe(profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-(--meeting-icon-radius) shrink-0"
                textSizeClass="text-sm"
            />

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-(--meeting-panel-text-default) truncate">
                        {participant.name}
                    </span>
                    {isCurrentUser && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider select-none bg-primary-500/20 text-primary-400 shrink-0">
                            {t("badges.you")}
                        </span>
                    )}
                </div>
                <MediaStatus isMicOn={participant.isMicOn} isVideoOn={participant.isVideoOn} />
            </div>

            <div className="shrink-0">
                <Observer>
                    {() => {
                        const canRemove = participantStore.canRemoveParticipants;
                        const isPinned = callRoomStore.spotlightStore.isUserPinned(participant.id);

                        const menuItems: PopoverMenuItem[] = [];

                        // Pin/Unpin action (available to all participants)
                        menuItems.push({
                            icon: isPinned ? PinOff : Pin,
                            label: isPinned ? t("participants.actions.unpin") : t("participants.actions.pin"),
                            onClick: () => callRoomStore.spotlightStore.togglePinUser(participant.id)
                        });

                        // Remove participant action (only available to DOCTOR role, not current user)
                        if (canRemove && !isCurrentUser) {
                            menuItems.push({
                                icon: UserMinus,
                                label: t("participants.actions.remove"),
                                onClick: () => {
                                    setParticipantToRemove(participant);
                                    setRemoveConfirmOpen(true);
                                },
                                variant: "destructive",
                                disabled: participantStore.removeUserState.get(participant.id)?.isLoading
                            });
                        }

                        return (
                            <PopoverMenu
                                trigger={
                                    <MeetingButton
                                        variant="ghost"
                                        size="icon-sm"
                                        className="rounded-(--meeting-icon-radius)"
                                        aria-label={t("window.moreOptions")}
                                    >
                                        <MoreVertical className="size-4" />
                                    </MeetingButton>
                                }
                                items={menuItems}
                            />
                        );
                    }}
                </Observer>
            </div>

            {removeConfirmOpen && (
                <ConfirmationModal
                    icon={
                        <SimpleModalIcon
                            icon={<UserMinus className="size-8" aria-hidden />}
                            className="bg-destructive/10 text-destructive border border-destructive/20"
                        />
                    }
                    title={t("participants.removeConfirmation.title")}
                    description={t("participants.removeConfirmation.description")}
                    confirmButtonLabel={t("actions.remove", { ns: baseNamespace })}
                    cancelButtonLabel={t("actions.cancel", { ns: baseNamespace })}
                    onConfirm={() => {
                        if (participantToRemove) {
                            participantStore.removeUser(participantToRemove.id);
                        }
                        setRemoveConfirmOpen(false);
                    }}
                    onCancel={() => setRemoveConfirmOpen(false)}
                    variant="destructive"
                />
            )}
        </div>
    );
}

function MediaStatus({ isMicOn, isVideoOn }: { isMicOn: boolean; isVideoOn: boolean }) {
    return (
        <div className="flex items-center gap-2 mt-1">
            <span className={cn(
                "flex items-center gap-1 text-xs",
                isMicOn ? "text-(--meeting-panel-text-secondary)" : "text-(--meeting-text-muted)"
            )}>
                {isMicOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
            </span>
            <span className={cn(
                "flex items-center gap-1 text-xs",
                isVideoOn ? "text-(--meeting-panel-text-secondary)" : "text-(--meeting-text-muted)"
            )}>
                {isVideoOn ? <Video className="size-4" /> : <VideoOff className="size-4" />}
            </span>
        </div>
    );
}