import type { Time } from "@/domain/common/types/time";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { facilityConfig } from "../config/facility-config";

dayjs.extend(customParseFormat);

/**
 * Formats a Date object into a display string using the facility's date format.
 * Returns the formatted date string (e.g., "dd/mm/yyyy").
 */
export function formatDate(date: Date): string {
    return dayjs(date).format(facilityConfig.dateFormat);
}

/**
 * Formats a Date object specifically as "DD/MM/YYYY".
 */
export function formatDateShort(date: Date): string {
    return dayjs(date).format("DD/MM/YYYY");
}

/**
 * Safely formats a Date object, returning null if the input is null or undefined.
 * Uses formatDate internally to apply the facility's configured date format.
 */
export function formatDateSafe(date: Date | null | undefined): string | null {
    if (!date) return null;
    return formatDate(date);
}

/**
 * Formats a Date object into a display string using the facility's date-time format.
 * Returns a combined date and time string (e.g., "dd/mm/yyyy hh:mm A").
 */
export function formatDateTime(date: Date): string {
    return dayjs(date).format(facilityConfig.dateTimeFormat);
}

/**
 * Formats a Date object into a time-only display string using the facility's time format.
 * Returns just the time portion of the date (e.g., "02:30 PM").
 */
export function formatTime(date: Date): string {
    return dayjs(date).format(facilityConfig.timeFormat);
}

/**
 * Formats a start and end Time object pair into a human-readable 12-hour range string.
 * Returns a range like "9:00 AM - 5:00 PM".
 */
export function formatTimeRange(startTime: Time, endTime: Time): string {
    // Convert to 12-hour format with AM/PM
    const formatTime = (time: Time): string => {
        const period = time.hours >= 12 ? 'PM' : 'AM';
        const displayHour = time.hours === 0 ? 12 : time.hours > 12 ? time.hours - 12 : time.hours;
        return `${displayHour}:${time.minutes.toString().padStart(2, '0')} ${period}`;
    };
    const startFormatted = formatTime(startTime);
    const endFormatted = formatTime(endTime);
    return `${startFormatted} - ${endFormatted}`;
}

/**
 * Formats a date range into a compact string, collapsing shared year or month/day components.
 * Uses facility-configured formats for single-day, same-year, and different-year ranges.
 */
export function formatDateRange(startDate: Date, endDate: Date): string {
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    const sameYear = start.year() === end.year();
    const sameMonth = sameYear && start.month() === end.month();
    const sameDay = sameMonth && start.date() === end.date();

    if (sameDay) {
        return start.format(facilityConfig.dateRangeFormat.singleDay);
    }

    if (sameYear) {
        return `${start.format(facilityConfig.dateRangeFormat.sameYearStart)} - ${end.format(facilityConfig.dateRangeFormat.sameYearEnd)}`;
    }

    return `${start.format(facilityConfig.dateRangeFormat.differentYearStart)} - ${end.format(facilityConfig.dateRangeFormat.differentYearEnd)}`;
}

/**
 * Formats a Date object into a full date-time string including seconds and AM/PM.
 * Returns a string in the format "YYYY-MM-DD hh:mm:ss a" (e.g., "2025-03-21 02:30:00 pm").
 */
export function formatFullDateTime(date: Date): string {
    return dayjs(date).format('YYYY-MM-DD hh:mm:ss a');
}

/**
 * Formats a Date as a local-time ISO-8601-like string without timezone info.
 * Example output: "2025-12-14T18:30:00".
 */
export function formatLocalDateTimeIso(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

/**
 * Formats a Date as a local-date ISO-8601-like string without timezone info.
 * Example output: "2025-12-14".
 */
export function formatLocalDateIso(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Formats a Date or date string to ISO format with the time component reset to midnight.
 * Returns a string in the format "YYYY-MM-DDT00:00:00".
 */
export function formatStartOfDayIso(date: Date | string): string {
    return dayjs(date).format("YYYY-MM-DD") + "T00:00:00";
}

/**
 * Formats a Time object as a zero-padded "HH:mm" string.
 * Returns an empty string if the input is null or undefined.
 */
export function formatTimeIso(time: Time | null | undefined): string {
    if (!time) return "";
    const hours = String(time.hours).padStart(2, '0');
    const minutes = String(time.minutes).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * Formats a backend time string (e.g., "14:30" or "14:30:00") into the
 * facility-configured display format (typically 12-hour with AM/PM).
 * Returns "-" when the input is null/undefined/empty.
 * Uses explicit parsing to avoid timezone or date-related side effects.
 */
export function formatTimeFromString(time?: string | null): string {
    if (!time) return "-";
    return dayjs(time, ["HH:mm", "HH:mm:ss"]).format(facilityConfig.timeFormat);
}