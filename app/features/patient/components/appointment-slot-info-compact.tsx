import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import React from "react";

interface AppointmentSlotInfoCompactProps {
    startsAt: Date;
    endsAt: Date;
    trailingActions?: React.ReactNode;
}

export function AppointmentSlotInfoCompact({ startsAt, endsAt, trailingActions }: AppointmentSlotInfoCompactProps) {
    return (
        <div className="px-4 py-3">
            <div className="flex items-start gap-4">
                <CalendarAvatar
                    date={startsAt}
                    sizeClass="size-12"
                    textSizeClass="text-lg"
                    className="rounded-lg"
                />
                <div className="flex-1">
                    <div className="text-base-m font-medium">
                        {formatDate(startsAt)}
                    </div>
                    <div className="text-sm text-secondary">
                        <span>{formatTime(startsAt)}</span>
                        <span> - </span>
                        <span>{formatTime(endsAt)}</span>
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
