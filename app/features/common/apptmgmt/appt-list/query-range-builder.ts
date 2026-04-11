import type { DateRange } from "@/core/types/date-range";
import type { TimeValue } from "@/core/utils/date-input-format";
import type { QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { DateFilterType } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";

const MINUTE_IN_MS = 60 * 1000;

/**
 * Canonical appointment-list filter selection used by both admin and patient screens.
 *
 * Request contract summary:
 * - `apptDateFromInclusive` / `apptDateToInclusive` are inclusive calendar-date bounds.
 * - `createdDateFromInclusive` / `createdDateToInclusive` are inclusive calendar-date bounds.
 * - `apptDateTimeFromInclusive` / `createdDateTimeFromInclusive` are inclusive datetime bounds.
 * - `apptDateTimeToExclusive` / `createdDateTimeToExclusive` are exclusive datetime bounds.
 * - The frontend must send either date-only fields or datetime fields per dimension,
 *   never both at the same time.
 * - When time mode is enabled and an end minute is selected, the next minute is sent
 *   so the full selected minute remains included in the backend query.
 * - When time mode is enabled and an end time is left blank, the next day's midnight
 *   is sent so the entire selected end day remains included without fake 23:59:59
 *   sentinels.
 * - Example date-only range: 2026-04-11 to 2026-04-12 includes both selected days.
 * - Example time-enabled range: 2026-04-11 09:00 to 2026-04-11 18:00 is encoded as
 *   `fromInclusive=2026-04-11T09:00` and `toExclusive=2026-04-11T18:01`.
 */
export type QueryRangeInput = {
    startDate?: Date | null;
    endDate?: Date | null;
    useTime: boolean;
    startTime?: TimeValue | null;
    endTime?: TimeValue | null;
};

type ApptDateQueryRange = Pick<QueryApptListReq, "apptDateFromInclusive" | "apptDateToInclusive" | "apptDateTimeFromInclusive" | "apptDateTimeToExclusive">;
type CreatedDateQueryRange = Pick<QueryApptListReq, "createdDateFromInclusive" | "createdDateToInclusive" | "createdDateTimeFromInclusive" | "createdDateTimeToExclusive">;

function startOfLocalDay(date: Date): Date {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
}

function addDays(date: Date, days: number): Date {
    const shifted = new Date(date);
    shifted.setDate(shifted.getDate() + days);
    return shifted;
}

function addMinutes(date: Date, minutes: number): Date {
    return new Date(date.getTime() + minutes * MINUTE_IN_MS);
}

function withMinute(date: Date, time: TimeValue | null | undefined): Date {
    const value = startOfLocalDay(date);
    if (time) {
        value.setHours(time.hours, time.minutes, 0, 0);
    }
    return value;
}

function resolveFromInclusive(date?: Date | null, time?: TimeValue | null): Date | null {
    return date ? withMinute(date, time) : null;
}

function resolveToExclusive(date?: Date | null, time?: TimeValue | null): Date | null {
    if (!date) {
        return null;
    }

    return time
        ? addMinutes(withMinute(date, time), 1)
        : addDays(startOfLocalDay(date), 1);
}

export function buildLocalDateRange(startDate?: Date | null, endDate?: Date | null): DateRange | null {
    if (!startDate && !endDate) {
        return null;
    }

    return {
        startDate: startDate ? startOfLocalDay(startDate) : null,
        endDate: endDate ? startOfLocalDay(endDate) : null,
    };
}

export function buildRangeValidationError({
    startDate,
    endDate,
    useTime,
    startTime,
    endTime,
}: QueryRangeInput): string | null {
    if (!startDate || !endDate) {
        return null;
    }

    const effectiveStart = useTime
        ? resolveFromInclusive(startDate, startTime)
        : startOfLocalDay(startDate);
    const effectiveEndExclusive = useTime
        ? resolveToExclusive(endDate, endTime)
        : addDays(startOfLocalDay(endDate), 1);

    if (effectiveStart && effectiveEndExclusive && effectiveStart >= effectiveEndExclusive) {
        return "Start date cannot be greater than end date";
    }

    return null;
}

export function buildApptDateQueryRange({
    startDate,
    endDate,
    useTime,
    startTime,
    endTime,
}: QueryRangeInput): ApptDateQueryRange {
    if (!useTime) {
        return {
            apptDateFromInclusive: startDate ? startOfLocalDay(startDate) : null,
            apptDateToInclusive: endDate ? startOfLocalDay(endDate) : null,
            apptDateTimeFromInclusive: null,
            apptDateTimeToExclusive: null,
        };
    }

    return {
        apptDateFromInclusive: null,
        apptDateToInclusive: null,
        apptDateTimeFromInclusive: resolveFromInclusive(startDate, startTime),
        apptDateTimeToExclusive: resolveToExclusive(endDate, endTime),
    };
}

export function buildCreatedQueryRange({
    startDate,
    endDate,
    useTime,
    startTime,
    endTime,
}: QueryRangeInput): CreatedDateQueryRange {
    if (!useTime) {
        return {
            createdDateFromInclusive: startDate ? startOfLocalDay(startDate) : null,
            createdDateToInclusive: endDate ? startOfLocalDay(endDate) : null,
            createdDateTimeFromInclusive: null,
            createdDateTimeToExclusive: null,
        };
    }

    return {
        createdDateFromInclusive: null,
        createdDateToInclusive: null,
        createdDateTimeFromInclusive: resolveFromInclusive(startDate, startTime),
        createdDateTimeToExclusive: resolveToExclusive(endDate, endTime),
    };
}

export function getPresetDateRange(type: DateFilterType | null, now: Date = new Date()): DateRange | null {
    const today = startOfLocalDay(now);

    switch (type) {
        case DateFilterType.TODAY:
            return { startDate: today, endDate: today };
        case DateFilterType.UPCOMING:
            return { startDate: addDays(today, 1), endDate: null };
        case DateFilterType.PAST:
            return { startDate: null, endDate: addDays(today, -1) };
        default:
            return null;
    }
}

export function isPresetDateFilter(type: DateFilterType | null): type is DateFilterType.TODAY | DateFilterType.UPCOMING | DateFilterType.PAST {
    return type === DateFilterType.TODAY
        || type === DateFilterType.UPCOMING
        || type === DateFilterType.PAST;
}
