import { useCallback, useRef } from "react"
import type { InputFormatter } from "./types"
import { applyFormatters, getTextEditingValue, setTextEditingValue } from "./formatter-utils"

/**
 * Hook to apply input formatters to an input or textarea element
 * @param formatters Array of input formatters to apply
 * @returns Object with ref and change handler
 */
export function useInputFormatters(formatters: InputFormatter[]) {
  const elementRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const oldValueRef = useRef<string>("")

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const element = event.target

      if (!formatters || formatters.length === 0) {
        oldValueRef.current = element.value
        return
      }

      // Get old and new values
      const oldValue = {
        text: oldValueRef.current,
        selectionStart: 0,
        selectionEnd: 0,
      }
      const newValue = getTextEditingValue(element)

      // Apply formatters
      const formattedValue = applyFormatters(formatters, oldValue, newValue)

      // Update element with formatted value
      setTextEditingValue(element, formattedValue)

      // Store the formatted value for next comparison
      oldValueRef.current = formattedValue.text

      // Trigger input event to notify react-hook-form or other listeners
      const inputEvent = new Event("input", { bubbles: true })
      element.dispatchEvent(inputEvent)
    },
    [formatters]
  )

  const ref = useCallback(
    (element: HTMLInputElement | HTMLTextAreaElement | null) => {
      elementRef.current = element
      if (element) {
        oldValueRef.current = element.value
      }
    },
    []
  )

  return {
    ref,
    onChange: handleChange,
  }
}
