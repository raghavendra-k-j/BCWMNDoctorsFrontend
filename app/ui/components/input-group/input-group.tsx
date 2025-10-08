import * as React from "react"

import { cn } from "@/ui/utils/cn"

import { Button } from "@/ui/components/button"

import { Input } from "@/ui/components/input"

import { Textarea } from "@/ui/components/textarea"

const InputGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative flex min-w-0", className)}
      {...props}
    />
  )
)
InputGroup.displayName = "InputGroup"

interface InputGroupAddonProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end"
}

const InputGroupAddon = React.forwardRef<HTMLDivElement, InputGroupAddonProps>(
  ({ className, align = "inline-start", ...props }, ref) => (
    <div
      ref={ref}
      data-align={align}
      className={cn(
        "flex shrink-0 items-center gap-1 text-muted-foreground pointer-events-none [&_button]:pointer-events-auto",
        {
          "absolute inset-y-0 start-0 ps-3": align === "inline-start",
          "absolute inset-y-0 end-0 pe-3": align === "inline-end",
          "absolute top-0 start-0 pt-3": align === "block-start",
          "absolute bottom-0 start-0 pb-3": align === "block-end",
        },
        className
      )}
      {...props}
    />
  )
)
InputGroupAddon.displayName = "InputGroupAddon"

interface InputGroupButtonProps extends Omit<React.ComponentProps<typeof Button>, "size"> {
  size?: "xs" | "icon-xs" | "sm" | "icon-sm"
}

const InputGroupButton = React.forwardRef<HTMLButtonElement, InputGroupButtonProps>(
  ({ className, size = "xs", ...props }, ref) => {
    const buttonSize = size === "xs" ? "sm" : size === "icon-xs" ? "icon" : size === "sm" ? "sm" : "icon"
    return (
      <Button
        ref={ref}
        size={buttonSize as any}
        variant="ghost"
        className={cn("h-auto", className)}
        {...props}
      />
    )
  }
)
InputGroupButton.displayName = "InputGroupButton"

const InputGroupInput = React.forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(
  ({ className, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        data-slot="input-group-control"
        className={cn(className)}
        {...props}
      />
    )
  }
)
InputGroupInput.displayName = "InputGroupInput"

const InputGroupTextarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<typeof Textarea>>(
  ({ className, ...props }, ref) => (
    <Textarea
      ref={ref}
      data-slot="input-group-control"
      className={cn("flex-1 resize-none", className)}
      {...props}
    />
  )
)
InputGroupTextarea.displayName = "InputGroupTextarea"

const InputGroupText = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
)
InputGroupText.displayName = "InputGroupText"

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
  InputGroupText,
}