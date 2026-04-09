"use client"

import type { InputFormatter } from "@/ui/input-formatters"
import { useInputFormatters } from "@/ui/input-formatters"
import { cn } from "@/ui/utils/cn"
import { forwardRef } from "react"
import TextareaAutosize from "react-textarea-autosize"
import type { TextareaAutosizeProps } from "react-textarea-autosize"

export interface FlexTextareaProps extends Omit<TextareaAutosizeProps, 'onChange'> {
  inputFormatters?: InputFormatter[]
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

const FlexTextarea = forwardRef<HTMLTextAreaElement, FlexTextareaProps>(
  ({ className, inputFormatters, onChange, minRows = 2, maxRows, ...props }, ref) => {
    const formattersHandler = useInputFormatters(inputFormatters || [])

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (inputFormatters && inputFormatters.length > 0) {
        formattersHandler.onChange(e)
      }
      onChange?.(e)
    }

    const combinedRef = (element: HTMLTextAreaElement | null) => {
      if (inputFormatters && inputFormatters.length > 0) {
        formattersHandler.ref(element)
      }
      if (typeof ref === 'function') {
        ref(element)
      } else if (ref) {
        ref.current = element
      }
    }

    return (
      <TextareaAutosize
        ref={combinedRef}
        minRows={minRows}
        maxRows={maxRows}
        onChange={handleChange}
        className={cn(
          `block w-full resize-none
          rounded-(--input-radius)
          border border-(--input-border-color)
          bg-(--input-bg)
          px-(--input-padding-x) py-(--input-padding-y)
          [font-size:var(--input-font-size)] text-(--input-text-color)
          shadow-(--input-shadow)
          placeholder:text-(--input-placeholder-color) placeholder:[font-size:var(--input-placeholder-font-size)]
          focus:outline-none
          focus:ring-2
          focus:ring-(--input-ring-color)
          focus:ring-offset-(--input-ring-offset-color)
          disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled)`,
          className
        )}
        {...props}
      />
    )
  }
)

FlexTextarea.displayName = "FlexTextarea"

export { FlexTextarea }
