//Code Review: Partially Completed
import { AttendeeRole, PresenceLocation } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { buildAppointmentDetailsRoute, buildPatientDetailsProfileRoute } from "@/features/shared/routes/admin-routes";

import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { Calendar, ExternalLink, Hash } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MeetingPageContent } from "../components/page-components";
import { MeetingViewMode } from "../models";
import { useOptionalInAppMeetingStore } from "../in-app";
import type { LocalParticipant } from "../models";
import { formatScheduleForHost, formatScheduleForParticipant } from "../ui-utils";
import { JoinMeetingButton, SufaceContainerTileIcon, SurfaceContainerTile, SurfacePanel, SurfacePanelHeader, SurfacePanelTile, SurfaceTileContent, SurfaceTileLabel, SurfaceTileValue } from "./shared-components";
import { usePreCallStore } from "./store";

//#region AppointmentDetailsPhase
export function AppointmentDetailsPhase() {
    const { t } = usePreCallStore();
    return (
        <MeetingPageContent scrollable className="px-4 sm:px-6 py-6 sm:py-8">
            <SurfacePanel className="mx-auto w-full max-w-lg">
                <SurfacePanelHeader>
                    <SurfacePanelTile>
                        {t("labels.meetingDetails")}
                    </SurfacePanelTile>
                </SurfacePanelHeader>
                <div className="p-4 flex flex-col gap-3">
                    <ApptIdTile />
                    <AppointmentScheduleTile />
                    <ParticipantList />
                </div>
                <MeetingActions />
            </SurfacePanel>
        </MeetingPageContent>
    );
}

//#region Sub Components: Info Tiles
function ApptIdTile() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const { meetingDetails, localParticipant, viewMode } = preCallStore.meetingStore;
    const navigate = useNavigate();
    const inAppStore = useOptionalInAppMeetingStore();

    const isDoctor = localParticipant.role === AttendeeRole.DOCTOR;

    // Navigation handler that handles in-app vs new-tab navigation
    const handleNavigation = useCallback((url: string) => {
        if (viewMode === MeetingViewMode.IN_APP) {
            // Minimize the meeting window if it's maximized
            if (inAppStore && inAppStore.isMaximized) {
                // Appointment ID navigation - use setNavigationIntent (preserves auto-navigate for later)
                inAppStore.setNavigationIntent();
                inAppStore.minimize();
            }
            navigate(url);
        } else {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, [viewMode, navigate, inAppStore]);

    const targetUrl = buildAppointmentDetailsRoute(meetingDetails.apptId);

    const tileContent = (
        <>
            <SufaceContainerTileIcon icon={Hash} />
            <SurfaceTileContent>
                <div className="flex items-center gap-1">
                    <SurfaceTileLabel>{t("labels.apptId")}</SurfaceTileLabel>
                    <ExternalLink className="size-3 opacity-0 group-hover:opacity-70 transition-opacity" />
                </div>
                <SurfaceTileValue className="font-mono">
                    {formatHashedId(meetingDetails.apptId)}
                </SurfaceTileValue>
            </SurfaceTileContent>
        </>
    );

    if (isDoctor) {
        return (
            <SurfaceContainerTile
                onClick={() => handleNavigation(targetUrl)}
                className="group"
            >
                {tileContent}
            </SurfaceContainerTile>
        );
    }

    return <SurfaceContainerTile>{tileContent}</SurfaceContainerTile>;
}

/**
 * Displays the meeting schedule (date/time) with live status indicator.
 * Two states: Default (show date/time) or Live Now (green styling with "Live Now" text).
 */
function AppointmentScheduleTile() {
    const preCallStore = usePreCallStore();
    const meetingStore = preCallStore.meetingStore;
    const { t } = preCallStore;
    const { startsAt, endsAt } = meetingStore.meetingDetails;

    // Check if local participant is host
    const localParticipant = meetingStore.localParticipant;
    const isHost = localParticipant.role === AttendeeRole.DOCTOR;

    // Get formatted schedule based on role
    const { dateText, timeText } = isHost
        ? formatScheduleForHost(startsAt, endsAt)
        : formatScheduleForParticipant(startsAt);

    return (
        <Observer>
            {() => {
                const isLiveNow = preCallStore.heartbeatStore.isLiveNow;
                const containerClass = isLiveNow 
                    ? "bg-emerald-500/20 border border-emerald-500/40 animate-pulse"
                    : "";
                const iconBgClass = isLiveNow ? "bg-emerald-500/30" : undefined;
                const iconColorClass = isLiveNow ? "text-emerald-400" : undefined;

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
                            {isLiveNow && (
                                <span className="text-sm font-medium text-emerald-400">
                                    {t("countdown.inProgress")}
                                </span>
                            )}
                        </SurfaceTileContent>
                    </SurfaceContainerTile>
                );
            }}
        </Observer>
    );
}
//#endregion


//#region Sub Components: Participants
function ParticipantList() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const { meetingDetails, doctorParticipant, patientParticipant, localParticipant } = preCallStore.meetingStore;
    
    // Collect guests and sort so that if "You" are a guest, you come first among guests
    const guests = (meetingDetails.guests).map(g => ({
        id: g.meetingParticipantId,
        name: g.name,
        profilePictureUrl: null,
        role: AttendeeRole.GUEST
    })).sort((a, b) => {
        if (a.id === localParticipant.id) return -1;
        if (b.id === localParticipant.id) return 1;
        return 0;
    });

    // Final display order: Doctor -> Patient -> Sorted Guests
    const participants: LocalParticipant[] = [
        doctorParticipant,
        patientParticipant,
        ...guests
    ];

    return (
        <div className="flex flex-col gap-3">
            {participants.map(p => {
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
            })}
        </div>
    );
}

/**
 * Renders a participant's details including their avatar, name, and role label.
 * Optionally displays a "You" badge and presence indicator if the participant is online.
 * For doctors viewing the patient, the tile is clickable and navigates to patient details.
 */
function ParticipantTile({ label, participant, isYou, youLabel, presence }: {
    label: string;
    participant: LocalParticipant;
    isYou?: boolean;
    youLabel?: string;
    presence?: PresenceLocation;
}) {
    const preCallStore = usePreCallStore();
    const { localParticipant, viewMode, meetingDetails } = preCallStore.meetingStore;
    const navigate = useNavigate();
    const inAppStore = useOptionalInAppMeetingStore();

    const isDoctor = localParticipant.role === AttendeeRole.DOCTOR;
    const isPatient = participant.role === AttendeeRole.PATIENT;
    const showLink = isDoctor && isPatient && !isYou;

    // Navigation handler that handles in-app vs new-tab navigation
    const handleNavigation = useCallback((url: string) => {
        if (viewMode === MeetingViewMode.IN_APP) {
            // Minimize the meeting window if it's maximized
            if (inAppStore && inAppStore.isMaximized) {
                // Patient navigation - use setPatientNavigationIntent (prevents future auto-navigate)
                inAppStore.setPatientNavigationIntent();
                inAppStore.minimize();
            }
            navigate(url);
        } else {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, [viewMode, navigate, inAppStore]);

    const targetUrl = buildPatientDetailsProfileRoute(meetingDetails.patientInfo.patientId.toString());

    const tileContent = (
        <>
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-10"
                className="rounded-xl"
                textSizeClass="text-base"
            />
            <SurfaceTileContent>
                <div className="flex items-center gap-2">
                    <SurfaceTileLabel>{label}</SurfaceTileLabel>
                    {showLink && <ExternalLink className="size-3 opacity-0 group-hover:opacity-70 transition-opacity" />}
                    {!isYou && presence && <ParticipantStatusBadge presence={presence} />}
                </div>
                <div className="flex items-center gap-2">
                    <SurfaceTileValue>{participant.name}</SurfaceTileValue>
                    {isYou && youLabel && (
                        <Badge className="bg-primary-500/20 text-primary-400 border-primary-500/20">{youLabel}</Badge>
                    )}
                </div>
            </SurfaceTileContent>
        </>
    );

    return (
        <SurfaceContainerTile
            onClick={showLink ? () => handleNavigation(targetUrl) : undefined}
            className={showLink ? "group" : undefined}
        >
            {tileContent}
        </SurfaceContainerTile>
    );
}
//#endregion


//#region Sub Components: Actions
function MeetingActions() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (
        <div className="p-4 border-t border-(--meeting-border-default)">
            <Observer>
                {() => {
                    const isLiveNow = preCallStore.heartbeatStore.isLiveNow;
                    const canJoin = preCallStore.canJoinMeeting;
                    const buttonLabel = isLiveNow
                        ? t("actions.joinMeeting")
                        : t("actions.getReady");
                    return (
                        <>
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
    );
}
//#endregion


export function ParticipantStatusBadge({ presence }: { presence: PresenceLocation }) {
    if (presence === PresenceLocation.OFFLINE) return null;
    const isLive = presence === PresenceLocation.IN_CALL;
    const label = isLive ? "JOINED" : "IN MEETING PAGE";
    const badgeClass = isLive 
        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
        : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    return (
        <Badge className={cn("text-[10px] px-1.5 py-0.5 h-auto font-bold border", badgeClass)}>
            {label}
        </Badge>
    );
}