import type { Rule } from "./validator";
import { formatMessage } from "./validator";

export function validDate(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (!(value instanceof Date) || isNaN(value.getTime())) {
            return formatMessage(message || 'Invalid date', {});
        }
        return null;
    };
}

export function after(date: Date, message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;
        if (value <= date) {
            return formatMessage(
                message || `Must be after {{date}}`,
                { date: date.toLocaleDateString() }
            );
        }
        return null;
    };
}

export function before(date: Date, message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;
        if (value >= date) {
            return formatMessage(
                message || `Must be before {{date}}`,
                { date: date.toLocaleDateString() }
            );
        }
        return null;
    };
}

export function past(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;

        const now = new Date();
        // Compare date parts only, ignoring time
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (value >= today) {
            return formatMessage(message || 'Date must be in the past', {});
        }
        return null;
    };
}

export function future(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;

        const now = new Date();
        // Compare date parts only, ignoring time
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (value <= today) {
            return formatMessage(message || 'Date must be in the future', {});
        }
        return null;
    };
}

export function today(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;

        const now = new Date();
        const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const valueDate = new Date(value.getFullYear(), value.getMonth(), value.getDate());

        if (valueDate.getTime() !== todayDate.getTime()) {
            return formatMessage(message || 'Date must be today', {});
        }
        return null;
    };
}

export function dateBetween(start: Date, end: Date, message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;
        if (value < start || value > end) {
            return formatMessage(
                message || `Must be between {{start}} and {{end}}`,
                { start: start.toLocaleDateString(), end: end.toLocaleDateString() }
            );
        }
        return null;
    };
}

export function weekday(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;
        const day = value.getDay();
        if (day === 0 || day === 6) { // Sunday or Saturday
            return formatMessage(message || 'Must be a weekday', {});
        }
        return null;
    };
}

export function weekend(message?: string): Rule<Date | null | undefined> {
    return (value: Date | null | undefined): string | null => {
        if (value === null || value === undefined || !(value instanceof Date) || isNaN(value.getTime())) return null;
        const day = value.getDay();
        if (day !== 0 && day !== 6) { // Not Sunday or Saturday
            return formatMessage(message || 'Must be a weekend', {});
        }
        return null;
    };
}