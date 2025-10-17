import type { Time } from "../types/time";

export function timeToMinuteOfDay(time: Time): number {
    return time.hours * 60 + time.minutes;
}

export function getDurationBetweenTimes(start: Time, end: Time): number {
    const startMinutes = timeToMinuteOfDay(start);
    const endMinutes = timeToMinuteOfDay(end);
    return endMinutes - startMinutes;
}

export function getDurationBetweenMinutes(startMinutes: number, endMinutes: number): number {
    return endMinutes - startMinutes;
}

export function calculateAge(date: Date): number {
    const diff = Date.now() - date.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
}