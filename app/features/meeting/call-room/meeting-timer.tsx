import { cn } from "@/ui/utils/cn";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { formatApptTime } from "../ui-utils";
import { useCallRoomStore } from "./store";

/**
 * MeetingTimer displays the current time with visual indication
 * when the appointment time has expired.
 *
 * Features:
 * - Updates every second
 * - Changes styling when appointment end time has passed
 * - Shows gradient red styling when expired
 */
export function MeetingTimer() {
    const callRoomStore = useCallRoomStore();
    const { endsAt } = callRoomStore.meetingDetails;

    const [currentTime, setCurrentTime] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const isExpired = currentTime > endsAt;
    const formattedTime = formatApptTime(currentTime);

    // Styling based on whether appointment time has expired
    const containerStyle = isExpired
        ? "bg-gradient-to-r from-rose-500/20 to-red-500/20 border border-rose-500/40 shadow-md"
        : "bg-slate-800/90 border border-slate-700/50 shadow-sm backdrop-blur-sm";
    const badgeStyle = isExpired ? "bg-rose-500/30" : "bg-slate-700";
    const iconStyle = isExpired ? "text-rose-400" : "text-slate-400";
    const textStyle = isExpired ? "text-rose-300" : "text-slate-200";

    return (
        <div className={cn(
            "flex items-center gap-1.5 rounded-full transition-all duration-300",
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
                textStyle
            )}>
                {formattedTime}
            </span>
        </div>
    );
}
