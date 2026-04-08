import type { InputFormatter } from "@/ui/input-formatters"
import { useInputFormatters } from "@/ui/input-formatters"
import { cn } from "@/ui/utils/cn"
import { forwardRef, type TextareaHTMLAttributes } from "react"

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  inputFormatters?: InputFormatter[]
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, inputFormatters, onChange, ...props }, ref) => {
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
    <textarea
      ref={combinedRef}
      className={cn(
        `block w-full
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
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled)
        resize-y`,
        !props.rows && 'min-h-[120px]',
        className
      )}
      onChange={handleChange}
      {...props}
    />
  )
})

Textarea.displayName = "Textarea"

export { Textarea }
