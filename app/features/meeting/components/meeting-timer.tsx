import { cn } from "@/ui/utils/cn";
import { Clock } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export const MeetingTimer = observer(({ className }: { className?: string }) => {
    const store = useMeetingStore();
    const { formattedTime, remainingTime } = store.timerStore;

    // Determine color based on remaining time
    const isUrgent = remainingTime < 300; // Less than 5 minutes
    const isCritical = remainingTime < 60; // Less than 1 minute

    return (
        <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/80 backdrop-blur-sm border border-default shadow-sm transition-colors duration-300",
            isUrgent && "bg-orange-500/10 border-orange-500/20 text-orange-500",
            isCritical && "bg-destructive/10 border-destructive/20 text-destructive animate-pulse",
            className
        )}>
            <Clock className="size-4" />
            <span className="text-sm font-medium font-mono tabular-nums">
                {formattedTime}
            </span>
        </div>
    );
});
