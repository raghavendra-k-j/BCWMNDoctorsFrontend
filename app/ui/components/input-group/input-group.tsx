import { forwardRef, type HTMLAttributes, type ButtonHTMLAttributes } from "react"
import { cn } from "@/ui/utils/cn"
import { Button } from "@/ui/components/button"
import { Input } from "@/ui/components/input"
import { Textarea } from "@/ui/components/textarea"

const InputGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("relative flex min-w-0")} {...props} />
  )
)
InputGroup.displayName = "InputGroup"

interface InputGroupAddonProps extends HTMLAttributes<HTMLDivElement> {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end"
}

const InputGroupAddon = forwardRef<HTMLDivElement, InputGroupAddonProps>(
  ({ className, align = "inline-start", ...props }, ref) => (
    <div
      ref={ref}
      data-align={align}
      className={cn(
        "flex shrink-0 items-center gap-1 text-[var(--color-text-secondary)] pointer-events-none [&_button]:pointer-events-auto",
        align === "inline-start" && "absolute inset-y-0 start-0 ps-3",
        align === "inline-end" && "absolute inset-y-0 end-0 pe-3",
        align === "block-start" && "absolute top-0 start-0 pt-3",
        align === "block-end" && "absolute bottom-0 start-0 pb-3",
        className
      )}
      {...props}
    />
  )
)
InputGroupAddon.displayName = "InputGroupAddon"

interface InputGroupButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size"> {
  size?: "xs" | "icon-xs" | "sm" | "icon-sm"
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
}

const InputGroupButton = forwardRef<HTMLButtonElement, InputGroupButtonProps>(
  ({ className, size = "xs", variant = "ghost", ...props }, ref) => {
    const buttonSize = size === "xs" ? "sm" : size === "icon-xs" ? "icon" : size === "sm" ? "sm" : "icon"
    return <Button ref={ref} size={buttonSize as any} variant={variant} className={cn("h-auto", className)} {...props} />
  }
)
InputGroupButton.displayName = "InputGroupButton"

const InputGroupInput = forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(
  ({ className, ...props }, ref) => <Input ref={ref} data-slot="input-group-control" className={cn(className)} {...props} />
)
InputGroupInput.displayName = "InputGroupInput"

const InputGroupTextarea = forwardRef<HTMLTextAreaElement, React.ComponentProps<typeof Textarea>>(
  ({ className, ...props }, ref) => (
    <Textarea ref={ref} data-slot="input-group-control" className={cn("flex-1 resize-none", className)} {...props} />
  )
)
InputGroupTextarea.displayName = "InputGroupTextarea"

const InputGroupText = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => <span ref={ref} className={cn("text-sm text-[var(--color-text-secondary)]", className)} {...props} />
)
InputGroupText.displayName = "InputGroupText"

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea, InputGroupText }
