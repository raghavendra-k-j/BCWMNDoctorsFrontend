import type { InputFormatter, TextEditingValue } from "./types"

/**
 * Limits the length of text input
 * @param maxLength Maximum allowed length
 * @param options Optional configuration
 * @returns Input formatter function
 */
export function lengthLimitingFormatter(
  maxLength: number,
  options?: {
    /** Allow truncation even if it breaks grapheme clusters */
    allowTruncation?: boolean
  }
): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    if (newValue.text.length <= maxLength) {
      return newValue
    }

    // Truncate to max length
    const truncated = newValue.text.substring(0, maxLength)
    const cursorPosition = Math.min(newValue.selectionStart, maxLength)

    return {
      text: truncated,
      selectionStart: cursorPosition,
      selectionEnd: cursorPosition,
    }
  }
}

/**
 * Filters input based on a regular expression pattern
 * @param allow Regular expression pattern to allow
 * @param options Optional configuration
 * @returns Input formatter function
 */
export function filteringFormatter(
  allow: RegExp,
  options?: {
    /** Replacement string for filtered characters */
    replacementString?: string
  }
): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    const replacementString = options?.replacementString ?? ""

    // If the new value matches, allow it
    if (allow.test(newValue.text)) {
      return newValue
    }

    // Filter out disallowed characters
    const filtered = newValue.text
      .split("")
      .filter((char) => allow.test(char))
      .join("")

    if (filtered === newValue.text) {
      return newValue
    }

    // Calculate new cursor position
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
 * Create a formatter that only allows digits
 */
export function digitsOnlyFormatter(options?: { replacementString?: string }): InputFormatter {
  return filteringFormatter(/^\d*$/, options)
}

/**
 * Create a formatter that only allows alphanumeric characters
 */
export function alphanumericFormatter(options?: { replacementString?: string }): InputFormatter {
  return filteringFormatter(/^[a-zA-Z0-9]*$/, options)
}

/**
 * Create a formatter that only allows digits and hyphens (for frequency like 1-1-1)
 */
export function frequencyFormatter(options?: { replacementString?: string }): InputFormatter {
  return filteringFormatter(/^[0-9-]*$/, options)
}

/**
 * Create a formatter that only allows letters
 */
export function lettersOnlyFormatter(options?: { replacementString?: string }): InputFormatter {
  return filteringFormatter(/^[a-zA-Z]*$/, options)
}

/**
* Create a formatter that only allows digits and hyphens (for frequency like 1-1-1)
*/
export function frequencyFormatter(options?: { replacementString?: string }): InputFormatter {
 return filteringFormatter(/^[0-9-]*$/, options)
}
/**
 * Converts input to uppercase
 */
export function upperCaseFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    return {
      text: newValue.text.toUpperCase(),
      selectionStart: newValue.selectionStart,
      selectionEnd: newValue.selectionEnd,
    }
  }
}

/**
 * Converts input to lowercase
 */
export function lowerCaseFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    return {
      text: newValue.text.toLowerCase(),
      selectionStart: newValue.selectionStart,
      selectionEnd: newValue.selectionEnd,
    }
  }
}


/**
 * Create a formatter that allows standard sentence text
 * Blocks only emojis
 * Allows: letters, numbers, punctuation, special characters, symbols
 */
export function sentenceTextFormatter(options?: { 
  replacementString?: string 
  allowNewlines?: boolean
}): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    const replacementString = options?.replacementString ?? ""
    const allowNewlines = options?.allowNewlines ?? false
    
    // Block only emojis and emoji-related sequences
    const invalidPattern = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu
    
    const filtered = newValue.text.replace(invalidPattern, replacementString)
    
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
 * Removes leading and trailing whitespace
 */
export function trimFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    const trimmed = newValue.text.trim()
    const leadingSpaces = newValue.text.length - newValue.text.trimStart().length
    const cursorPosition = Math.max(0, newValue.selectionStart - leadingSpaces)

    return {
      text: trimmed,
      selectionStart: Math.min(cursorPosition, trimmed.length),
      selectionEnd: Math.min(cursorPosition, trimmed.length),
    }
  }
}

/**
 * Replaces patterns in the input
 * @param pattern Pattern to match (RegExp or string)
 * @param replacement Replacement string
 * @returns Input formatter function
 */
export function replaceFormatter(
  pattern: RegExp | string,
  replacement: string
): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    const replaced = newValue.text.replace(pattern, replacement)

    if (replaced === newValue.text) {
      return newValue
    }

    const diff = newValue.text.length - replaced.length
    const cursorPosition = Math.max(0, newValue.selectionStart - diff)

    return {
      text: replaced,
      selectionStart: cursorPosition,
      selectionEnd: cursorPosition,
    }
  }
}


export function decimalNumberFormatter(): InputFormatter {
  return filteringFormatter(/^\d*\.?\d*$/);
}