import type { Rule } from "./validator";
import { formatMessage } from "./validator";

/**
 * Validates that the value matches the result of a getter function.
 */
export function matches<T = any>(getValue: () => T, message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (value !== getValue()) {
            return formatMessage(message || 'Values do not match', {});
        }
        return null;
    };
}

/**
 * Validates that the value is one of the allowed values.
 */
export function oneOf<T = any>(values: readonly T[], message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (!values.includes(value)) {
            return formatMessage(
                message || `Must be one of: {{values}}`,
                { values: values.join(', ') }
            );
        }
        return null;
    };
}

/**
 * Validates that the value is not one of the forbidden values.
 */
export function notOneOf<T = any>(values: readonly T[], message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (values.includes(value)) {
            return formatMessage(
                message || `Cannot be one of: {{values}}`,
                { values: values.join(', ') }
            );
        }
        return null;
    };
}

/**
 * Validates that the value is strictly equal to the target.
 */
export function equalTo<T = any>(targetValue: T, message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (value !== targetValue) {
            return formatMessage(
                message || `Must be equal to {{target}}`,
                { target: targetValue }
            );
        }
        return null;
    };
}

/**
 * Validates that the value is not strictly equal to the target.
 */
export function notEqualTo<T = any>(targetValue: T, message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (value === targetValue) {
            return formatMessage(
                message || `Cannot be equal to {{target}}`,
                { target: targetValue }
            );
        }
        return null;
    };
}