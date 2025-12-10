import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { Input } from "@/ui/components/input/input";
import { personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { Calendar, Hash } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingPageContent } from "../components/page-components";
import type { LocalParticipant } from "../models";
import { formatScheduleForHost, formatScheduleForParticipant, getBadgeKeyForRole } from "../ui-utils";
import { JoinMeetingButton, SufaceContainerTileIcon, SurfaceContainerTile, SurfacePanel, SurfacePanelHeader, SurfacePanelTile, SurfaceTileContent, SurfaceTileLabel, SurfaceTileValue } from "./shared-components";
import { usePreCallStore } from "./store";

//#region AppointmentDetailsPhase
export function AppointmentDetailsPhase() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { meetingDetails, doctorParticipant, patientParticipant, optLocalParticipant } = meetingStore;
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
                                {formatApptId(meetingDetails.apptId)}
                            </SurfaceTileValue>
                        </SurfaceTileContent>
                    </SurfaceContainerTile>

                    {/* Date & Time with Countdown */}
                    <AppointmentScheduleTile />

                    {/* Doctor */}
                    <ParticipantTile
                        label={t("roles.doctor")}
                        participant={doctorParticipant}
                        isYou={optLocalParticipant?.id === doctorParticipant.id}
                        youLabel={t("badges.you")}
                    />

                    {/* Patient */}
                    <ParticipantTile
                        label={t("roles.patient")}
                        participant={patientParticipant}
                        isYou={optLocalParticipant?.id === patientParticipant.id}
                        youLabel={t("badges.you")}
                    />

                    {/* Guest Name Input (if no local participant) */}
                    {!optLocalParticipant && <GuestNameInput />}
                </div>

                {/* Action Button */}
                <div className="p-4 border-t border-(--meeting-border-default)">
                    <Observer>
                        {() => {
                            let buttonLabel: string;
                            if (preCallStore.isMeetingTime) {
                                buttonLabel = t("actions.joinMeeting");
                            }
                            else {
                                buttonLabel = t("actions.getReady");
                            }
                            return (
                                <JoinMeetingButton
                                    label={buttonLabel}
                                    onClick={() => preCallStore.goToDeviceSetup()}
                                    className="w-full"
                                />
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
function AppointmentScheduleTile() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { startsAt, endsAt } = meetingStore.meetingDetails;
    
    // Check if local participant is host or co-host
    const localParticipant = meetingStore.optLocalParticipant;
    const isHostOrCoHost = localParticipant && (
        localParticipant.role === AttendeeRole.DOCTOR || 
        localParticipant.role === AttendeeRole.CO_HOST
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
function ParticipantTile({ label, participant, isYou, youLabel }: {
    label: string;
    participant: LocalParticipant;
    isYou?: boolean;
    youLabel?: string;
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
                </div>
            </SurfaceTileContent>
        </SurfaceContainerTile>
    );
}
//#endregion

//#region GuestNameInput
function GuestNameInput() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;

    return (
        <Observer>
            {() => (
                <SurfaceContainerTile className="flex-col items-stretch">
                    <Field className="gap-2">
                        <FieldLabel
                            htmlFor="guest-name-input"
                            className="text-xs uppercase tracking-wider"
                        >
                            {t("guestName.label")}
                            <FieldReqMark />
                            <Badge className="ml-2 bg-primary-500/20 text-primary-400 border-primary-500/20">{t(getBadgeKeyForRole(meetingStore.meetingDetails.attendeeRole))}</Badge>
                        </FieldLabel>
                        <Input
                            id="guest-name-input"
                            type="text"
                            inputFormatters={[personNameFormatter()]}
                            placeholder={t("guestName.placeholder")}
                            value={preCallStore.guestName}
                            onChange={(e) => preCallStore.setGuestName(e.target.value)}
                            className={`
                                bg-(--meeting-surface-tertiary)
                                border-none 
                                text-(--meeting-text-default)
                                placeholder:text-(--meeting-text-secondary)
                                `}
                        />
                        {preCallStore.guestNameError && (
                            <FieldError
                                className="text-(--meeting-text-error)">
                                {preCallStore.guestNameError}
                            </FieldError>
                        )}
                    </Field>
                </SurfaceContainerTile>
            )}
        </Observer>
    );
}
//#endregion
