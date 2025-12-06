import { meetingNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { Mic, MicOff, MoreVertical, Pin, PinOff, UserMinus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingPopoverMenu } from "../components/menu";
import type { MeetingParticipant } from "../core/modals";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
    CallRoomScrollableContent
} from "./panel";
import { type CallRoomStore, useCallRoomStore } from "./store";

export function ParticipantsPanel() {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;

    return (
        <CallRoomPanel>

            {/* Header */}
            <CallRoomPanelHeader>
                <Observer>
                    {() => (
                        <CallRoomPanelHeaderTitle>
                            {t("participants_panel_title")} ({callRoomStore.participants.length})
                        </CallRoomPanelHeaderTitle>
                    )}
                </Observer>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.PARTICIPANTS)}
                />
            </CallRoomPanelHeader>

            {/* Participants List */}
            <CallRoomScrollableContent className="divide-y divide-(--call-room-panel-divider)">
                <Observer>
                    {() => (
                        <>
                            {callRoomStore.participants.map((p) => (
                                <ParticipantItem
                                    key={p.id}
                                    participant={p}
                                    callRoomStore={callRoomStore}
                                />
                            ))}
                        </>
                    )}
                </Observer>
            </CallRoomScrollableContent>

        </CallRoomPanel>
    );
}

function ParticipantItem({
    participant,
    callRoomStore
}: {
    participant: MeetingParticipant,
    callRoomStore: CallRoomStore
}) {
    const participantManageStore = callRoomStore.participantManageStore;
    const isCurrentUser = participant.id === callRoomStore.currentParticipantId;
    const isHost = callRoomStore.isCurrentParticipantHost;
    return (
        <div
            className={cn(
                "flex items-center gap-3 px-4 py-2.5",
            )}
        >

            {/* Avatar */}
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                sizeClass="size-10"
                textSizeClass="text-sm"
                imageUrl={null}
            />

            {/* Name */}
            <div className="flex-1 min-w-0 flex items-center gap-2">
                <span className="text-sm font-medium truncate call-room-text-default">
                    {participant.name}
                </span>
                {isCurrentUser && (
                    <Badge>{callRoomStore.t("participant_badge_you", { ns: meetingNamespace })}</Badge>
                )}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-1">
                <MicIndicator isMicOn={participant.isMicOn} />
                <Observer>
                    {() => (
                        <MeetingPopoverMenu
                            trigger={
                                <button
                                    className={cn(
                                        "p-2 rounded-full cursor-pointer",
                                        "bg-(-call-room-panel-action-btn-bg) hover:bg-(-call-room-panel-action-btn-bg-hover)",
                                        "text-(--call-room-panel-action-btn-text)",
                                        "transition-colors duration-150"
                                    )}
                                    disabled={participantManageStore.removeUserState.get(participant.id)?.isLoading}
                                >
                                    <MoreVertical className="size-4" />
                                </button>
                            }
                            items={[
                                ...(isHost ? [{
                                    icon: UserMinus,
                                    label: callRoomStore.t("participant_menu_item_remove", { ns: meetingNamespace }),
                                    onClick: () => participantManageStore.removeUser(participant.id),
                                    variant: "destructive-soft" as const
                                }] : []),
                                {
                                    icon: callRoomStore.spotlightStore.isUserPinned(participant.id) ? PinOff : Pin,
                                    label: callRoomStore.spotlightStore.isUserPinned(participant.id) ? callRoomStore.t("participant_menu_item_unpin", { ns: meetingNamespace }) : callRoomStore.t("participant_menu_item_pin", { ns: meetingNamespace }),
                                    onClick: () => callRoomStore.spotlightStore.togglePinUser(participant.id)
                                }
                            ]}
                        />
                    )}
                </Observer>
            </div>

        </div>
    );
}

function MicIndicator({ isMicOn }: { isMicOn: boolean }) {
    return (
        <div className={cn(
            "p-2 rounded-full",
            isMicOn
                ? "text-(--meeting-action-btn-active-text) bg-(--meeting-action-btn-active-bg)"
                : "text-(--meeting-action-btn-text)",
        )}>
            {isMicOn
                ? <Mic className="size-4" />
                : <MicOff className="size-4" />
            }
        </div>
    );
}