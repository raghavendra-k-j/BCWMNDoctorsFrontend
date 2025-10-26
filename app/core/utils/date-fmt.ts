import { appEnv } from "../config/app-env";
import dayjs from "dayjs";
import type { Time } from "@/domain/common/types/time";

export function formatDate(date: Date): string {
    return dayjs(date).format(appEnv.dateFormat);
}

export function formatDateTime(date: Date): string {
    return dayjs(date).format(appEnv.dateTimeFormat);
}

export function formatTime(date: Date): string {
    return dayjs(date).format(appEnv.timeFormat);
}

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


export function formatDateRange(startDate: Date, endDate: Date): string {
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    const sameYear = start.year() === end.year();
    const sameMonth = sameYear && start.month() === end.month();
    const sameDay = sameMonth && start.date() === end.date();

    if (sameDay) {
        return start.format(appEnv.dateFormat);
    }

    if (sameMonth) {
        // Example: Jan 1 - 5 2025
        return `${start.format(appEnv.dateRangeFormats.sameMonth)} - ${end.format(appEnv.dateRangeFormats.sameMonthEnd)}`;
    }

    if (sameYear) {
        // Example: Jan 1 - Feb 2 2025
        return `${start.format(appEnv.dateRangeFormats.sameYear)} - ${end.format(appEnv.dateRangeFormats.sameYear)}`;
    }

    // Example: Dec 30 2024 - Jan 2 2025
    return `${start.format(appEnv.dateRangeFormats.differentYear)} - ${end.format(appEnv.dateRangeFormats.differentYear)}`;
}

export function formatFullDateTime(date: Date): string {
    return dayjs(date).format('YYYY-MM-DD hh:mm:ss a');
}