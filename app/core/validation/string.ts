import { isValidPhoneNumber, type CountryCode } from 'libphonenumber-js';
import type { Rule } from "./validator";
import { formatMessage } from "./validator";

/**
 * Validates that the string length is at least the specified minimum.
 */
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

/**
 * Validates that the string length is at most the specified maximum.
 */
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

/**
 * Validates that the string length is exactly the specified length.
 */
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

/**
 * Validates that the string matches the regular expression.
 */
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
/**
 * Validates that the string is a valid email address.
 */
export function email(message?: string): Rule<string | null | undefined> {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return (value: string | null | undefined): string | null => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;
        if (!emailRegex.test(str)) {
            return formatMessage(message || 'Invalid email address', {});
        }
        return null;
    };
}


/**
 * Validates that the string is a valid URL.
 */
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

/**
 * Validates that the string contains no consecutive spaces.
 */
export function noConsecutiveSpaces(message?: string): Rule<string | null | undefined> {
    return noConsecutiveChars(' ', message);
}

/**
 * Validates that the string contains only letters and numbers.
 */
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

/**
 * Validates that the string contains only letters.
 */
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

/**
 * Validates that the string contains only numbers.
 */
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

/**
 * Validates that the string starts with the specified prefix.
 */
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

/**
 * Validates that the string ends with the specified suffix.
 */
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

/**
 * Validates that the string contains the specified substring.
 */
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


/**
 * Validates that the string does not contain consecutive occurrences of a character.
 */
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

/**
 * Validates that the string is a valid phone number.
 */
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