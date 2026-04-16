import { type ApptMeetingDetails } from "@/domain/appt/models/appt-meeting-details";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { getMeetingParticipantForUserType, isCancellableInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import type { ApptMeetingPrimaryState } from "@/features/common/apptmgmt/models/appt-meeting-primary-state";
import { joinMeetingFullURL, joinMeetingInNewTab } from "@/features/meeting/utils";
import { canCancelAppt, canCompleteAppt, canRescheduleAppt } from "@/features/shared/permissions";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { ButtonGroup } from "@/ui/components/button-group/button-group";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import type { TFunction } from "i18next";
import { CalendarClock, Check, ChevronDown, Copy, ExternalLink, FileText, type LucideIcon, MapPin, Video, X } from "lucide-react";
import type { ComponentProps } from "react";

interface ApptActionsViewProps {
    status: ApptStatus;
    actor: CurrentUser;
    doctorId: string;
    patientId: string;
    meetingDetails: ApptMeetingDetails | null;
    consultationMode: ConsultationMode;
    hasVisitInfo: boolean;
    isSlotExpired?: boolean;
    isApptExpired?: boolean;
    /** The primary action state for the meeting button ("join" | "maximize" | "inProgress") */
    meetingActionState?: ApptMeetingPrimaryState;
    /** Whether a different meeting is currently open in the in-app store */
    isAnotherMeetingOpenInApp?: boolean;
    /** Handler for the primary meeting action (join or maximize) */
    onMeetingPrimaryAction?: () => void;
    onViewVisit?: () => void;
    onReschedule: () => void;
    onCancel: () => void;
    onComplete?: () => void;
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
    hasVisitInfo,
    isSlotExpired = false,
    isApptExpired = false,
    meetingActionState = "join",
    isAnotherMeetingOpenInApp = false,
    onMeetingPrimaryAction,
    onViewVisit,
    onReschedule,
    onCancel,
    onComplete,
    t
}: ApptActionsViewProps) {
    const hasCancelPermission = actor.isStaff ? canCancelAppt((actor as CurrentStaffUser).sessionRole) : true;
    const hasReschedulePermission = actor.isStaff ? canRescheduleAppt((actor as CurrentStaffUser).sessionRole) : true;
    const hasCompletePermission = actor.isStaff ? canCompleteAppt((actor as CurrentStaffUser).sessionRole) : false;
    const canStaffManageExpiredAppt = isApptExpired && actor.isStaff;

    const canReschedule = !isSlotExpired && isReschedulableInThisState(status) && hasReschedulePermission && (!isApptExpired || canStaffManageExpiredAppt);
    const canCancel = !isSlotExpired && isCancellableInThisState(status) && hasCancelPermission && (!isApptExpired || canStaffManageExpiredAppt);
    const canComplete = !isApptExpired && status.isConfirmed && hasCompletePermission && hasVisitInfo && !!onComplete;

    const isDoctor = actor.isStaff && actor.userId === doctorId;
    const isPatient = actor.isPatient && actor.userId === patientId;
    const isApptRelatedUser = isDoctor || isPatient;

    // Status Logic
    const showJoinMeeting = !isApptExpired && isApptRelatedUser && consultationMode.isOnline && status.isConfirmed && !!meetingDetails;
    const showViewLocation = !isApptExpired && isPatient && consultationMode.isOffline && status.isConfirmed;
    const showViewVisit = !!hasVisitInfo && status.isCompleted && false;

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

        const canUseInAppMeetingAction = !!onMeetingPrimaryAction;
        const primaryLabel =
            meetingActionState === "join"
                ? t("actions.joinMeeting", { ns: apptBaseNamespace })
                : meetingActionState === "inProgress"
                    ? t("labels.inProgress", { ns: apptBaseNamespace })
                    : t("actions.maximizeMeeting", { ns: apptBaseNamespace });
        const shouldShowJoinInNewTab = !canUseInAppMeetingAction
            || (meetingActionState === "join" && !isAnotherMeetingOpenInApp);

        primaryActionConfig = {
            label: primaryLabel,
            icon: Video,
            variant: meetingActionState === "inProgress" ? "success" : "default",
            onClick: canUseInAppMeetingAction ? onMeetingPrimaryAction! : handleJoinInNewTab,
            options: [
                ...(shouldShowJoinInNewTab ? [{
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
    }

    const hasActions = !!primaryActionConfig || canReschedule || canCancel || canComplete;

    if (!hasActions) {
        return null;
    }

    return (
        <div className="@container/appt-actions p-4 border-t border-default">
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

                {canComplete && (
                    <Button
                        variant="secondary"
                        size="lg"
                        className="col-span-12 @md/appt-actions:col-span-6 w-full @2xl/appt-actions:w-auto"
                        onClick={onComplete}
                        disabled={!hasVisitInfo}
                    >
                        <Check className="size-4" />
                        {t("actions.completeAppt", { ns: apptBaseNamespace })}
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
    variant?: ComponentProps<typeof Button>["variant"];
    pulseIcon?: boolean;
    onClick: () => void;
    options: ActionOption[];
}

/**
 * A split button component that renders a primary action button and an optional dropdown menu.
 * Code Review: COMPLETED
 */
function ActionSplitButton({ config }: { config: ActionButtonConfig }) {
    const { label, icon: Icon, onClick, options, variant = "default", pulseIcon = false } = config;
    const showDropdown = options && options.length > 0;

    if (!showDropdown) {
        return (
            <Button
                variant={variant}
                size="lg"
                className="w-full @2xl/appt-actions:w-auto font-bold"
                onClick={onClick}
            >
                <ActionButtonIcon icon={Icon} pulse={pulseIcon} />
                {label}
            </Button>
        );
    }

    return (
        <ButtonGroup className="w-full @2xl/appt-actions:w-auto shadow-sm shrink-0 flex">
            <Button
                variant={variant}
                size="lg"
                className="flex-1 font-bold"
                onClick={onClick}
            >
                <ActionButtonIcon icon={Icon} pulse={pulseIcon} />
                {label}
            </Button>
            <ActionPopover
                trigger={
                    <Button
                        variant={variant}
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

function ActionButtonIcon({
    icon: Icon,
    pulse = false,
}: {
    icon: LucideIcon;
    pulse?: boolean;
}) {
    return (
        <span className="relative inline-flex size-4 items-center justify-center">
            {pulse && (
                <span
                    aria-hidden="true"
                    className="absolute inline-flex size-4 rounded-full bg-current opacity-35 motion-safe:animate-ping motion-reduce:hidden"
                />
            )}
            <Icon className="relative z-10 size-4" />
        </span>
    );
}
//#endregion
