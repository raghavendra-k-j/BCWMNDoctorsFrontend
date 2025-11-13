import type { Rule } from "./validator";
import { formatMessage } from "./validator";

export function minValue(minVal: number, message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (value < minVal) {
            return formatMessage(
                message || `Must be at least {{min}}`,
                { min: minVal }
            );
        }
        return null;
    };
}

export function maxValue(maxVal: number, message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (value > maxVal) {
            return formatMessage(
                message || `Must be at most {{max}}`,
                { max: maxVal }
            );
        }
        return null;
    };
}

export function between(minVal: number, maxVal: number, message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (value < minVal || value > maxVal) {
            return formatMessage(
                message || `Must be between {{min}} and {{max}}`,
                { min: minVal, max: maxVal }
            );
        }
        return null;
    };
}

export function positive(message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (value <= 0) {
            return formatMessage(message || 'Must be a positive number', {});
        }
        return null;
    };
}

export function negative(message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (value >= 0) {
            return formatMessage(message || 'Must be a negative number', {});
        }
        return null;
    };
}

export function integer(message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;
        if (!Number.isInteger(value)) {
            return formatMessage(message || 'Must be an integer', {});
        }
        return null;
    };
}

export function maxDecimals(max: number, message?: string): Rule<number | null | undefined> {
    return (value: number | null | undefined): string | null => {
        if (value === null || value === undefined || isNaN(value)) return null;

        const str = String(value);
        const decimalPointIndex = str.indexOf('.');

        if (decimalPointIndex === -1) {
            return null;
        }

        const decimalPart = str.substring(decimalPointIndex + 1);

        if (decimalPart.length > max) {
            return formatMessage(
                message || `Must have at most {{max}} decimal places`,
                { max }
            );
        }

        return null;
    };
}