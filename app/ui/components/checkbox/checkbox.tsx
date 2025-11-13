"use client"

import * as React from "react"
import { Root, Indicator } from "@radix-ui/react-checkbox"
import { Check, Minus } from "lucide-react"

import { cn } from "@/ui/utils/cn"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof Root>) {
  return (
    <Root
      data-slot="checkbox"
      className={cn(
        `border border-(--input-border-color)
        text-primary
        cursor-pointer
        disabled:cursor-not-allowed
        disabled:bg-(--input-bg-disabled)
        disabled:opacity-50
        size-4 shrink-0 rounded-sm
        shadow-(--input-shadow) transition-[color,box-shadow,background-color] outline-none
        data-[state=checked]:bg-primary data-[state=checked]:border-primary
        data-[state=checked]:ring-2
        data-[state=indeterminate]:bg-primary data-[state=indeterminate]:border-primary
        data-[state=indeterminate]:ring-2
        focus-visible:ring-2 focus-visible:ring-offset-2
        focus-visible:data-[state=checked]:ring-[3px] focus-visible:data-[state=checked]:ring-offset-2
        focus-visible:data-[state=indeterminate]:ring-[3px] focus-visible:data-[state=indeterminate]:ring-offset-2
        aria-invalid:border-destructive aria-invalid:ring-destructive/50`,
        className
      )}
      {...props}
    >
      <Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        {props.checked === "indeterminate" ? (
          <Minus className="size-3.5 text-white" strokeWidth={4} />
        ) : (
          <Check className="size-3.5 text-white" strokeWidth={4} />
        )}
      </Indicator>
    </Root>
  )
}

function CheckboxItem({
  label,
  className,
  ...props
}: React.ComponentProps<typeof Checkbox> & { label: React.ReactNode }) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Checkbox {...props} />
      <label
        htmlFor={props.id}
        className="text-sm font-medium cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {label}
      </label>
    </div>
  )
}




export { Checkbox, CheckboxItem }