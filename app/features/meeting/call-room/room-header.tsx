import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { cn } from "@/ui/utils/cn";
import { Clock, Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";

export function CallRoomHeader({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const t = callRoomStore.t;

    return (
        <header className={cn(
            "flex items-center justify-between px-4 sm:px-6 py-2 h-14 shrink-0",
            "call-room-header-bg",
            className
        )}>
            <div className="flex items-center gap-4">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    whiteLogo={false}
                />
                <div className="h-8 w-px bg-white/10 hidden sm:block" />
                <MeetingInfo />
            </div>
            <div className="flex items-center gap-3">
                {/* Info Button */}
                <Observer>
                    {() => {
                        const isActive = callRoomStore.openedPanel === OpenedCallPanel.INFO;
                        return (
                            <MeetingAction
                                icon={Info}
                                label={t("info_panel_title")}
                                onClick={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                                variant={isActive ? "default-active" : "default"}
                                size="sm"
                            />
                        );
                    }}
                </Observer>
                <MeetingTimer />
            </div>
        </header>
    );
}

function MeetingInfo() {
    const callRoomStore = useCallRoomStore();
    const { apptId } = callRoomStore.meetingDetails;

    return (
        <div className="hidden sm:flex flex-col gap-0.5">
            <span className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Appointment ID
            </span>
            <span className="text-sm font-medium text-white/90 leading-none font-mono">
                #{apptId}
            </span>
        </div>
    );
}

function MeetingTimer() {
    const callRoomStore = useCallRoomStore();

    return (
        <Observer>
            {() => {
                const {
                    isTimeExpired,
                    isTimerWarning,
                    isTimerUrgent,
                    formattedRemainingTime
                } = callRoomStore;

                const timerClasses = cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full border",
                    isTimeExpired && "bg-red-500/20 border-red-500/30",
                    isTimerUrgent && !isTimeExpired && "bg-red-500/20 border-red-500/30",
                    isTimerWarning && "bg-amber-500/20 border-amber-500/30",
                    !isTimerUrgent && !isTimerWarning && !isTimeExpired && "bg-white/10 border-white/10"
                );

                const textClasses = cn(
                    "text-sm font-medium tabular-nums",
                    isTimeExpired && "text-red-400",
                    isTimerUrgent && !isTimeExpired && "text-red-400",
                    isTimerWarning && "text-amber-400",
                    !isTimerUrgent && !isTimerWarning && !isTimeExpired && "text-white/80"
                );

                const iconClasses = cn(
                    "size-4",
                    isTimeExpired && "text-red-400",
                    isTimerUrgent && !isTimeExpired && "text-red-400",
                    isTimerWarning && "text-amber-400",
                    !isTimerUrgent && !isTimerWarning && !isTimeExpired && "text-white/60"
                );

                return (
                    <div className={timerClasses}>
                        <Clock className={iconClasses} />
                        <span className={textClasses}>
                            {formattedRemainingTime}
                        </span>
                    </div>
                );
            }}
        </Observer>
    );
}

