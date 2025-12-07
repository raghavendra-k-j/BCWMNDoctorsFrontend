import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { Input } from "@/ui/components/input/input";
import { personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { Calendar, Hash } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingScrollablePageContent } from "../components/page-components";
import type { LocalParticipant } from "../models";
import { formatApptDateTime, getBadgeKeyForRole } from "../ui-utils";
import { JoinMeetingButton, SufaceContainerTileIcon, SurfaceContainerTile, SurfacePanel, SurfacePanelHeader, SurfacePanelTile, SurfaceTileContent, SurfaceTileLabel, SurfaceTileValue } from "./shared-components";
import { usePreCallStore } from "./store";

//#region AppointmentDetailsPhase
export function AppointmentDetailsPhase() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { meetingDetails, doctorParticipant, patientParticipant, optLocalParticipant } = meetingStore;
    return (
        <MeetingScrollablePageContent className="px-4 sm:px-6 py-6 sm:py-8">
            <SurfacePanel className="mx-auto w-full max-w-lg">

                {/* Header */}
                <SurfacePanelHeader>
                    <SurfacePanelTile>
                        {t("meeting_details_panel_title")}
                    </SurfacePanelTile>
                </SurfacePanelHeader>

                {/* Content */}
                <div className="p-4 flex flex-col gap-3">

                    {/* Appointment ID */}
                    <SurfaceContainerTile>
                        <SufaceContainerTileIcon icon={Hash} />
                        <SurfaceTileContent>
                            <SurfaceTileLabel>{t("appt_id_label")}</SurfaceTileLabel>
                            <SurfaceTileValue className="font-mono">
                                {formatApptId(meetingDetails.apptId)}
                            </SurfaceTileValue>
                        </SurfaceTileContent>
                    </SurfaceContainerTile>

                    {/* Date & Time with Countdown */}
                    <AppointmentScheduleTile />

                    {/* Doctor */}
                    <ParticipantTile
                        label={t("attendee_role_doctor")}
                        participant={doctorParticipant}
                        isYou={optLocalParticipant?.id === doctorParticipant.id}
                        youLabel={t("participant_badge_you")}
                    />

                    {/* Patient */}
                    <ParticipantTile
                        label={t("attendee_role_patient")}
                        participant={patientParticipant}
                        isYou={optLocalParticipant?.id === patientParticipant.id}
                        youLabel={t("participant_badge_you")}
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
                                buttonLabel = t("join_meeting_btn");
                            }
                            else {
                                buttonLabel = t("get_ready_btn");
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
        </MeetingScrollablePageContent>
    );
}
//#endregion


//#region AppointmentScheduleTile
function AppointmentScheduleTile() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const startsAt = meetingStore.meetingDetails.startsAt;
    const { formattedDate, formattedTime } = formatApptDateTime(startsAt);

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
                            <SurfaceTileLabel>{t("appt_schedule_label")}</SurfaceTileLabel>
                            <SurfaceTileValue>{formattedDate}, {formattedTime}</SurfaceTileValue>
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
    if (isEnded) return t("countdown_ended");
    if (isPast) return t("countdown_in_progress");
    const parts: string[] = [];
    if (days > 0) parts.push(t("countdown_days_plural", { count: days }));
    if (hours > 0) parts.push(t("countdown_hours_plural", { count: hours }));
    if (minutes > 0) parts.push(t("countdown_minutes_plural", { count: minutes }));
    parts.push(t("countdown_seconds_plural", { count: seconds }));
    return `${t("countdown_starts_in")} ${parts.join(" ")}`;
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
                            {t("guest_name_label")}
                            <FieldReqMark />
                            <Badge className="ml-2 bg-primary-500/20 text-primary-400 border-primary-500/20">{t(getBadgeKeyForRole(meetingStore.meetingDetails.attendeeRole))}</Badge>
                        </FieldLabel>
                        <Input
                            id="guest-name-input"
                            type="text"
                            inputFormatters={[personNameFormatter()]}
                            placeholder={t("guest_name_placeholder")}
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
