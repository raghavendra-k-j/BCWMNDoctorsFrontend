import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Loader2, Mic, MicOff, MoreVertical, UserMinus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { meetingNamespace } from "@/i18n/namespaces";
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
    const { t } = useTranslation(meetingNamespace);
    const callRoomStore = useCallRoomStore();

    return (
        <CallRoomPanel>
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
            <CallRoomScrollableContent className="space-y-0.5">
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
    const canRemove = participantManageStore.canRemoveParticipants && !isCurrentUser;
    const removeState = participantManageStore.getRemoveUserState(participant.id);
    const isRemoving = removeState.isLoading;

    return (
        <div
            className={cn(
                "flex items-center gap-3 px-2 py-2",
                "rounded-[var(--call-room-radius-sm)]",
                "hover:bg-[var(--call-room-hover)]",
                "transition-colors duration-100"
            )}
        >
            <Avatar
                id={participant.id.toString()}
                name={participant.name}
                sizeClass="size-8"
                textSizeClass="text-xs"
                imageUrl={null}
            />

            <div className="flex-1 min-w-0 flex items-center gap-2">
                <span className="text-[13px] text-[var(--call-room-text-primary)] truncate">
                    {participant.name}
                </span>
                {isCurrentUser && (
                    <span className="text-[11px] text-[var(--call-room-text-tertiary)]">
                        (You)
                    </span>
                )}
            </div>

            <div className="flex items-center gap-1">
                <MicIndicator isMicOn={participant.isMicOn} />

                {canRemove && (
                    <Observer>
                        {() => (
                            <MeetingPopoverMenu
                                trigger={
                                    <button
                                        className={cn(
                                            "p-1 rounded-full cursor-pointer",
                                            "text-[var(--call-room-text-tertiary)]",
                                            "hover:text-[var(--call-room-text-primary)]",
                                            "hover:bg-[var(--call-room-hover)]"
                                        )}
                                        disabled={isRemoving}
                                    >
                                        {isRemoving
                                            ? <Loader2 className="size-4 animate-spin" />
                                            : <MoreVertical className="size-4" />
                                        }
                                    </button>
                                }
                                items={[
                                    {
                                        icon: UserMinus,
                                        label: "Remove",
                                        onClick: () => participantManageStore.removeUser(participant.id),
                                        variant: "destructive-soft"
                                    }
                                ]}
                            />
                        )}
                    </Observer>
                )}
            </div>
        </div>
    );
}

function MicIndicator({ isMicOn }: { isMicOn: boolean }) {
    return (
        <div className={cn(
            "p-1 rounded-full",
            isMicOn
                ? "text-[var(--call-room-text-secondary)]"
                : "text-red-400"
        )}>
            {isMicOn
                ? <Mic className="size-3.5" />
                : <MicOff className="size-3.5" />
            }
        </div>
    );
}