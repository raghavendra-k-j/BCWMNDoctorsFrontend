import * as React from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover"
import { cn } from "@/ui/utils/cn"

export interface EasyPopoverItemProps {
  id?: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  onClick?: () => void
  disabled?: boolean
  className?: string
}

export function EasyPopoverItem({
  label,
  icon: Icon,
  onClick,
  disabled,
  className,
}: EasyPopoverItemProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-[var(--dropdown-border-radius)] px-[var(--dropdown-item-padding-x)] py-[var(--dropdown-item-padding-y)] text-left text-sm transition-colors hover:bg-[var(--dropdown-item-hover-bg)] focus:bg-[var(--dropdown-item-focus-bg)] focus:outline-none disabled:pointer-events-none disabled:opacity-50",
        !disabled && "hover:cursor-pointer",
        className
      )}
    >
      {Icon && <Icon className="h-4 w-4 flex-shrink-0" />}
      <span className="flex-1">{label}</span>
    </button>
  )
}

export interface EasyPopoverProps {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: "start" | "center" | "end"
  side?: "top" | "right" | "bottom" | "left"
  sideOffset?: number
  contentClassName?: string
}

export function EasyPopover({
  trigger,
  children,
  align = "end",
  side = "bottom",
  sideOffset = 8,
  contentClassName,
}: EasyPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent align={align} side={side} sideOffset={sideOffset} className={contentClassName}>
        {children}
      </PopoverContent>
    </Popover>
  )
}