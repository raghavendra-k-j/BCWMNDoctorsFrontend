import { cn } from "@/ui/utils/cn"
import * as React from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover-view"

type ActionPopoverContextType = { close: () => void }

export const ActionPopoverContext = React.createContext<ActionPopoverContextType | null>(null)

export interface ActionPopoverItemProps {
  id?: string
  label?: string
  children?: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  onClick?: (e: React.MouseEvent) => void
  disabled?: boolean
  variant?: "default" | "destructive"
  className?: string
}

export function ActionPopoverItem({ label, children, icon: Icon, onClick, disabled, variant = "default", className, }: ActionPopoverItemProps) {
  const ctx = React.useContext(ActionPopoverContext)

  const handleClick = React.useCallback((e: React.MouseEvent) => {
    if (disabled) return
    try {
      const res = onClick && onClick(e)
      if (res && typeof (res as any).then === "function") {
        ; (res as Promise<any>).then(() => ctx?.close())
      } else {
        ctx?.close()
      }
    } catch (e) {
      ctx?.close()
      throw e
    }
  }, [onClick, ctx, disabled])

  return (
    <button
      onClick={(e) => { e.stopPropagation(); handleClick(e); }}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-(--dropdown-border-radius) px-(--dropdown-item-padding-x) py-(--dropdown-item-padding-y) text-left text-sm transition-colors hover:bg-(--dropdown-item-hover-bg) focus:bg-(--dropdown-item-focus-bg) focus:outline-none disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap",
        variant === "destructive" && "text-destructive",
        !disabled && "hover:cursor-pointer",
        className
      )}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      {children ? children : <span className="flex-1">{label}</span>}
    </button>
  )
}

export interface ActionPopoverProps {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: "start" | "center" | "end"
  side?: "top" | "right" | "bottom" | "left"
  sideOffset?: number
  contentClassName?: string
  contentStyle?: React.CSSProperties
  showArrow?: boolean
}

export function ActionPopover({ trigger, children, align = "end", side = "bottom", sideOffset = 8, contentClassName, contentStyle, showArrow = false }: ActionPopoverProps) {
  const [open, setOpen] = React.useState(false)
  const close = React.useCallback(() => setOpen(false), [])
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent align={align} side={side} sideOffset={sideOffset} className={contentClassName} style={contentStyle} showArrow={showArrow}>
        <ActionPopoverContext.Provider value={{ close }}>{children}</ActionPopoverContext.Provider>
      </PopoverContent>
    </Popover>
  )
}

export function ActionPopoverGroup({
  title,
  children,
  className,
}: {
  title?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("px-1 py-1", className)}>
      {title && (
        <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">{title}</div>
      )}
      <div className="flex flex-col">{children}</div>
    </div>
  )
}

export function ActionPopoverDivider({ className }: { className?: string }) {
  return <div className={cn("h-px bg-(--color-border-default) my-1 mx-1", className)} />
}