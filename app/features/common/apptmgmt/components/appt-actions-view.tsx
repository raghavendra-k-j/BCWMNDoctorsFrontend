import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import type { TFunction } from "i18next";
import { CalendarClock, ChevronDown, ExternalLink, Video, X } from "lucide-react";
import { ButtonGroup } from "@/ui/components/button-group/button-group";

interface ApptActionsViewProps {
    canJoinMeeting: boolean;
    isPatientView?: boolean;
    onJoinMeetingInApp?: () => void;
    onJoinMeetingInNewTab?: () => void;

    canReschedule: boolean;
    canCancel: boolean;
    onReschedule: () => void;
    onCancel: () => void;
    t: TFunction;
}

/**
 * Displays action buttons for appointment management.
 * Renders buttons for joining meetings, rescheduling, and canceling appointments.
 */
export function ApptActionsView({
    canJoinMeeting,
    isPatientView,
    onJoinMeetingInApp,
    onJoinMeetingInNewTab,
    canReschedule,
    canCancel,
    onReschedule,
    onCancel,
    t
}: ApptActionsViewProps) {
    return (
        <div className="p-4 @container grid grid-cols-1 @md:grid-cols-2 @lg:flex @lg:flex-row gap-2">
            {canJoinMeeting && (
                <JoinMeetingButton
                    isPatientView={isPatientView}
                    onJoinInApp={onJoinMeetingInApp}
                    onJoinInNewTab={onJoinMeetingInNewTab}
                    t={t}
                />
            )}

            {canReschedule && (
                <Button
                    variant="secondary"
                    size="lg"
                    className="w-full @lg:w-auto"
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
                    className="w-full @lg:w-auto"
                    onClick={onCancel}
                >
                    <X className="size-4" />
                    {t("actions.cancelAppt", { ns: apptBaseNamespace })}
                </Button>
            )}
        </div>
    );
}

interface JoinMeetingButtonProps {
    isPatientView?: boolean;
    onJoinInApp?: () => void;
    onJoinInNewTab?: () => void;
    t: TFunction;
}

function JoinMeetingButton({ isPatientView, onJoinInApp, onJoinInNewTab, t }: JoinMeetingButtonProps) {
    // Patient View: Simple button (usually opens in new tab)
    if (isPatientView) {
        return (
            <Button
                variant="default"
                size="lg"
                className="w-full @md:col-span-2 @lg:w-auto font-bold"
                onClick={onJoinInNewTab}
            >
                <Video className="size-4" />
                {t("actions.joinMeeting", { ns: apptBaseNamespace })}
            </Button>
        );
    }

    // Doctor/Staff View: Split button (In App + New Tab)
    return (
        <ButtonGroup className="w-full @md:col-span-2 @lg:w-auto shadow-sm">
            <Button
                variant="default"
                size="lg"
                className="w-full font-bold"
                onClick={onJoinInApp}
            >
                <Video className="size-4" />
                {t("actions.joinMeeting", { ns: apptBaseNamespace })}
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
                <ActionPopoverItem
                    icon={ExternalLink}
                    label={t('actions.joinMeetingNewTab', { ns: apptBaseNamespace })}
                    onClick={onJoinInNewTab}
                />
                <ActionPopoverItem
                    icon={Video}
                    label={t('actions.joinMeeting', { ns: apptBaseNamespace })}
                    onClick={onJoinInApp}
                />
            </ActionPopover>
        </ButtonGroup>
    );
}