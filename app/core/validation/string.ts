import type { InputFormatter, TextEditingValue } from "@/ui/input-formatters";
import { required } from "./common";
import type { Rule } from "./validator";
import { composeRules, formatMessage } from "./validator";
import { isValidPhoneNumber, parsePhoneNumberFromString, AsYouType, type CountryCode } from 'libphonenumber-js';

export function min(length: number, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (str.length < length) {
            return formatMessage(
                message || `Must be at least {{min}} characters`,
                { min: length }
            );
        }
        return null;
    };
}

export function max(length: number, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length > length) {
            return formatMessage(
                message || `Must be at most {{max}} characters`,
                { max: length }
            );
        }
        return null;
    };
}

export function length(len: number, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (str.length !== len) {
            return formatMessage(
                message || `Must be exactly {{length}} characters`,
                { length: len }
            );
        }
        return null;
    };
}

export function pattern(regex: RegExp, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!regex.test(str)) {
            return formatMessage(message || 'Invalid format', {});
        }
        return null;
    };
}
export function email(message?: string): Rule<string | null | undefined> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!emailRegex.test(str)) {
            return formatMessage(message || 'Invalid email address', {});
        }
        return null;
    };
}


export function url(message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        try {
            new URL(str);
            return null;
        } catch {
            return formatMessage(message || 'Invalid URL', {});
        }
    };
}

export function noConsecutiveSpaces(message?: string): Rule<string | null | undefined> {
    return noConsecutiveChars(' ', message);
}

export function alphanumeric(message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!/^[A-Za-z0-9]+$/.test(str)) {
            return formatMessage(message || 'Only letters and numbers are allowed', {});
        }
        return null;
    };
}

export function alpha(message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!/^[A-Za-z]+$/.test(str)) {
            return formatMessage(message || 'Only letters are allowed', {});
        }
        return null;
    };
}

export function numeric(message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!/^\d+$/.test(str)) {
            return formatMessage(message || 'Must be a number', {});
        }
        return null;
    };
}

export function startsWith(prefix: string, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value || '';
        if (!str.startsWith(prefix)) {
            return formatMessage(
                message || `Must start with "{{prefix}}"`,
                { prefix }
            );
        }
        return null;
    };
}

export function endsWith(suffix: string, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value || '';
        if (!str.endsWith(suffix)) {
            return formatMessage(
                message || `Must end with "{{suffix}}"`,
                { suffix }
            );
        }
        return null;
    };
}

export function contains(substring: string, message?: string): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value || '';
        if (!str.includes(substring)) {
            return formatMessage(
                message || `Must contain "{{substring}}"`,
                { substring }
            );
        }
        return null;
    };
}


export function noConsecutiveChars(char: string, message?: string): Rule<string | null | undefined> {
    // Escape the character in case it's a special regex char (like '.')
    const charSafe = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`${charSafe}{2,}`); // e.g., / {2,}/ or /\.{2,}/

    return (value: string | null | undefined): string | null => {
        const str = value || '';
        if (regex.test(str)) {
            return formatMessage(
                message || `Cannot contain consecutive '{{char}}' characters`,
                { char }
            );
        }
        return null;
    };
}

export function phone(
    defaultCountry: CountryCode = 'IN',
    message?: string
): Rule<string | null | undefined> {
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;

        const isValid = isValidPhoneNumber(str, defaultCountry);
        if (!isValid) {
            return formatMessage(message || 'Invalid phone number', {});
        }
        return null;
    };
}


export function pincode(message?: string): Rule<string | null | undefined> {
    const pincodeRegex = /^[1-9][0-9]{2}\s?[0-9]{3}$/;
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;

        if (!pincodeRegex.test(str)) {
            return formatMessage(message || 'Enter a valid pincode', {});
        }
        return null;
    };
}


/**
 * Formatter for location names (city, state, country).
 * Allows letters, spaces, hyphens, dots, and numbers (for cities like "Sector 15").
 */
export function locationFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        // Allow letters (any language), numbers, spaces, hyphens, dots
        const filtered = newValue.text
            .replace(/[^\p{L}\p{N}\s.\-]/gu, "");

        if (filtered === newValue.text) {
            return newValue;
        }

        const diff = newValue.text.length - filtered.length;
        const cursorPosition = Math.max(0, newValue.selectionStart - diff);

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        };
    };
}


/**
 * Formatter for address lines (street, building, apartment).
 * Allows letters, numbers, spaces, commas, hyphens, dots, slashes, parentheses, hash.
 */
export function addressFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        // Allow alphanumeric, spaces, commas, hyphens, dots, slashes, parentheses, hash
        const filtered = newValue.text
            .replace(/[^\p{L}\p{N}\s,./()#-]/gu, "");

        if (filtered === newValue.text) {
            return newValue;
        }

        const diff = newValue.text.length - filtered.length;
        const cursorPosition = Math.max(0, newValue.selectionStart - diff);

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        };
    };
}
