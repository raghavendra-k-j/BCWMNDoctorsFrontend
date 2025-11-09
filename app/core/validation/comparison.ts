import type { Rule } from "./validator";
import { formatMessage } from "./validator";

export function matches<T = any>(getValue: () => T, message?: string): Rule<T | null | undefined> {
    return (value: T | null | undefined): string | null => {
        if (value === null || value === undefined) return null;
        if (value !== getValue()) {
            return formatMessage(message || 'Values do not match', {});
        }
        return null;
    };
}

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