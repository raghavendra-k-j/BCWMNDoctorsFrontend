import type { InputFormatter, TextEditingValue } from "./types"


/**
 * Formatter for person names that allows alphabetic characters from any language,
 * hyphens, apostrophes, and spaces. Removes numbers, emojis, and special symbols.
 */
export function personNameFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text
            .replace(/[^\p{L}\p{M}\s\-'.]/gu, "")

        if (filtered === newValue.text) {
            return newValue
        }

        const diff = newValue.text.length - filtered.length
        const cursorPosition = Math.max(0, newValue.selectionStart - diff)

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        }
    }
}

/**
 * Formatter for usernames that allows letters (a-z, A-Z), numbers (0-9),
 * hyphens, and underscores. Removes all other characters.
 */
export function usernameFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text.replace(/[^a-zA-Z0-9\-_]/g, "")

        if (filtered === newValue.text) {
            return newValue
        }

        const diff = newValue.text.length - filtered.length
        const cursorPosition = Math.max(0, newValue.selectionStart - diff)

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        }
    }
}


export function emailFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text
            .toLowerCase()
            .replace(/[^a-z0-9._%+\-@]/g, "")
            .replace(/\.{2,}/g, ".") // Prevent consecutive dots
            .replace(/@{2,}/g, "@")  // Prevent multiple @ symbols

        if (filtered === newValue.text.toLowerCase()) {
            return newValue
        }

        const diff = newValue.text.length - filtered.length
        const cursorPosition = Math.max(0, newValue.selectionStart - diff)

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        }
    }
}



/**
 * Formatter for phone numbers that allows digits, plus sign (for international),
 * spaces, hyphens, and parentheses. Removes all other characters.
 * Compatible with E.164 international phone format.
 */
export function phoneFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text.replace(/[^\d+\s\-()]/g, "")

        if (filtered === newValue.text) {
            return newValue
        }

        const diff = newValue.text.length - filtered.length
        const cursorPosition = Math.max(0, newValue.selectionStart - diff)

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        }
    }
}


/**
 * Formatter for Indian phone numbers that allows only digits (0-9).
 * Removes all non-numeric characters including spaces, hyphens, parentheses, etc.
 * Supports 10-digit mobile and landline numbers.
 */
export function indianPhoneFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text.replace(/\D/g, "")

        if (filtered === newValue.text) {
            return newValue
        }

        const diff = newValue.text.length - filtered.length
        const cursorPosition = Math.max(0, newValue.selectionStart - diff)

        return {
            text: filtered,
            selectionStart: cursorPosition,
            selectionEnd: cursorPosition,
        }
    }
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


/**
 * Formatter for website/URL fields.
 * Allows letters, numbers, dots, hyphens, slashes, and common URL characters.
 * Converts input to lowercase.
 */
export function websiteFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text
            .toLowerCase()
            .replace(/[^a-z0-9.\-/_:?=&]/g, "");

        if (filtered === newValue.text.toLowerCase()) {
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
