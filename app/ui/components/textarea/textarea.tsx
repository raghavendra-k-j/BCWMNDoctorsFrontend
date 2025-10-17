import { forwardRef, type TextareaHTMLAttributes } from "react"
import { cn } from "@/ui/utils/cn"

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { }

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        `block w-full
        rounded-[var(--input-radius)]
        border border-[var(--input-border-color)]
        bg-[var(--input-bg)]
        px-[var(--input-padding-x)] py-[var(--input-padding-y)]
        [font-size:var(--input-font-size)] [color:var(--input-text-color)]
        shadow-[var(--input-shadow)]
        placeholder:[color:var(--input-placeholder-color)]
        focus:outline-none
        focus:ring-2
        focus:[--tw-ring-color:var(--input-ring-color)]
        focus:[--tw-ring-offset-color:var(--input-ring-offset-color)]
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--input-bg-disabled)]
        resize-y`,
        !props.rows && 'min-h-[120px]',
        className
      )}
      {...props}
    />
  )
})

Textarea.displayName = "Textarea"

export { Textarea }