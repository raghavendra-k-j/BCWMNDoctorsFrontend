import { forwardRef, type InputHTMLAttributes } from "react"
import { cn } from "@/ui/utils/cn"

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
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
        focus:ring-2 focus:ring-offset-2
        focus:[--tw-ring-color:var(--input-ring-color)]
        focus:[--tw-ring-offset-color:var(--input-ring-offset-color)]
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--input-bg-disabled)]`,
        className
      )}
      {...props}
    />
  )
})

Input.displayName = "Input"

export { Input }