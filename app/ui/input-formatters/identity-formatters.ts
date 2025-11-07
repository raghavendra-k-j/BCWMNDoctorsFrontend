import type { InputFormatter, TextEditingValue } from "./types"


/**
 * Formatter for person names that allows alphabetic characters from any language,
 * hyphens, apostrophes, and spaces. Removes numbers, emojis, and special symbols.
 */
export function personNameFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text
            .replace(/[^\p{L}\p{M}\s\-']/gu, "")
            .trim()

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


/**
 * Formatter for email addresses that allows letters, numbers, and common email special characters.
 * Allows: a-z, A-Z, 0-9, @, dots, hyphens, underscores, plus signs.
 * Removes spaces and other special characters.
 */
export function emailFormatter(): InputFormatter {
    return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
        const filtered = newValue.text
            .toLowerCase()
            .replace(/[^a-z0-9._%+\-@]/g, "")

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