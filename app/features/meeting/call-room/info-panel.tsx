import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Calendar, Clock, Hash } from "lucide-react";
import { useMeetingStore } from "../context";
import type { LocalParticipant } from "../models";
import { getBadgeKeyForRole } from "../ui-utils";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
    CallRoomScrollableContent
} from "./panel";
import { useCallRoomStore } from "./store";

export function InfoPanel() {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const t = callRoomStore.t;
    const { meetingDetails, doctorParticipant, patientParticipant, optLocalParticipant } = meetingStore;

    // Determine the order of participants to display
    const getParticipantsToDisplay = () => {
        if (!optLocalParticipant) {
            return [
                { participant: doctorParticipant, isYou: false },
                { participant: patientParticipant, isYou: false }
            ];
        }

        let youParticipant: LocalParticipant;
        let otherParticipant: LocalParticipant;
        if (optLocalParticipant.id === doctorParticipant.id) {
            youParticipant = doctorParticipant;
            otherParticipant = patientParticipant;
        }
        else {
            youParticipant = patientParticipant;
            otherParticipant = doctorParticipant;
        }
        return [
            { participant: youParticipant, isYou: true },
            { participant: otherParticipant, isYou: false }
        ];
    };

    const participantsToDisplay = getParticipantsToDisplay();

    return (
        <CallRoomPanel>
            {/* Header */}
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("info_panel_title")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                />
            </CallRoomPanelHeader>

            {/* Content */}
            <CallRoomScrollableContent className="p-4">
                {/* Single Card with All Info */}
                <div className={cn(
                    "bg-(--call-room-panel-surface) border border-(--call-room-panel-border)",
                    "rounded-(--call-room-panel-card-radius)",
                    "overflow-hidden"
                )}>
                    {/* Appointment Header - ID, Date & Time */}
                    <div className="px-4 py-4 border-b border-(--call-room-panel-border)">
                        {/* Appointment ID */}
                        <div className="flex items-center gap-2 mb-3">
                            <Hash className="size-4 text-(--call-room-text-muted)" />
                            <span className="text-xs text-(--call-room-text-muted) uppercase tracking-wider font-semibold">
                                {t("info_panel_appt_id_label")}
                            </span>
                            <span className="text-sm font-mono font-bold call-room-text-default ml-auto">
                                #{meetingDetails.apptId}
                            </span>
                        </div>

                        {/* Date & Time Row */}
                        <div className="flex items-center gap-4">
                            {/* Date */}
                            <div className="flex items-center gap-2 flex-1">
                                <Calendar className="size-4 text-(--call-room-text-muted)" />
                                <span className="text-sm font-medium call-room-text-default">
                                    {formatDate(meetingDetails.startsAt)}
                                </span>
                            </div>

                            {/* Time */}
                            <div className="flex items-center gap-2">
                                <Clock className="size-4 text-(--call-room-text-muted)" />
                                <span className="text-sm font-medium call-room-text-default">
                                    {formatTime(meetingDetails.startsAt)} – {formatTime(meetingDetails.endsAt)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Participants */}
                    <div className="divide-y divide-(--call-room-panel-border)">
                        {participantsToDisplay.map(({ participant, isYou }) => (
                            <ParticipantRow
                                key={participant.id}
                                participant={participant}
                                isYou={isYou}
                                t={t}
                            />
                        ))}
                    </div>
                </div>
            </CallRoomScrollableContent>
        </CallRoomPanel>
    );
}

function ParticipantRow({
    participant,
    isYou,
    t
}: {
    participant: LocalParticipant;
    isYou: boolean;
    t: (key: string) => string;
}) {
    const badgeLabel = isYou ? t("participant_badge_you") : t(getBadgeKeyForRole(participant.role));

    return (
        <div className="flex items-center gap-3 px-4 py-3">
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl shrink-0"
                textSizeClass="text-sm"
            />

            <div className="flex flex-col justify-center gap-1 flex-1 min-w-0">
                <div className="text-sm font-semibold call-room-text-default truncate leading-none">
                    {participant.name}
                </div>
                <span className={cn(
                    "inline-flex items-center self-start px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider select-none",
                    isYou
                        ? "bg-primary-500/20 text-primary-400"
                        : "bg-white/10 text-white/60"
                )}>
                    {badgeLabel}
                </span>
            </div>
        </div>
    );
}
