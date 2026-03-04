/**
 * App Bar Meeting Indicator
 * Shows a video icon in the app bar when there's an active meeting or ongoing appointment.
 * Clicking opens a polished popover with appointment details.
 * Each card has "View Appointment" and "Join Meeting" action buttons.
 */

import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { Button } from "@/ui/components/button";
import { ActionPopover } from "@/ui/components/popover";
import { infoToast } from "@/ui/components/toast";
import { cn } from "@/ui/utils/cn";
import { AlertTriangle, Calendar, ExternalLink, Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useNavigate } from "react-router";
import { AppBarButton } from "./appbar-button";
import "./styles.css";

export function AppBarMeetingIndicator() {
    const store = useInAppMeetingStore();
    const navigate = useNavigate();

    const handleNavigateToAppt = (apptId: string) => {
        navigate(`/admin/appointments/${apptId}`);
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
                            <AppBarButton className="relative" aria-label="Meeting notifications">
                                <Video className="size-[var(--icon-size-sm)]" />
                                {/* Pulsing green dot */}
                                <span className="absolute top-1 right-1 flex size-2.5">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                                </span>
                            </AppBarButton>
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
    const label = isActive ? "Open Meeting" : "Ongoing Appointment";
    const description = isActive
        ? "Meeting session was not ended properly"
        : "Appointment is scheduled for now";
    const iconColor = isActive ? "text-warning-500" : "text-success-500";
    const iconBg = isActive ? "bg-warning-50" : "bg-success-50";
    const dotColor = isActive ? "bg-amber-400" : "bg-emerald-400";

    const patientName = appt.patientInfo.name;
    const startTime = appt.slotInfo.startsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const endTime = appt.slotInfo.endsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return (
        <div className="px-4 py-4">
            {/* Top section: icon + info */}
            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className={cn(
                    "flex items-center justify-center size-9 rounded-(--detail-icon-radius) shrink-0 mt-0.5",
                    iconBg
                )}>
                    <Icon className={cn("size-[18px]", iconColor)} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Label with live dot */}
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className={cn("size-1.5 rounded-full shrink-0", dotColor)} />
                        <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                            {label}
                        </span>
                    </div>

                    {/* Patient name */}
                    <span className="text-sm font-semibold text-default block truncate mb-0.5">
                        {patientName}
                    </span>

                    {/* Time */}
                    <span className="text-xs text-secondary">
                        {startTime} – {endTime}
                    </span>

                    {/* Description */}
                    <p className="text-xs text-tertiary mt-1.5 leading-relaxed">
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
                        Join Meeting
                    </Button>
                )}
            </div>
        </div>
    );
}
