import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { baseNamespace } from "@/i18n/namespaces";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { buildAppointmentDetailsRoute, buildPatientDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { reloadPageWithToast } from "@/features/shared/utils/reload-utils";
import { cn } from "@/ui/utils/cn";
import { Info, RotateCw } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { MeetingAction } from "../components/action-button";
import { AppBarDivider, AppBarInfoLinkTile, AppBarInfoTile, AppBarParticipantLinkTile, AppBarParticipantTile } from "../components/appbar-components";
import { showRefreshConfirmationToast } from "../components/toast";
import { MeetingViewMode } from "../models";
import { formatApptDateTimeRange } from "../ui-utils";
import { useOptionalInAppMeetingStore } from "../in-app";
import { MeetingTimer } from "./meeting-timer";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";

/**
 * Main appbar for the call room interface.
 * Code Review: COMPLETED
 */
export function CallRoomAppBar({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const navigate = useNavigate();
    const inAppStore = useOptionalInAppMeetingStore();
    const { t } = callRoomStore;
    const { t: tBase } = useTranslation(baseNamespace);
    const { meetingDetails, meetingStore } = callRoomStore;
    const { doctorParticipant, patientParticipant, viewMode } = meetingStore;

    const isDoctor = callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
    const apptDateText = formatApptDateTimeRange(meetingDetails.startsAt, meetingDetails.endsAt, isDoctor);

    // Navigation handler that handles in-app vs new-tab navigation
    // For in-app view: minimize first (if not already minimized), then navigate
    const handleNavigation = useCallback((url: string) => {
        if (viewMode === MeetingViewMode.IN_APP) {
            // Minimize the meeting window if it's maximized
            if (inAppStore && inAppStore.isMaximized) {
                // Check if this is a patient navigation vs appointment navigation
                const isPatientNavigation = url.includes('/patients/');
                if (isPatientNavigation) {
                    inAppStore.setPatientNavigationIntent();
                } else {
                    inAppStore.setNavigationIntent();
                }
                inAppStore.minimize();
            }
            navigate(url);
        } else {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, [viewMode, navigate, inAppStore]);

    return (
        <header className={cn(
            `@container/meeting-appbar meeting-appbar-bg
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            className
        )}>

            {/* Leading Content */}
            <div className="flex items-center gap-4 shrink-0">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    inverted={false}
                />
                <AppBarDivider />
                <AppBarParticipantTile
                    label={t("roles.doctor")}
                    hashedId={formatHashedId(meetingDetails.doctorInfo.doctorId)}
                    participant={doctorParticipant}
                    tileDataClassName="max-w-[160px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                {/* Patient tile - clickable for doctor/host */}
                {isDoctor ? (
                    <AppBarParticipantLinkTile
                        label={t("roles.patient")}
                        hashedId={formatHashedId(meetingDetails.patientInfo.patientId)}
                        participant={patientParticipant}
                        tileDataClassName="max-w-[160px]"
                        className="hidden @3xl:flex"
                        viewMode={viewMode}
                        navigateToUrl={handleNavigation}
                        targetUrl={buildPatientDetailsProfileRoute(meetingDetails.patientInfo.patientId.toString())}
                    />
                ) : (
                    <AppBarParticipantTile
                        label={t("roles.patient")}
                        hashedId={formatHashedId(meetingDetails.patientInfo.patientId)}
                        participant={patientParticipant}
                        tileDataClassName="max-w-[160px]"
                        className="hidden @3xl:flex"
                    />
                )}
                <AppBarDivider className="hidden @3xl:flex" />
                {/* Appointment ID tile - clickable for doctor/host */}
                {isDoctor ? (
                    <AppBarInfoLinkTile
                        label={t("labels.apptId")}
                        value={formatHashedId(meetingDetails.apptId)}
                        valueClassName="font-mono"
                        className="hidden @3xl:flex"
                        viewMode={viewMode}
                        navigateToUrl={handleNavigation}
                        targetUrl={buildAppointmentDetailsRoute(meetingDetails.apptId)}
                    />
                ) : (
                    <AppBarInfoTile
                        label={t("labels.apptId")}
                        value={formatHashedId(meetingDetails.apptId)}
                        valueClassName="font-mono"
                        className="hidden @3xl:flex"
                    />
                )}
                <AppBarDivider className="hidden @3xl:flex" />
                {/* <AppBarInfoTile
                    label={t("labels.apptDateTime")}
                    value={apptDateText}
                    className="hidden @5xl:flex"
                /> */}
            </div>

            {/* Trailing Content */}
            <div className="flex gap-4 items-center">

                {/* Meeting Info Icon */}
                <Observer>
                    {() => (<MeetingAction
                        icon={Info}
                        label={t("labels.meetingInfo")}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                        size="sm"
                        variant={callRoomStore.openedPanel === OpenedCallPanel.INFO ? "default-active" : "default"}
                    />)}
                </Observer>

                {/* Refresh Button (Mobile only) */}
                <div className="flex lg:hidden">
                    <MeetingAction
                        icon={RotateCw}
                        label={tBase("actions.reloadPage")}
                        onClick={() => {
                            const isDoctor = callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
                            showRefreshConfirmationToast(t, isDoctor, () => {
                                reloadPageWithToast(tBase);
                            });
                        }}
                        size="sm"
                        variant="default"
                    />
                </div>

                {/* Timer */}
                <MeetingTimer />
            </div>

        </header>
    );
}