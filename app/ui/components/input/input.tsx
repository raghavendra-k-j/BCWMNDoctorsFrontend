import { forwardRef, type InputHTMLAttributes } from "react"
import { cn } from "@/ui/utils/cn"
import type { InputFormatter } from "@/ui/input-formatters"
import { useInputFormatters } from "@/ui/input-formatters"
import { digitsOnlyFormatter } from "@/ui/input-formatters/base-formatters"

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputFormatters?: InputFormatter[]
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, type, inputFormatters, onChange, ...props }, ref) => {
  const effectiveFormatters = type === "tel" ? [digitsOnlyFormatter(), ...(inputFormatters || [])] : inputFormatters || []
  const formattersHandler = useInputFormatters(effectiveFormatters)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (effectiveFormatters.length > 0) {
      formattersHandler.onChange(e)
    }
    onChange?.(e)
  }

  const combinedRef = (element: HTMLInputElement | null) => {
    if (effectiveFormatters.length > 0) {
      formattersHandler.ref(element)
    }
    if (typeof ref === 'function') {
      ref(element)
    } else if (ref) {
      ref.current = element
    }
  }

  return (
    <input
      ref={combinedRef}
      type={type}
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
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled)`,
        className
      )}
      onChange={handleChange}
      {...props}
    />
  )
})

Input.displayName = "Input"

export { Input }