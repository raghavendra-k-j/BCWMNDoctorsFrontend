import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { buildAppointmentDetailsRoute, buildPatientDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { reloadPageWithToast } from "@/features/shared/utils/reload-utils";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { TooltipView } from "@/ui/components/tooltip";
import { MeetingButton } from "./button";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { ExternalLink, RotateCw } from "lucide-react";
import type { MeetingStore } from "../store";
import { formatApptDateTimeRange } from "../ui-utils";
import { MeetingViewMode } from "../models";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { InAppMeetingStore } from "../in-app";

//#region Reusable Components

/**
 * Vertical divider line used to separate different sections within the app bar.
 */
export function AppBarDivider({ className }: { className?: string }) {
    return <div className={cn("h-10 w-px bg-(--meeting-appbar-border)", className)} />;
}

/**
 * Display tile for simple text-based status information components.
 * Used for displaying details such as Appointment ID, Date, and Time.
 */
export function AppBarInfoTile({
    label,
    value,
    valueClassName,
    className,
    labelClassName
}: {
    label: string;
    value: string;
    valueClassName?: string;
    className?: string;
    labelClassName?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold", labelClassName)}>
                {label}
            </div>
            <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none", valueClassName)}>
                {value}
            </div>
        </div>
    );
}

/**
 * Rich tile for displaying a meeting participant's details.
 */
export function AppBarParticipantTile({
    label,
    hashedId,
    participant,
    tileDataClassName,
    className,
    labelClassName,
    valueClassName
}: {
    label: string;
    hashedId?: string;
    participant: { id: string; name: string; profilePictureUrl?: string | null };
    tileDataClassName: string;
    className?: string;
    labelClassName?: string;
    valueClassName?: string;
}) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-8"
                className="rounded-lg shrink-0"
                textSizeClass="text-[10px]"
            />
            <div className={cn("flex flex-col gap-0.5 min-w-0", tileDataClassName)}>
                <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold", labelClassName)}>
                    {label}{hashedId ? ` | ${hashedId}` : ""}
                </div>
                <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none truncate", valueClassName)}>
                    {participant.name}
                </div>
            </div>
        </div>
    );
}

/**
 * Clickable participant tile with external link icon for navigation.
 * Only shown for doctor/host participant type.
 * Clicking navigates to the appropriate details page based on view mode.
 */
export function AppBarParticipantLinkTile({
    label,
    hashedId,
    participant,
    tileDataClassName,
    className,
    labelClassName,
    valueClassName,
    viewMode,
    navigateToUrl,
    targetUrl
}: {
    label: string;
    hashedId?: string;
    participant: { id: string; name: string; profilePictureUrl?: string | null };
    tileDataClassName: string;
    className?: string;
    labelClassName?: string;
    valueClassName?: string;
    viewMode: MeetingViewMode;
    navigateToUrl: (url: string) => void;
    targetUrl: string;
}) {
    const handleClick = () => {
        navigateToUrl(targetUrl);
    };

    return (
        <button
            onClick={handleClick}
            className={cn(
                "flex items-center gap-2 group transition-colors hover:bg-(--meeting-hover) rounded-lg px-1.5 -mx-1.5 py-0.5 cursor-pointer",
                className
            )}
            type="button"
        >
            <Avatar
                id={participant.id}
                name={participant.name}
                imageUrl={serverFileUrlSafe(participant.profilePictureUrl)}
                sizeClass="size-8"
                className="rounded-lg shrink-0"
                textSizeClass="text-[10px]"
            />
            <div className={cn("flex flex-col gap-0.5 min-w-0", tileDataClassName)}>
                <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold flex items-center gap-1", labelClassName)}>
                    {label}{hashedId ? ` | ${hashedId}` : ""}
                    <ExternalLink className="size-3 opacity-0 group-hover:opacity-70 transition-opacity" />
                </div>
                <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none truncate", valueClassName)}>
                    {participant.name}
                </div>
            </div>
        </button>
    );
}

/**
 * Clickable info tile with external link icon for navigation.
 * Only shown for doctor/host participant type.
 * Clicking navigates to the appropriate details page based on view mode.
 */
export function AppBarInfoLinkTile({
    label,
    value,
    valueClassName,
    className,
    labelClassName,
    viewMode,
    navigateToUrl,
    targetUrl
}: {
    label: string;
    value: string;
    valueClassName?: string;
    className?: string;
    labelClassName?: string;
    viewMode: MeetingViewMode;
    navigateToUrl: (url: string) => void;
    targetUrl: string;
}) {
    const handleClick = () => {
        navigateToUrl(targetUrl);
    };

    return (
        <button
            onClick={handleClick}
            className={cn(
                "flex flex-col gap-0.5 group transition-colors hover:bg-(--meeting-hover) rounded-lg px-1.5 -mx-1.5 py-0.5 cursor-pointer",
                className
            )}
            type="button"
        >
            <div className={cn("text-[10px] uppercase tracking-wider text-(--meeting-text-secondary) font-semibold flex items-center gap-1", labelClassName)}>
                {label}
                <ExternalLink className="size-3 opacity-0 group-hover:opacity-70 transition-opacity" />
            </div>
            <div className={cn("text-xs font-medium text-(--meeting-text-default) leading-none", valueClassName)}>
                {value}
            </div>
        </button>
    );
}

//#endregion

//#region Meeting Info AppBar

interface MeetingInfoAppBarProps {
    meetingStore: MeetingStore;
    t: TFunction;
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    className?: string;
    inAppStore?: InAppMeetingStore | null;
}

/**
 * A reusable app bar that displays meeting information (doctor, patient, appointment details).
 * Used in pre-call device setup phase and post-call views.
 */
export function MeetingInfoAppBar({ meetingStore, t, leading, trailing, className, inAppStore }: MeetingInfoAppBarProps) {
    const { meetingDetails, doctorParticipant, patientParticipant, viewMode } = meetingStore;
    const navigate = useNavigate();

    const isDoctor = meetingStore.localParticipant?.role === AttendeeRole.DOCTOR;
    const apptDateText = formatApptDateTimeRange(meetingDetails.startsAt, meetingDetails.endsAt, isDoctor);

    const doctorHashedId = formatHashedId(meetingDetails.doctorInfo.doctorId);
    const patientHashedId = formatHashedId(meetingDetails.patientInfo.patientId);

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
                {leading || (
                    <BrandLogo
                        imageClassName="h-10"
                        showImage={true}
                        hideText={true}
                        inverted={false}
                    />
                )}
                <AppBarDivider />
                <AppBarParticipantTile
                    label={t("roles.doctor")}
                    hashedId={doctorHashedId}
                    participant={doctorParticipant}
                    tileDataClassName="max-w-[160px]"
                    className="hidden @3xl:flex"
                />
                <AppBarDivider className="hidden @3xl:flex" />
                {/* Patient tile - clickable for doctor/host */}
                {isDoctor ? (
                    <AppBarParticipantLinkTile
                        label={t("roles.patient")}
                        hashedId={patientHashedId}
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
                        hashedId={patientHashedId}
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
                {/* <AppBarDivider className="hidden @7xl:flex" />
                <AppBarInfoTile
                    label={t("labels.apptDateTime")}
                    value={apptDateText}
                    className="hidden @7xl:flex"
                /> */}
            </div>

            {/* Trailing Content */}
            {trailing && (
                <div className="flex gap-4 items-center">
                    {trailing}
                </div>
            )}
        </header>
    );
}

//#endregion

//#region Refresh Button

/**
 * Mobile-only refresh button for meeting pages.
 * Shows a refresh icon with tooltip, only visible on mobile screens.
 * Simply shows a toast and reloads the page.
 *
 * For call room usage with confirmation, wrap this with confirmation logic.
 */
export function MeetingRefreshButton({
    t,
    onClick,
}: {
    t: TFunction;
    onClick?: () => void;
}) {
    const handleReload = () => {
        if (onClick) {
            onClick();
        } else {
            // Default behavior: show toast and reload
            reloadPageWithToast(t);
        }
    };

    return (
        <TooltipView
            content={t("actions.reloadPage", { ns: "base" })}
            trigger={
                <MeetingButton
                    className="flex lg:hidden"
                    variant="ghost"
                    size="icon"
                    onClick={handleReload}
                >
                    <RotateCw className="size-4" />
                </MeetingButton>
            }
        />
    );
}

//#endregion
