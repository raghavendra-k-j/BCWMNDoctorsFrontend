import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import React from "react";

interface AppointmentSlotInfoCompactProps {
    date: Date;
    startsAt: Date;
    endsAt: Date;
    trailingActions?: React.ReactNode;
}

export function AppointmentSlotInfoCompact({ date, startsAt: startTime, endsAt: endTime, trailingActions }: AppointmentSlotInfoCompactProps) {
    return (
        <div className="px-4 py-3">
            <div className="flex items-start gap-4">
                <CalendarAvatar
                    date={date}
                    sizeClass="size-12"
                    textSizeClass="text-lg"
                    className="rounded-lg"
                />
                <div className="flex-1">
                    <div className="text-base-m font-medium">
                        {formatDate(date)}
                    </div>
                    <div className="text-sm text-secondary">
                        <span>{formatTime(startTime)}</span>
                        <span> - </span>
                        <span>{formatTime(endTime)}</span>
                    </div>
                </div>
                {trailingActions && (
                    <div className="flex items-center gap-2">
                        {trailingActions}
                    </div>
                )}
            </div>
        </div>
    );
}