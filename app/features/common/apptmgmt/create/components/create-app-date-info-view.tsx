import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { differenceInMinutes } from "date-fns";

interface CreateApptDateInfoViewProps {
    startsAt: Date;
    endsAt: Date;
    label: string;
}

/**
 * Simple date info component for displaying appointment date/time.
 * Shows calendar avatar, formatted date, time range, and duration.
 * Code Review: COMPLETED
 */
export function CreateApptDateInfoView({
    startsAt,
    endsAt,
    label,
}: CreateApptDateInfoViewProps) {
    const durationMins = differenceInMinutes(endsAt, startsAt);

    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <CalendarAvatar
                date={startsAt}
                sizeClass="size-16"
                textSizeClass="text-3xl"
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
        </div>
    );
}
