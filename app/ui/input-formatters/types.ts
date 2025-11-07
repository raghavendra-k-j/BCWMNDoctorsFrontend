/**
 * Represents the old and new values during a text input change
 */
export interface TextEditingValue {
  /** The current text value */
  text: string
  /** The selection start position */
  selectionStart: number
  /** The selection end position */
  selectionEnd: number
}

/**
 * Input formatter function type (similar to Flutter's TextInputFormatter)
 * @param oldValue The previous text editing value
 * @param newValue The new text editing value
 * @returns The formatted text editing value
 */
export type InputFormatter = (
  oldValue: TextEditingValue,
  newValue: TextEditingValue
) => TextEditingValue

/**
 * Options for applying input formatters
 */
export interface FormatOptions {
  /** The input element */
  element: HTMLInputElement | HTMLTextAreaElement
  /** The old value before change */
  oldValue: TextEditingValue
  /** The new value after change */
  newValue: TextEditingValue
  /** Array of formatters to apply */
  formatters: InputFormatter[]
}
