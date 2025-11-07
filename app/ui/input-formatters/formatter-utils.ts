import type { TextEditingValue, InputFormatter } from "./types"

/**
 * Apply a list of input formatters sequentially
 * @param formatters Array of formatters to apply
 * @param oldValue The old text editing value
 * @param newValue The new text editing value
 * @returns The formatted text editing value
 */
export function applyFormatters(
  formatters: InputFormatter[],
  oldValue: TextEditingValue,
  newValue: TextEditingValue
): TextEditingValue {
  let currentValue = newValue

  for (const formatter of formatters) {
    currentValue = formatter(oldValue, currentValue)
  }

  return currentValue
}

/**
 * Create a TextEditingValue from an input element
 * @param element The input or textarea element
 * @returns TextEditingValue representing the current state
 */
export function getTextEditingValue(
  element: HTMLInputElement | HTMLTextAreaElement
): TextEditingValue {
  return {
    text: element.value,
    selectionStart: element.selectionStart ?? 0,
    selectionEnd: element.selectionEnd ?? 0,
  }
}

/**
 * Apply a TextEditingValue to an input element
 * @param element The input or textarea element
 * @param value The TextEditingValue to apply
 */
export function setTextEditingValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: TextEditingValue
): void {
  if (element.value !== value.text) {
    element.value = value.text
  }

  // Restore selection/cursor position
  if (
    element.selectionStart !== value.selectionStart ||
    element.selectionEnd !== value.selectionEnd
  ) {
    element.setSelectionRange(value.selectionStart, value.selectionEnd)
  }
}
