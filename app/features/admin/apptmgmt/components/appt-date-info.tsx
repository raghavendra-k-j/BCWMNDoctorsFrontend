import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { differenceInMinutes } from "date-fns";
import React from "react";

interface ApptDateInfoProps {
    startsAt: Date;
    endsAt: Date;
    label: string;
    trailing?: React.ReactNode;
}

export function ApptDateInfo({
    startsAt,
    endsAt,
    label,
    trailing,
}: ApptDateInfoProps) {
    const durationMins = differenceInMinutes(endsAt, startsAt);

    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <CalendarAvatar
                date={startsAt}
                sizeClass="size-14"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="text-xs text-secondary uppercase tracking-wide mb-0.5">
                    {label}
                </div>
                <div className="text-base-m font-semibold">
                    {formatDate(startsAt)}
                </div>
                <div className="text-sm text-secondary">
                    <span>{formatTime(startsAt)}</span>
                    <span> - </span>
                    <span>{formatTime(endsAt)}</span>
                    <span className="ml-1">({durationMins} mins)</span>
                </div>
            </div>
            {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
    );
}
