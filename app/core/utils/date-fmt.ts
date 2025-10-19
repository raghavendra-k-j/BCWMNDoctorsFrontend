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

export function parseInputDateString(dateString: string): Date {
    return new Date(dateString);
}

export function formatInputDateString(date: Date): string {
    return date.toISOString().split('T')[0];
}


