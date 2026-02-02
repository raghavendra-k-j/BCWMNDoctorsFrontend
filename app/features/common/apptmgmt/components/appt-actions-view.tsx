import type { ApptCancellationInfo } from "@/domain/appt/models/appt-cancellation-info";
import { type ApptMeetingDetails } from "@/domain/appt/models/appt-meeting-details";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { getMeetingParticipantForUserType, isCancellableInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { joinMeetingFullURL, joinMeetingInNewTab } from "@/features/meeting/utils";
import { canCancelAppt, canRescheduleAppt } from "@/features/shared/permissions";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { ButtonGroup } from "@/ui/components/button-group/button-group";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import type { TFunction } from "i18next";
import { CalendarClock, ChevronDown, Copy, ExternalLink, FileText, Info, type LucideIcon, MapPin, Video, X } from "lucide-react";

interface ApptActionsViewProps {
    status: ApptStatus;
    actor: CurrentUser;
    doctorId: string;
    patientId: string;
    meetingDetails: ApptMeetingDetails | null;
    consultationMode: ConsultationMode;
    visitId: string | null;
    cancellationInfo: ApptCancellationInfo | null;
    onJoinMeetingInApp?: () => void;
    onViewVisit?: () => void;
    onViewCancellation?: () => void;
    onReschedule: () => void;
    onCancel: () => void;
    t: TFunction;
}

/**
 * Displays action buttons for appointment.
 * Join, View Location, View Visit, Copy Link, Reschedule, Cancel
 * Code Review: COMPLETED
 */
export function ApptActionsView({
    status,
    actor,
    doctorId,
    patientId,
    meetingDetails,
    consultationMode,
    visitId,
    cancellationInfo,
    onJoinMeetingInApp,
    onViewVisit,
    onViewCancellation,
    onReschedule,
    onCancel,
    t
}: ApptActionsViewProps) {
    const hasCancelPermission = actor.isStaff ? canCancelAppt((actor as CurrentStaffUser).sessionRole) : true;
    const hasReschedulePermission = actor.isStaff ? canRescheduleAppt((actor as CurrentStaffUser).sessionRole) : true;
    const canReschedule = isReschedulableInThisState(status) && hasReschedulePermission;
    const canCancel = isCancellableInThisState(status) && hasCancelPermission;
    const isDoctor = actor.isStaff && actor.userId === doctorId;
    const isPatient = actor.isPatient && actor.userId === patientId;
    const isApptRelatedUser = isDoctor || isPatient;
    
    // Status Logic
    const showJoinMeeting = isApptRelatedUser && consultationMode.isOnline && status.isConfirmed && !!meetingDetails;
    const showViewLocation = isPatient && consultationMode.isOffline && status.isConfirmed;
    const showViewVisit = !!visitId && status.isCompleted;
    const showViewCancellation = status.isCancelled && !!cancellationInfo;

    let primaryActionConfig: ActionButtonConfig | null = null;

    if (showJoinMeeting) {
        if (!meetingDetails) {
            throw new Error(`Meeting details not found for appointment`);
        }
        const participant = getMeetingParticipantForUserType(meetingDetails.participants, actor.userType);
        
        const handleJoinInNewTab = () => {
            joinMeetingInNewTab(meetingDetails.apptMeetingId, {
                participantId: participant.meetingParticipantId,
                password: participant.password!
            });
        };

        const handleCopyLink = () => {
            const url = joinMeetingFullURL(meetingDetails.apptMeetingId, {
                participantId: participant.meetingParticipantId,
                password: participant.password!
            });
            copyToClipboard(url, { message: t("messages.linkCopied", { ns: apptBaseNamespace }) });
        };

        const canJoinInApp = !!onJoinMeetingInApp;

        primaryActionConfig = {
            label: t("actions.joinMeeting", { ns: apptBaseNamespace }),
            icon: Video,
            onClick: canJoinInApp ? onJoinMeetingInApp! : handleJoinInNewTab,
            options: [
                ...(canJoinInApp ? [{
                    label: t("actions.joinMeetingNewTab", { ns: apptBaseNamespace }),
                    icon: ExternalLink,
                    onClick: handleJoinInNewTab
                }] : []),
                {
                    label: t("actions.copyMeetingLink", { ns: apptBaseNamespace }),
                    icon: Copy,
                    onClick: handleCopyLink
                }
            ]
        };
    } else if (showViewLocation) {
        const handleViewLocation = () => {
            console.log("View Location");
        };

        const handleCopyMapLink = () => {
            console.log("Copy Map Link");
        };

        primaryActionConfig = {
            label: t("actions.viewLocation", { ns: apptBaseNamespace }),
            icon: MapPin,
            onClick: handleViewLocation,
            options: [
                {
                    label: t("actions.copyMapLink", { ns: apptBaseNamespace }),
                    icon: Copy,
                    onClick: handleCopyMapLink
                }
            ]
        };
    } else if (showViewVisit && onViewVisit) {
        primaryActionConfig = {
            label: t("actions.viewVisit", { ns: apptBaseNamespace }),
            icon: FileText,
            onClick: onViewVisit,
            options: []
        };
    } else if (showViewCancellation && onViewCancellation) {
        primaryActionConfig = {
            label: t("actions.viewCancellationDetails", { ns: apptBaseNamespace }),
            icon: Info,
            onClick: onViewCancellation,
            options: []
        };
    }

    return (
        <div className="@container/appt-actions p-4">
            <div className="grid grid-cols-12 gap-3 @2xl/appt-actions:flex @2xl/appt-actions:flex-wrap @2xl/appt-actions:items-center">
                {primaryActionConfig && (
                    <div className="col-span-12">
                        <ActionSplitButton config={primaryActionConfig} />
                    </div>
                )}

                {canReschedule && (
                    <Button
                        variant="secondary"
                        size="lg"
                        className="col-span-12 @md/appt-actions:col-span-6 w-full @2xl/appt-actions:w-auto"
                        onClick={onReschedule}
                    >
                        <CalendarClock className="size-4" />
                        {t("actions.rescheduleAppt", { ns: apptBaseNamespace })}
                    </Button>
                )}

                {canCancel && (
                    <Button
                        variant="secondary"
                        size="lg"
                        className="col-span-12 @md/appt-actions:col-span-6 w-full @2xl/appt-actions:w-auto"
                        onClick={onCancel}
                    >
                        <X className="size-4" />
                        {t("actions.cancelAppt", { ns: apptBaseNamespace })}
                    </Button>
                )}
            </div>
        </div>
    );
}


//#region Action Split Button
interface ActionOption {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
}

interface ActionButtonConfig {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
    options: ActionOption[];
}

/**
 * A split button component that renders a primary action button and an optional dropdown menu.
 * Code Review: COMPLETED
 */
function ActionSplitButton({ config }: { config: ActionButtonConfig }) {
    const { label, icon: Icon, onClick, options } = config;
    const showDropdown = options && options.length > 0;

    if (!showDropdown) {
        return (
            <Button
                variant="default"
                size="lg"
                className="w-full @2xl/appt-actions:w-auto font-bold"
                onClick={onClick}
            >
                <Icon className="size-4" />
                {label}
            </Button>
        );
    }

    return (
        <ButtonGroup className="w-full @2xl/appt-actions:w-auto shadow-sm shrink-0 flex">
            <Button
                variant="default"
                size="lg"
                className="flex-1 font-bold"
                onClick={onClick}
            >
                <Icon className="size-4" />
                {label}
            </Button>
            <ActionPopover
                trigger={
                    <Button
                        variant="default"
                        size="lg"
                        className="px-2"
                    >
                        <ChevronDown className="size-4" />
                    </Button>
                }
                align="end"
            >
                {options.map((option, index) => (
                    <ActionPopoverItem
                        key={index}
                        icon={option.icon}
                        label={option.label}
                        onClick={option.onClick}
                    />
                ))}
            </ActionPopover>
        </ButtonGroup>
    );
}
//#endregion