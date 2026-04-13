import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { useOptMeetingStore } from "@/features/meeting/context";
import { buildPatientDetailsProfileRoute } from "@/features/shared/routes/admin-routes";
import { meetingNamespace } from "@/i18n/namespaces";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import { GripHorizontal, Maximize2, Minimize2, PhoneOff, X } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { createUserExitRequest } from "../call-room/call-exit-request-factory";
import { CallExitSource, InAppClosePolicy } from "../call-room/models";
import { requestConfirmedInAppExit } from "../call-room/request-confirmed-in-app-exit";
import { useOptionalCallRoomStore } from "../call-room/store";
import { useOptionalInAppMeetingStore } from "../in-app";
import { showEndCallConfirmationToast } from "./toast";

interface WindowControlButtonProps {
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
    isMaximized: boolean;
    icon?: React.ReactNode;
    tooltip?: string;
}

function WindowControlButton({ onClick, children, className, isMaximized, icon, tooltip }: WindowControlButtonProps) {
    const buttonElement = (
        <button
            onClick={onClick}
            className={cn(
                "group font-medium border border-(--meeting-border-default) bg-(--meeting-surface) hover:bg-(--meeting-hover) text-(--meeting-text-secondary) hover:text-(--meeting-text-primary) transition-colors cursor-pointer shadow-sm",
                isMaximized ? "px-3 py-1.5 text-xs rounded-md" : "p-1.5 rounded-md",
                className
            )}
        >
            {isMaximized ? children : icon}
        </button>
    );

    if (isMaximized || !tooltip) {
        return buttonElement;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {buttonElement}
            </TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
    );
}

/**
 * Drag handle for the floating in-app meeting window.
 * Shows window controls (minimize/maximize, close) and provides drag functionality.
 * When maximized, dragging is disabled and a tooltip indicates to minimize first.
 */
export const DragHandle = observer(function DragHandle() {
    const inAppStore = useOptionalInAppMeetingStore();
    const meetingStore = useOptMeetingStore();
    const callRoomStore = useOptionalCallRoomStore();
    const navigate = useNavigate();
    const { t } = useTranslation([meetingNamespace]);
    
    // Determine the tooltip for the grip icon based on maximized state
    const isMaximized = inAppStore?.isMaximized ?? false;
    const isInCall = !!callRoomStore;
    const gripTooltip = isMaximized 
        ? t("window.minimizeToMove") 
        : t("window.move");
    
    // Handle click on grip area when maximized - auto-minimize to allow moving
    const handleGripClick = () => {
        if (isMaximized && inAppStore) {
            inAppStore.minimize();
        }
    };

    const requestWindowExit = async () => {
        if (!callRoomStore || !inAppStore) return;

        await callRoomStore.requestCallExit(
            createUserExitRequest({
                source: CallExitSource.IN_APP_WINDOW_CONTROL,
                shouldEndMeeting: callRoomStore.participantStore.isCurrentParticipantDoctor,
                closePolicy: inAppStore.isMinimized ? InAppClosePolicy.IF_MINIMIZED : InAppClosePolicy.NEVER,
            })
        );
    };

    // Auto-navigate doctor to patient profile on first minimize
    // Skip if minimize was triggered by user's explicit navigation click (hasNavigationIntent)
    useEffect(() => {
        if (
            inAppStore?.isMinimized &&
            !inAppStore.hasNavigatedToPatientProfile &&
            !inAppStore.hasNavigationIntent &&
            meetingStore?.localParticipant?.role === AttendeeRole.DOCTOR
        ) {
            const patientId = meetingStore.meetingDetails?.patientInfo?.patientId;
            if (patientId) {
                navigate(buildPatientDetailsProfileRoute(patientId.toString()));
                inAppStore.markNavigatedToPatientProfile();
            }
        }
    }, [inAppStore, meetingStore, navigate, inAppStore?.isMinimized, inAppStore?.hasNavigatedToPatientProfile, inAppStore?.hasNavigationIntent]);

    return (
        <div 
            className={cn(
                "floating-window-drag-handle relative flex items-center justify-center shrink-0 h-11 bg-(--meeting-bg) hover:bg-(--meeting-surface) transition-colors border-b border-(--meeting-border-default)",
                isMaximized ? "cursor-default" : "cursor-move"
            )}
        >
            {/* Center grip icon - clickable when maximized to auto-minimize */}
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        onClick={handleGripClick}
                        className={cn(
                            "flex items-center justify-center",
                            isMaximized ? "cursor-pointer hover:text-(--meeting-text-secondary)" : "cursor-move"
                        )}
                        type="button"
                    >
                        <GripHorizontal className="size-4 text-(--meeting-text-tertiary)" />
                    </button>
                </TooltipTrigger>
                <TooltipContent>{gripTooltip}</TooltipContent>
            </Tooltip>
            
            {/* Window controls positioned on the right */}
            {inAppStore && (
                <div className="absolute right-2 flex items-center gap-2 pointer-events-auto">
                    <WindowControlButton
                        onClick={() => inAppStore.toggleMaximize()}
                        isMaximized={inAppStore.isMaximized}
                        icon={inAppStore.isMaximized ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
                        tooltip={inAppStore.isMaximized ? t("window.minimize") : t("window.maximize")}
                    >
                        {inAppStore.isMaximized ? t("window.minimize") : t("window.maximize")}
                    </WindowControlButton>

                    {/* End call/close button - shown in both minimized and maximized */}
                    <WindowControlButton
                        onClick={() => {
                            if (!inAppStore) {
                                return;
                            }

                            if (isInCall) {
                                if (callRoomStore?.participantStore.isCurrentParticipantDoctor) {
                                    requestConfirmedInAppExit({
                                        t,
                                        inAppStore,
                                        callRoomStore,
                                        source: CallExitSource.IN_APP_WINDOW_CONTROL,
                                        closeWindowAfterConfirm: true,
                                    });
                                } else if (!inAppStore.isMaximized) {
                                    // In active call
                                    // Minimized - show confirmation toast
                                    inAppStore.setEndCallToastActive(true);
                                    showEndCallConfirmationToast(t, async () => {
                                        await requestWindowExit();
                                        inAppStore.close();
                                    });
                                } else {
                                    // Already maximized - end directly (no toast needed)
                                    void requestWindowExit();
                                    inAppStore.close();
                                }
                            } else {
                                // Pre-call or post-call - just close without confirmation
                                inAppStore.close();
                            }
                        }}
                        isMaximized={inAppStore.isMaximized}
                        icon={isInCall ? <PhoneOff className="size-3.5" /> : <X className="size-3.5" />}
                        tooltip={isInCall ? t("footer.endCall") : t("window.close")}
                        className={isInCall
                            ? "bg-(--meeting-action-btn-destructive-soft-bg) border-(--meeting-action-btn-destructive-soft-text) text-(--meeting-action-btn-destructive-soft-text) hover:bg-(--meeting-action-btn-destructive-soft-bg-hover)"
                            : "hover:bg-(--meeting-action-btn-destructive-soft-bg-hover) hover:border-[var(--meeting-action-btn-destructive-soft-text)] hover:text-(--meeting-action-btn-destructive-soft-text)"
                        }
                    >
                        {inAppStore.isMaximized && (isInCall ? t("footer.endCall") : t("window.close"))}
                    </WindowControlButton>
                </div>
            )}
        </div>
    );
});
