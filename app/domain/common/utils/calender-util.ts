import { addYears, differenceInMonths, differenceInYears } from 'date-fns';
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
    return differenceInYears(new Date(), date);
}

export function calculateAgeWithMonths(date: Date): { years: number, months: number } {
    const now = new Date();
    const years = differenceInYears(now, date);
    const dateAfterYears = addYears(date, years);
    const months = differenceInMonths(now, dateAfterYears);
    return { years, months };
}