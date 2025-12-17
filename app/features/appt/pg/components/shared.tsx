import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { Avatar } from "@/ui/components/avatar";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { differenceInMinutes } from "date-fns";

//#region Components
/**
 * Row displaying person information (doctor/patient) with an avatar.
 */
export function PersonInfoRow({
    personId,
    name,
    imageUrl,
    label,
    subtitle,
}: {
    personId: string;
    name: string;
    imageUrl?: string | null;
    label: string;
    subtitle?: string | null;
}) {
    return (
        <div className="pg-info-row">
            <Avatar
                id={personId}
                name={name}
                imageUrl={imageUrl}
                sizeClass="size-12"
                textSizeClass="text-lg"
                className="rounded-xl shrink-0"
            />
            <div className="pg-info-content">
                <p className="pg-info-label">{label}</p>
                <p className="pg-info-value">{name}</p>
                {subtitle && <p className="pg-info-subtext">{subtitle}</p>}
            </div>
        </div>
    );
}

/**
 * Row displaying date and time information with a calendar avatar.
 */
export function DateInfoRow({
    startsAt,
    endsAt,
    label,
}: {
    startsAt: Date;
    endsAt: Date;
    label: string;
}) {
    const durationMins = differenceInMinutes(endsAt, startsAt);

    return (
        <div className="pg-info-row">
            <CalendarAvatar
                date={startsAt}
                sizeClass="size-12"
                textSizeClass="text-lg"
                className="rounded-xl shrink-0"
            />
            <div className="pg-info-content">
                <p className="pg-info-label">{label}</p>
                <p className="pg-info-value">{formatDate(startsAt)}</p>
                <p className="pg-info-subtext">
                    {formatTime(startsAt)} – {formatTime(endsAt)} ({durationMins} mins)
                </p>
            </div>
        </div>
    );
}
//#endregion
