import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallRoomStore } from "./store";

import { AttendeeRole } from "@/domain/appt/models/meeting-details";

/**
 * MeetingTimer displays the elapsed meeting time.
 *
 * Features:
 * - Shows elapsed duration since session start
 * - Changes to red gradient when scheduled time is exceeded
 * - Hover tooltip shows scheduling details
 */
export function MeetingTimer() {
    const callRoomStore = useCallRoomStore();
    const timerStore = callRoomStore.timerStore;
    const isDoctor = callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;

    return (
        <Observer>
            {() => {
                const {
                    isSessionPending,
                    isOvertime,
                    formattedElapsed,
                    formattedScheduledDuration,
                    formattedRemaining,
                    formattedOvertime
                } = timerStore;

                // Styling based on whether appointment time has expired
                const containerStyle = isOvertime
                    ? "bg-gradient-to-r from-rose-500/20 to-red-500/20 border border-rose-500/40 shadow-md animate-overtime-glow"
                    : "bg-slate-800/90 border border-slate-700/50 shadow-sm backdrop-blur-sm";
                const badgeStyle = isOvertime ? "bg-rose-500/30" : "bg-slate-700";
                const iconStyle = isOvertime ? "text-rose-400" : "text-slate-400";
                const textStyle = isOvertime ? "text-rose-300" : "text-slate-200";

                const trigger = (
                    <div className={cn(
                        "flex items-center gap-1.5 rounded-full transition-all duration-300 cursor-pointer",
                        containerStyle
                    )}>
                        <span className={cn(
                            "flex items-center justify-center size-7 ml-0.5 my-0.5 rounded-full transition-colors duration-300",
                            badgeStyle
                        )}>
                            <Clock className={cn("size-3.5", iconStyle)} />
                        </span>
                        <span className={cn(
                            "font-semibold tabular-nums min-w-[5ch] py-1.5 pr-3",
                            textStyle,
                            isSessionPending && "animate-pulse"
                        )}>
                            {isSessionPending ? "--:--" : formattedElapsed}
                        </span>
                    </div>
                );

                return (
                    <TooltipView
                        delayDuration={200}
                        trigger={trigger}
                        content={
                            <TimerDetailsView
                                t={callRoomStore.t}
                                scheduledDuration={formattedScheduledDuration}
                                sessionDuration={formattedElapsed}
                                currentTime={timerStore.formattedCurrentTime}
                                remaining={formattedRemaining}
                                overtime={formattedOvertime}
                                isOvertime={isOvertime}
                            />
                        }
                        contentProps={{
                            side: "bottom",
                            align: "center",
                            variant: "dark",
                            sideOffset: 8,
                            className: "p-0 rounded-lg overflow-hidden border-slate-700"
                        }}
                    />
                );
            }}
        </Observer>
    );
}

/**
 * MiniTimer displays the elapsed time for the mini player.
 */
export function MiniTimer() {
    const callRoomStore = useCallRoomStore();
    const timerStore = callRoomStore.timerStore;

    return (
        <Observer>
            {() => {
                const { isSessionPending, isOvertime, formattedElapsed } = timerStore;

                return (
                    <div className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium shadow-sm transition-all duration-300",
                        isOvertime
                            ? "bg-rose-500/30 backdrop-blur-md border border-rose-500/40 text-rose-300 animate-overtime-glow"
                            : "bg-black/40 backdrop-blur-md border border-white/10 text-white/90",
                        isSessionPending && "animate-pulse"
                    )}>
                        {isSessionPending ? "--:--" : formattedElapsed}
                    </div>
                );
            }}
        </Observer>
    );
}

/**
 * Structured content for the meeting timer tooltip
 */
function TimerDetailsView({
    t,
    scheduledDuration,
    sessionDuration,
    currentTime,
    remaining,
    overtime,
    isOvertime
}: {
    t: TFunction;
    scheduledDuration: string;
    sessionDuration: string;
    currentTime: string;
    remaining: string;
    overtime: string;
    isOvertime: boolean;
}) {
    return (
        <div className="flex flex-col min-w-52 bg-slate-900 overflow-hidden">
            {/* Header: Timing Info | Current Time */}
            <div className="px-3 py-2 bg-slate-800/80 border-b border-slate-700/60 flex items-center justify-between gap-4">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    {t("timer.timingInfo")}
                </span>
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                    {currentTime}
                </span>
            </div>

            {/* 2x2 Grid: Scheduled Duration, Session Duration, Remaining/Overtime */}
            <div className="p-3 grid grid-cols-2 gap-x-6 gap-y-3">
                {/* Scheduled Duration */}
                <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                        {t("timer.scheduledDuration")}
                    </span>
                    <span className="text-sm font-semibold text-slate-200">
                        {scheduledDuration}
                    </span>
                </div>

                {/* Session Duration */}
                <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                        {t("timer.sessionDuration")}
                    </span>
                    <span className="text-sm font-semibold text-slate-200 tabular-nums">
                        {sessionDuration}
                    </span>
                </div>

                {/* Remaining / Overtime */}
                <div className="flex flex-col gap-0.5">
                    <span className={cn(
                        "text-[10px] font-medium uppercase tracking-wider",
                        isOvertime ? "text-rose-400/80" : "text-emerald-400/80"
                    )}>
                        {isOvertime ? t("timer.tooltipOvertime") : t("timer.remaining")}
                    </span>
                    <span className={cn(
                        "text-sm font-semibold tabular-nums",
                        isOvertime ? "text-rose-400" : "text-emerald-400"
                    )}>
                        {isOvertime ? `+${overtime}` : remaining}
                    </span>
                </div>
            </div>
        </div>
    );
}
