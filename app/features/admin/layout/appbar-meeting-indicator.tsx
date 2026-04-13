/**
 * App Bar Meeting Indicator
 *
 * Displays a video icon with a pulsing green dot in the admin app bar when there are
 * meeting recommendations (active meeting or ongoing appointment). Clicking the icon
 * opens a popover with appointment details and two actions per card:
 * - **View Appointment** — navigates to `/admin/appointments/:apptId`
 * - **Join Meeting** — joins the in-app call room directly via `store.joinMeetingFromAppt()`
 *
 * The indicator automatically hides when all recommendations are filtered out
 * (e.g., the doctor is already in the recommended meeting).
 *
 * A safety-net toast ("You are already in this meeting") handles the brief window
 * between the user clicking "Join" and the next polling cycle filtering it out.
 */

import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { buildAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { AppLayoutIconButton } from "@/features/common/app-layout";
import { Button } from "@/ui/components/button";
import { ActionPopover } from "@/ui/components/popover";
import { infoToast } from "@/ui/components/toast";
import { cn } from "@/ui/utils/cn";
import { AlertTriangle, Calendar, ExternalLink, Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useLocation, useNavigate } from "react-router";

export function AppBarMeetingIndicator() {
    const store = useInAppMeetingStore();
    const navigate = useNavigate();
    const location = useLocation();

    const handleNavigateToAppt = (apptId: string) => {
        const apptPath = buildAppointmentDetailsRoute(apptId);
        if (location.pathname === apptPath) {
            infoToast("You are already viewing this appointment");
            return;
        }
        navigate(apptPath);
    };

    const handleJoinMeeting = (appt: ApptDetails) => {
        // If already in this meeting, show a toast
        if (store.isOpen && appt.meetingDetails?.apptMeetingId === store.joinParams?.meetingLink) {
            infoToast("You are already in this meeting");
            return;
        }
        store.joinMeetingFromAppt(appt);
    };

    return (
        <Observer>
            {() => {
                if (!store.hasAnyRecommendation) return null;

                const count = (store.activeMeetingAppt ? 1 : 0) + (store.ongoingAppt ? 1 : 0);

                return (
                    <ActionPopover
                        trigger={
                            <AppLayoutIconButton className="relative" aria-label="Meeting notifications">
                                <Video className="size-[var(--icon-size-sm)]" />
                                {/* Pulsing green dot */}
                                <span className="absolute top-1 right-1 flex size-2.5">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                                </span>
                            </AppLayoutIconButton>
                        }
                        side="bottom"
                        align="end"
                        sideOffset={4}
                        contentClassName="p-0 w-[400px] rounded-(--popover-border-radius) overflow-hidden shadow-xl"
                    >
                        {/* Header */}
                        <div className="px-4 py-3 bg-primary-50 border-b border-default">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Video className="size-4 text-primary" />
                                    <span className="text-sm font-semibold text-default">Meetings</span>
                                </div>
                                <span className="text-xs font-bold text-primary bg-primary-100 px-2 py-0.5 rounded-(--badge-radius)">
                                    {count}
                                </span>
                            </div>
                        </div>

                        {/* Items */}
                        <div className="flex flex-col">
                            {/* Active Meeting */}
                            {store.activeMeetingAppt && (
                                <RecommendationItem
                                    type="active"
                                    appt={store.activeMeetingAppt}
                                    onViewAppt={handleNavigateToAppt}
                                    onJoinMeeting={handleJoinMeeting}
                                    canJoin={canJoinMeeting(store.activeMeetingAppt)}
                                />
                            )}

                            {/* Divider between items */}
                            {store.activeMeetingAppt && store.ongoingAppt && (
                                <div className="h-px bg-(--color-border-default) mx-4" />
                            )}

                            {/* Ongoing Appointment */}
                            {store.ongoingAppt && (
                                <RecommendationItem
                                    type="ongoing"
                                    appt={store.ongoingAppt}
                                    onViewAppt={handleNavigateToAppt}
                                    onJoinMeeting={handleJoinMeeting}
                                    canJoin={canJoinMeeting(store.ongoingAppt)}
                                />
                            )}
                        </div>
                    </ActionPopover>
                );
            }}
        </Observer>
    );
}


/** Check if the appointment has the required meeting details for direct join */
function canJoinMeeting(appt: ApptDetails): boolean {
    return appt.meetingDetails != null && appt.meetingDetails.participants.length > 0;
}


/** Renders a single recommendation card in the popover */
function RecommendationItem({
    type,
    appt,
    onViewAppt,
    onJoinMeeting,
    canJoin,
}: {
    type: "active" | "ongoing";
    appt: ApptDetails;
    onViewAppt: (apptId: string) => void;
    onJoinMeeting: (appt: ApptDetails) => void;
    canJoin: boolean;
}) {
    const isActive = type === "active";
    const Icon = isActive ? AlertTriangle : Calendar;
    const iconColor = isActive ? "text-warning-500" : "text-success-500";
    const iconBg = isActive ? "bg-warning-50" : "bg-success-50";

    const patientName = appt.patientInfo.name;
    const startTime = appt.slotInfo.startsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const endTime = appt.slotInfo.endsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const timeRange = `${startTime} – ${endTime}`;

    const title = isActive
        ? `Rejoin Meeting with ${patientName}`
        : `Appointment with ${patientName}`;

    const description = isActive
        ? `Your previous session with ${patientName} (${timeRange}) was not closed properly`
        : `Your appointment with ${patientName} is scheduled for ${timeRange}`;

    const joinLabel = isActive ? "Rejoin" : "Join";

    return (
        <div className="px-4 py-4">
            {/* Icon + Title + Description */}
            <div className="flex items-start gap-3">
                <div className={cn(
                    "flex items-center justify-center size-9 rounded-(--detail-icon-radius) shrink-0 mt-0.5",
                    iconBg
                )}>
                    <Icon className={cn("size-[18px]", iconColor)} />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-default leading-snug">
                        {title}
                    </p>
                    <p className="text-xs text-tertiary mt-1 leading-relaxed">
                        {description}
                    </p>
                </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 mt-3 pl-12">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewAppt(appt.apptId)}
                >
                    <ExternalLink />
                    View Appointment
                </Button>

                {canJoin && (
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => onJoinMeeting(appt)}
                    >
                        <Video />
                        {joinLabel}
                    </Button>
                )}
            </div>
        </div>
    );
}
