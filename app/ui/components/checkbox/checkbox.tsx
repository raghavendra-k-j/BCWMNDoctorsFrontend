"use client"

import * as React from "react"
import { Root, Indicator } from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/ui/utils/cn"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof Root>) {
  return (
    <Root
      data-slot="checkbox"
      className={cn(
        `border border-[var(--input-border-color)]
        text-primary
        cursor-pointer
        disabled:cursor-not-allowed
        disabled:bg-[var(--input-bg-disabled)]
        disabled:opacity-50
        size-4 shrink-0 rounded-[4px]
        shadow-[var(--input-shadow)] transition-[color,box-shadow,background-color] outline-none
        data-[state=checked]:bg-primary data-[state=checked]:border-primary
        data-[state=checked]:ring-[2px]
        focus-visible:ring-[2px] focus-visible:ring-offset-2
        focus-visible:data-[state=checked]:ring-[3px] focus-visible:data-[state=checked]:ring-offset-2
        aria-invalid:border-destructive aria-invalid:ring-destructive/50`,
        className
      )}
      {...props}
    >
      <Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        <Check className="size-3.5 text-white" strokeWidth={4} />
      </Indicator>
    </Root>
  )
}

export { Checkbox }