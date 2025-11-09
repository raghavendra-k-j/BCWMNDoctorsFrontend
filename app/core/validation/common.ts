import type { Rule } from "./validator";
import { formatMessage } from "./validator";

export function required<T = any>(message?: string): Rule<T> {
    return (value: T): string | null => {
        if (value === null || value === undefined) {
            return formatMessage(message || 'This field is required', {});
        }
        if (typeof value === 'string' && value.trim().length === 0) {
            return formatMessage(message || 'This field is required', {});
        }
        return null;
    };
}

export function custom<T = any>(fn: (value: T) => boolean, message: string): Rule<T> {
    return (value: T): string | null => {
        if (!fn(value)) {
            return message;
        }
        return null;
    };
}

export function when<T = any>(condition: () => boolean, rule: Rule<T>): Rule<T> {
    return (value: T): string | null => {
        if (condition()) {
            return rule(value);
        }
        return null;
    };
}

export function optional<T = any>(rule: Rule<T>): Rule<T> {
    return (value: T): string | null => {
        if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
            return null;
        }
        return rule(value);
    };
}

export function notNull<T = any>(message?: string): Rule<T> {
    return (value: T): string | null => {
        if (value === null || value === undefined) {
            return formatMessage(message || 'Value cannot be null', {});
        }
        return null;
    };
}