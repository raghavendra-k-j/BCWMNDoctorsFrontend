import type { Rule } from "./validator";
import { formatMessage } from "./validator";

/**
 * Validates that the value is not null, undefined, or empty string.
 */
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

/**
 * Validates using a custom function.
 */
export function custom<T = any>(fn: (value: T) => boolean, message: string): Rule<T> {
    return (value: T): string | null => {
        if (!fn(value)) {
            return message;
        }
        return null;
    };
}

/**
 * Conditionally applies a validation rule.
 */
export function when<T = any>(condition: () => boolean, rule: Rule<T>): Rule<T> {
    return (value: T): string | null => {
        if (condition()) {
            return rule(value);
        }
        return null;
    };
}

/**
 * Allows null, undefined, or empty string values, otherwise applies the rule.
 */
export function optional<T = any>(rule: Rule<T>): Rule<T> {
    return (value: T): string | null => {
        if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
            return null;
        }
        return rule(value);
    };
}

/**
 * Validates that the value is not null or undefined.
 */
export function notNull<T = any>(message?: string): Rule<T> {
    return (value: T): string | null => {
        if (value === null || value === undefined) {
            return formatMessage(message || 'Value cannot be null', {});
        }
        return null;
    };
}