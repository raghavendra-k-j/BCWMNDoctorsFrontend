import type { InputFormatter, TextEditingValue } from "./types"

/**
 * Helper to calculate cursor position after formatting
 */
function calculateCursorPosition(
  oldText: string,
  newText: string,
  formattedText: string,
  oldCursor: number
): number {
  // Count digits before cursor
  const digitsBeforeCursor = newText.substring(0, oldCursor).replace(/\D/g, "").length

  // Find position in formatted text with same number of digits
  let digitCount = 0
  for (let i = 0; i < formattedText.length; i++) {
    if (/\d/.test(formattedText[i])) {
      digitCount++
      if (digitCount >= digitsBeforeCursor) {
        return i + 1
      }
    }
  }

  return formattedText.length
}

/**
 * Formats phone numbers (US format: (123) 456-7890)
 * @returns Input formatter function
 */
export function phoneNumberFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // Remove all non-digit characters
    const digits = newValue.text.replace(/\D/g, "")

    // Limit to 10 digits
    const limited = digits.substring(0, 10)

    // Format based on length
    let formatted = limited
    if (limited.length > 6) {
      formatted = `(${limited.substring(0, 3)}) ${limited.substring(3, 6)}-${limited.substring(6)}`
    } else if (limited.length > 3) {
      formatted = `(${limited.substring(0, 3)}) ${limited.substring(3)}`
    } else if (limited.length > 0) {
      formatted = `(${limited}`
    }

    // Calculate cursor position
    const cursorPosition = calculateCursorPosition(
      oldValue.text,
      newValue.text,
      formatted,
      newValue.selectionStart
    )

    return {
      text: formatted,
      selectionStart: cursorPosition,
      selectionEnd: cursorPosition,
    }
  }
}

/**
 * Formats credit card numbers (1234 5678 9012 3456)
 * @returns Input formatter function
 */
export function creditCardFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // Remove all non-digit characters
    const digits = newValue.text.replace(/\D/g, "")

    // Limit to 16 digits
    const limited = digits.substring(0, 16)

    // Format in groups of 4
    const formatted = limited.match(/.{1,4}/g)?.join(" ") ?? limited

    // Calculate cursor position
    const cursorPosition = calculateCursorPosition(
      oldValue.text,
      newValue.text,
      formatted,
      newValue.selectionStart
    )

    return {
      text: formatted,
      selectionStart: cursorPosition,
      selectionEnd: cursorPosition,
    }
  }
}

/**
 * Formats currency (adds commas and decimal places)
 * @param options Configuration options
 * @returns Input formatter function
 */
export function currencyFormatter(options?: {
  /** Symbol to prefix (default: none) */
  symbol?: string
  /** Number of decimal places (default: 2) */
  decimalPlaces?: number
  /** Allow negative values (default: false) */
  allowNegative?: boolean
}): InputFormatter {
  const symbol = options?.symbol ?? ""
  const decimalPlaces = options?.decimalPlaces ?? 2
  const allowNegative = options?.allowNegative ?? false

  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // Extract numeric value
    let text = newValue.text.replace(new RegExp(`[^0-9.${allowNegative ? "-" : ""}]`, "g"), "")

    // Handle negative sign
    const isNegative = allowNegative && text.startsWith("-")
    if (isNegative) {
      text = text.substring(1)
    }

    // Split into integer and decimal parts
    const parts = text.split(".")
    let integerPart = parts[0] || "0"
    let decimalPart = parts[1] || ""

    // Limit decimal places
    if (decimalPart.length > decimalPlaces) {
      decimalPart = decimalPart.substring(0, decimalPlaces)
    }

    // Add commas to integer part
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")

    // Construct formatted value
    let formatted = symbol + (isNegative ? "-" : "") + integerPart
    if (parts.length > 1 || decimalPart) {
      formatted += "." + decimalPart
    }

    return {
      text: formatted,
      selectionStart: formatted.length,
      selectionEnd: formatted.length,
    }
  }
}

/**
 * Formats dates (MM/DD/YYYY, DD/MM/YYYY, or YYYY-MM-DD)
 * @param format Date format to use
 * @returns Input formatter function
 */
export function dateFormatter(
  format: "MM/DD/YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD" = "MM/DD/YYYY"
): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // Remove all non-digit characters
    const digits = newValue.text.replace(/\D/g, "")

    // Limit based on format
    const limited = digits.substring(0, 8)

    let formatted = ""
    if (format === "MM/DD/YYYY" || format === "DD/MM/YYYY") {
      // Format as MM/DD/YYYY or DD/MM/YYYY
      if (limited.length > 4) {
        formatted = `${limited.substring(0, 2)}/${limited.substring(2, 4)}/${limited.substring(4)}`
      } else if (limited.length > 2) {
        formatted = `${limited.substring(0, 2)}/${limited.substring(2)}`
      } else {
        formatted = limited
      }
    } else {
      // Format as YYYY-MM-DD
      if (limited.length > 6) {
        formatted = `${limited.substring(0, 4)}-${limited.substring(4, 6)}-${limited.substring(6)}`
      } else if (limited.length > 4) {
        formatted = `${limited.substring(0, 4)}-${limited.substring(4)}`
      } else {
        formatted = limited
      }
    }

    const cursorPosition = Math.min(
      formatted.length,
      newValue.selectionStart + (formatted.length - newValue.text.length)
    )

    return {
      text: formatted,
      selectionStart: cursorPosition,
      selectionEnd: cursorPosition,
    }
  }
}

/**
 * Creates a custom formatter from a function
 * @param formatter Custom formatting function
 * @returns Input formatter function
 */
export function customFormatter(
  formatter: (oldValue: TextEditingValue, newValue: TextEditingValue) => TextEditingValue
): InputFormatter {
  return formatter
}
/**
 * Formats gestational age (XW YD format)
 * @returns Input formatter function
 */
export function gestationalAgeFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // If user is deleting, just allow it
    if (newValue.text.length < oldValue.text.length) {
      return newValue
    }

    // Remove all non-digit and non-alpha-W/D characters to clean up
    // But we mainly care about digits for calculation
    const digits = newValue.text.replace(/\D/g, "")

    if (digits.length === 0) return newValue

    let formatted = ""
    
    // Weeks: first 1 or 2 digits
    if (digits.length <= 2) {
      formatted = `${digits}W`
    } else {
      // Days: 3rd digit
      const weeks = digits.substring(0, digits.length - 1)
      const day = digits.substring(digits.length - 1)
      formatted = `${weeks}W ${day}D`
    }

    return {
      text: formatted,
      selectionStart: formatted.length,
      selectionEnd: formatted.length,
    }
  }
}
