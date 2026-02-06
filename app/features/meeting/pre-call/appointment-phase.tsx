import { AttendeeRole, PresenceLocation } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { meetingNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Calendar, Hash } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingPageContent } from "../components/page-components";
import type { LocalParticipant } from "../models";
import { formatScheduleForHost, formatScheduleForParticipant } from "../ui-utils";
import { JoinMeetingButton, MeetingStartedBanner, PresenceDot, SufaceContainerTileIcon, SurfaceContainerTile, SurfacePanel, SurfacePanelHeader, SurfacePanelTile, SurfaceTileContent, SurfaceTileLabel, SurfaceTileValue } from "./shared-components";
import { usePreCallStore } from "./store";

//#region AppointmentDetailsPhase
/**
 * Renders the detailed view of the appointment including ID, schedule, and participants.
 * serves as the landing page before the user proceeds to the device setup phase.
 */
export function AppointmentDetailsPhase() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { meetingDetails, doctorParticipant, patientParticipant, localParticipant } = meetingStore;
    return (
        <MeetingPageContent scrollable className="px-4 sm:px-6 py-6 sm:py-8">
            <SurfacePanel className="mx-auto w-full max-w-lg">

                {/* Header */}
                <SurfacePanelHeader>
                    <SurfacePanelTile>
                        {t("labels.meetingDetails")}
                    </SurfacePanelTile>
                </SurfacePanelHeader>

                {/* Content */}
                <div className="p-4 flex flex-col gap-3">

                    {/* Appointment ID */}
                    <SurfaceContainerTile>
                        <SufaceContainerTileIcon icon={Hash} />
                        <SurfaceTileContent>
                            <SurfaceTileLabel>{t("labels.apptId")}</SurfaceTileLabel>
                            <SurfaceTileValue className="font-mono">
                                {formatHashedId(meetingDetails.apptId)}
                            </SurfaceTileValue>
                        </SurfaceTileContent>
                    </SurfaceContainerTile>

                    {/* Date & Time with Countdown */}
                    <AppointmentScheduleTile />

                    {/* Doctor */}
                    {/* Participants List */}
                    <div className="flex flex-col gap-3">
                        {(() => {
                            // 1. Collect all participants
                            const allParticipants: LocalParticipant[] = [
                                doctorParticipant,
                                patientParticipant,
                                ...(meetingDetails.guests || []).map(g => ({
                                    id: g.meetingParticipantId,
                                    name: g.name,
                                    profilePictureUrl: null,
                                    role: AttendeeRole.GUEST
                                }))
                            ];

                            // 2. Sort: "You" (localParticipant) first, then others
                            const sortedParticipants = allParticipants.sort((a, b) => {
                                const isAYou = a.id === localParticipant.id;
                                const isBYou = b.id === localParticipant.id;
                                if (isAYou && !isBYou) return -1;
                                if (!isAYou && isBYou) return 1;
                                return 0;
                            });

                            // 3. Render
                            return sortedParticipants.map(p => {
                                const isYou = p.id === localParticipant.id;
                                let label = "";
                                switch (p.role) {
                                    case AttendeeRole.DOCTOR: label = t("roles.doctor"); break;
                                    case AttendeeRole.PATIENT: label = t("roles.patient"); break;
                                    case AttendeeRole.GUEST: label = t("roles.guest"); break;
                                    default: label = p.role;
                                }

                                return (
                                    <Observer key={p.id}>
                                        {() => {
                                            const presence = preCallStore.heartbeatStore.getParticipantPresence(p.id);
                                            return (
                                                <ParticipantTile
                                                    label={label}
                                                    participant={p}
                                                    isYou={isYou}
                                                    youLabel={t("badges.you")}
                                                    presence={presence}
                                                />
                                            );
                                        }}
                                    </Observer>
                                );
                            });
                        })()}
                    </div>
                </div>

                {/* Action Button */}
                <div className="p-4 border-t border-(--meeting-border-default)">
                    <Observer>
                        {() => {
                            const { isPast } = preCallStore.countdown;
                            const canJoin = preCallStore.canJoinMeeting;
                            const liveParticipants = preCallStore.heartbeatStore.liveParticipants;
                            const profilePictureMap = preCallStore.meetingStore.profilePictureMap;

                            const buttonLabel = isPast
                                ? t("actions.joinMeeting")
                                : t("actions.getReady");
                            return (
                                <>
                                    {/* Show meeting started banner when ready */}
                                    {canJoin && (
                                        <MeetingStartedBanner
                                            participants={liveParticipants}
                                            message={t("status.meetingStarted", { ns: meetingNamespace })}
                                            profilePictureMap={profilePictureMap}
                                        />
                                    )}
                                    <JoinMeetingButton
                                        label={buttonLabel}
                                        onClick={() => preCallStore.goToDeviceSetup()}
                                        className="w-full"
                                        glowing={canJoin}
                                    />
                                </>
                            );
                        }}
                    </Observer>
                </div>
            </SurfacePanel>
        </MeetingPageContent>
    );
}
//#endregion


//#region AppointmentScheduleTile
/**
 * Displays the meeting schedule (date/time) and a dynamic countdown timer.
 * Updates visual styling based on meeting state (upcoming, live, ended).
 */
function AppointmentScheduleTile() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { startsAt, endsAt } = meetingStore.meetingDetails;

    // Check if local participant is host or co-host
    const localParticipant = meetingStore.localParticipant;
    const isHostOrCoHost = localParticipant && (
        localParticipant.role === AttendeeRole.DOCTOR
    );

    // Get formatted schedule based on role
    const { dateText, timeText } = isHostOrCoHost
        ? formatScheduleForHost(startsAt, endsAt)
        : formatScheduleForParticipant(startsAt);

    return (
        <Observer>
            {() => {
                const { days, hours, minutes, seconds, totalSeconds, isPast, isEnded } = preCallStore.countdown;
                const showStartingSoon = !isPast && totalSeconds <= meetingStore.meetingConfig.startWarningSeconds;
                const countdownText = buildCountdownText({ days, hours, minutes, seconds, isPast, isEnded, t });
                let containerClass, iconBgClass, iconColorClass, countdownColorClass: string;

                if (isEnded) {
                    // Session Ended - muted/gray styling
                    containerClass = "bg-neutral-500/15 border border-neutral-500/30";
                    iconBgClass = "bg-neutral-500/25";
                    iconColorClass = "text-neutral-400";
                    countdownColorClass = "text-neutral-400";
                }
                else if (isPast) {
                    // Live Now - green pulse
                    containerClass = "bg-emerald-500/20 border border-emerald-500/40 animate-pulse";
                    iconBgClass = "bg-emerald-500/30";
                    iconColorClass = "text-emerald-400";
                    countdownColorClass = "text-emerald-400";
                }
                else if (showStartingSoon) {
                    // Starting Soon
                    containerClass = "bg-emerald-500/15 border border-emerald-500/25";
                    iconBgClass = "bg-emerald-500/25";
                    iconColorClass = "text-emerald-400";
                    countdownColorClass = "text-emerald-400";
                }
                else {
                    // Default
                    containerClass = "";
                    iconBgClass = undefined;
                    iconColorClass = undefined;
                    countdownColorClass = "text-[var(--meeting-text-secondary)]";
                }

                return (
                    <SurfaceContainerTile className={containerClass}>
                        <SufaceContainerTileIcon
                            icon={Calendar}
                            iconBgClassName={iconBgClass}
                            iconTextClassName={iconColorClass}
                        />
                        <SurfaceTileContent>
                            <SurfaceTileLabel>{t("labels.schedule")}</SurfaceTileLabel>
                            <SurfaceTileValue>{dateText}</SurfaceTileValue>
                            <SurfaceTileValue>{timeText}</SurfaceTileValue>
                            <span className={`text-sm font-medium ${countdownColorClass}`}>
                                {countdownText}
                            </span>
                        </SurfaceTileContent>
                    </SurfaceContainerTile>
                );
            }}
        </Observer>
    );
}

function buildCountdownText({ days, hours, minutes, seconds, isPast, isEnded, t }: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
    isEnded: boolean;
    t: (key: string, options?: Record<string, unknown>) => string;
}): string {
    if (isEnded) return t("countdown.ended");
    if (isPast) return t("countdown.inProgress");
    const parts: string[] = [];
    if (days > 0) parts.push(t("countdown.days", { count: days }));
    if (hours > 0) parts.push(t("countdown.hours", { count: hours }));
    if (minutes > 0) parts.push(t("countdown.minutes", { count: minutes }));
    parts.push(t("countdown.seconds", { count: seconds }));
    return `${t("countdown.startsIn")} ${parts.join(" ")}`;
}
//#endregion

//#region ParticipantTile
/**
 * Renders a participant's details including their avatar, name, and role label.
 * Optionally displays a "You" badge and presence indicator if the participant is online.
 */
function ParticipantTile({ label, participant, isYou, youLabel, presence }: {
    label: string;
    participant: LocalParticipant;
    isYou?: boolean;
    youLabel?: string;
    presence?: PresenceLocation;
}) {
    return (
        <SurfaceContainerTile>
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl"
                textSizeClass="text-base"
            />
            <SurfaceTileContent>
                <SurfaceTileLabel>{label}</SurfaceTileLabel>
                <div className="flex items-center gap-2">
                    <SurfaceTileValue>{participant.name}</SurfaceTileValue>
                    {isYou && youLabel && (
                        <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/20">{youLabel}</Badge>
                    )}
                    {presence && <PresenceDot presence={presence} />}
                </div>
            </SurfaceTileContent>
        </SurfaceContainerTile>
    );
}
//#endregion