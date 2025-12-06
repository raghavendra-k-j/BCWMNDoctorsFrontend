import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Calendar, Hash, type LucideIcon } from "lucide-react";
import { useMeetingStore } from "../context";
import type { LocalParticipant } from "../models";
import { formatApptDateTime } from "../ui-utils";
import { OpenedCallPanel } from "./models";
import {
    CallRoomPanel,
    CallRoomPanelBody,
    CallRoomPanelCloseButton,
    CallRoomPanelHeader,
    CallRoomPanelHeaderTitle,
} from "./panel";
import { useCallRoomStore } from "./store";

/**
 * InfoPanel displays the meeting details and information.
 *
 * Features:
 * - Appointment ID and scheduled time
 * - List of key participants (Doctor/Patient)
 * - visual indicators for "You"
 */
export function InfoPanel() {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const t = callRoomStore.t;
    const { meetingDetails, doctorParticipant, patientParticipant, localParticipant } = meetingStore;

    const { formattedDate, formattedTime } = formatApptDateTime(meetingDetails.startsAt);

    return (
        <CallRoomPanel>
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("info_panel_title")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                />
            </CallRoomPanelHeader>

            <CallRoomPanelBody>
                <div className="flex flex-col gap-2">
                    <InfoTile
                        icon={Hash}
                        label={t("appt_id_label")}
                        value={formatApptId(meetingDetails.apptId)}
                        valueClassName="font-mono"
                    />
                    <InfoTile
                        icon={Calendar}
                        label={t("appt_schedule_label")}
                        value={`${formattedDate}, ${formattedTime}`}
                    />
                    <ParticipantTile
                        label={t("attendee_role_doctor")}
                        participant={doctorParticipant}
                        isYou={localParticipant.id === doctorParticipant.id}
                        youLabel={t("participant_badge_you")}
                    />
                    <ParticipantTile
                        label={t("attendee_role_patient")}
                        participant={patientParticipant}
                        isYou={localParticipant.id === patientParticipant.id}
                        youLabel={t("participant_badge_you")}
                    />
                </div>
            </CallRoomPanelBody>
        </CallRoomPanel>
    );
}

function InfoTile({ icon: Icon, label, value, valueClassName }: {
    icon: LucideIcon;
    label: string;
    value: string;
    valueClassName?: string;
}) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-(--call-room-panel-surface-bg)">
            <div className="flex items-center justify-center size-10 rounded-xl bg-(--call-room-panel-bg) shrink-0">
                <Icon className="size-5 text-(--call-room-panel-text-secondary)" />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-(--call-room-panel-text-secondary) uppercase tracking-wider">
                    {label}
                </span>
                <span className={cn("text-sm font-medium text-(--call-room-panel-text-default) truncate", valueClassName)}>
                    {value}
                </span>
            </div>
        </div>
    );
}

function ParticipantTile({ label, participant, isYou, youLabel }: {
    label: string;
    participant: LocalParticipant;
    isYou?: boolean;
    youLabel?: string;
}) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-(--call-room-panel-surface-bg)">
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl shrink-0"
                textSizeClass="text-sm"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-(--call-room-panel-text-secondary) uppercase tracking-wider">
                    {label}
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-(--call-room-panel-text-default) truncate">
                        {participant.name}
                    </span>
                    {isYou && youLabel && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider select-none bg-primary-500/20 text-primary-400 shrink-0">
                            {youLabel}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
