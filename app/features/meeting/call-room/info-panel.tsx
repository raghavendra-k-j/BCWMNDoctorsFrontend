import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Calendar, Clock, Hash, type LucideIcon } from "lucide-react";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { useMeetingStore } from "../context";
import type { LocalParticipant } from "../models";
import { formatApptDateTime, formatApptTime, formatDuration } from "../ui-utils";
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
 * - End time and duration (only for host/co-host)
 * - List of key participants (Doctor/Patient)
 * - Shows local participant separately if they are a co-host/co-participant
 * - Visual indicators for "You"
 */
export function InfoPanel() {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const t = callRoomStore.t;
    const { meetingDetails, doctorParticipant, patientParticipant, localParticipant } = meetingStore;

    const { formattedDate, formattedTime } = formatApptDateTime(meetingDetails.startsAt);
    const endTime = formatApptTime(meetingDetails.endsAt);
    const duration = formatDuration(meetingDetails.startsAt, meetingDetails.endsAt);

    // Check if local participant is a host or co-host (can see end time and duration)
    const isHostOrCoHost = localParticipant && (
        localParticipant.role === AttendeeRole.DOCTOR || 
        localParticipant.role === AttendeeRole.CO_HOST
    );

    // Check if local participant is a guest (neither doctor nor patient)
    const isLocalAGuest = localParticipant && 
        localParticipant.role !== AttendeeRole.DOCTOR && 
        localParticipant.role !== AttendeeRole.PATIENT;

    // Get the role label for local participant if they are a guest
    const getGuestRoleLabel = (role: AttendeeRole) => {
        switch (role) {
            case AttendeeRole.CO_HOST:
                return t("roles.coHost");
            case AttendeeRole.CO_PARTICIPANT:
                return t("roles.coParticipant");
            default:
                return "";
        }
    };

    return (
        <CallRoomPanel>
            <CallRoomPanelHeader>
                <CallRoomPanelHeaderTitle>
                    {t("labels.meetingInfo")}
                </CallRoomPanelHeaderTitle>
                <CallRoomPanelCloseButton
                    onClose={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                />
            </CallRoomPanelHeader>

            <CallRoomPanelBody>
                <div className="flex flex-col gap-2">
                    <InfoTile
                        icon={Hash}
                        label={t("labels.apptId")}
                        value={formatApptId(meetingDetails.apptId)}
                        valueClassName="font-mono"
                    />
                    <InfoTile
                        icon={Calendar}
                        label={t("labels.date")}
                        value={formattedDate}
                    />
                    {/* Time tile: shows time range and duration for host/co-host, just start time for others */}
                    <InfoTile
                        icon={Clock}
                        label={t("labels.time")}
                        value={isHostOrCoHost 
                            ? `${formattedTime} - ${endTime} (${duration})`
                            : formattedTime
                        }
                    />
                    <ParticipantTile
                        label={t("roles.doctor")}
                        participant={doctorParticipant}
                        isYou={localParticipant?.id === doctorParticipant.id}
                        youLabel={t("badges.you")}
                    />
                    <ParticipantTile
                        label={t("roles.patient")}
                        participant={patientParticipant}
                        isYou={localParticipant?.id === patientParticipant.id}
                        youLabel={t("badges.you")}
                    />
                    {/* Show local participant separately if they are a guest (co-host/co-participant) */}
                    {isLocalAGuest && localParticipant && (
                        <ParticipantTile
                            label={getGuestRoleLabel(localParticipant.role)}
                            participant={localParticipant}
                            isYou={true}
                            youLabel={t("badges.you")}
                        />
                    )}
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
        <div className="flex items-center gap-3 p-3 rounded-xl bg-(--meeting-panel-surface-bg)">
            <div className="flex items-center justify-center size-10 rounded-xl bg-(--meeting-panel-bg) shrink-0">
                <Icon className="size-5 text-(--meeting-panel-text-secondary)" />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-(--meeting-panel-text-secondary) uppercase tracking-wider">
                    {label}
                </span>
                <span className={cn("text-sm font-medium text-(--meeting-panel-text-default) truncate", valueClassName)}>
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
        <div className="flex items-center gap-3 p-3 rounded-xl bg-(--meeting-panel-surface-bg)">
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl shrink-0"
                textSizeClass="text-sm"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-(--meeting-panel-text-secondary) uppercase tracking-wider">
                    {label}
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-(--meeting-panel-text-default) truncate">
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
