"use client"

import * as React from "react"
import { useTimeField } from "@react-aria/datepicker"
import { useTimeFieldState } from "@react-stately/datepicker"
import { Time } from "@internationalized/date"
import type { TimeValue } from "@react-aria/datepicker"
import type { AriaTimeFieldProps } from "@react-aria/datepicker"
import { useLocale } from "@react-aria/i18n"
import { ChevronUp, ChevronDown, Clock } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Segment } from "./aria-field"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Button } from "@/ui/components/button"

export interface AriaTimePickerProps {
  value?: { hours: number; minutes: number } | null
  onChange?: (time: { hours: number; minutes: number } | null) => void
  use12Hour?: boolean
  className?: string
  disabled?: boolean
}

// ─── Stepper column ──────────────────────────────────────────────────────────

function StepperColumn({
  label,
  value,
  onUp,
  onDown,
  peekAbove,
  peekBelow,
}: {
  label: string
  value: string
  onUp: () => void
  onDown: () => void
  peekAbove: string
  peekBelow: string
}) {
  return (
    <div className="flex flex-col items-center w-12">
      <span className="text-[10px] font-medium text-tertiary uppercase tracking-wide mb-1">
        {label}
      </span>
      <button type="button" onClick={onUp}
        className="flex h-7 w-full items-center justify-center rounded text-tertiary hover:bg-primary-50 hover:text-primary transition-colors">
        <ChevronUp className="h-4 w-4" />
      </button>
      <div className="flex h-6 w-full items-center justify-center text-xs text-tertiary select-none">
        {peekAbove}
      </div>
      <div className="flex h-9 w-full items-center justify-center rounded-md bg-primary text-white text-sm font-semibold select-none">
        {value}
      </div>
      <div className="flex h-6 w-full items-center justify-center text-xs text-tertiary select-none">
        {peekBelow}
      </div>
      <button type="button" onClick={onDown}
        className="flex h-7 w-full items-center justify-center rounded text-tertiary hover:bg-primary-50 hover:text-primary transition-colors">
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

export function AriaTimePicker({
  value,
  onChange,
  use12Hour = true,
  className,
  disabled = false,
}: AriaTimePickerProps) {
  const [open, setOpen] = React.useState(false)
  const { locale } = useLocale()

  const ariaValue = React.useMemo(
    () => value ? new Time(value.hours, value.minutes) : null,
    [value?.hours, value?.minutes]
  )

  const ariaProps: AriaTimeFieldProps<TimeValue> = {
    value: ariaValue,
    onChange: (v) => onChange?.(v ? { hours: v.hour, minutes: v.minute } : null),
    isDisabled: disabled,
    hourCycle: use12Hour ? 12 : 24,
    granularity: "minute",
  }

  const state = useTimeFieldState({ ...ariaProps, locale })
  const ref = React.useRef<HTMLDivElement>(null)
  const { fieldProps } = useTimeField(ariaProps, state, ref)

  // ── Stepper values ───────────────────────────────────────────────────────
  const h24 = value?.hours ?? 0
  const min = value?.minutes ?? 0
  const period = h24 >= 12 ? "PM" : "AM"
  const displayHour = use12Hour ? (h24 % 12 || 12) : h24
  const maxHour = use12Hour ? 12 : 23

  const peekHourAbove = use12Hour
    ? (displayHour === 1 ? 12 : displayHour - 1).toString().padStart(2, "0")
    : (h24 === 0 ? 23 : h24 - 1).toString().padStart(2, "0")
  const peekHourBelow = use12Hour
    ? (displayHour === maxHour ? 1 : displayHour + 1).toString().padStart(2, "0")
    : (h24 === 23 ? 0 : h24 + 1).toString().padStart(2, "0")
  const peekMinAbove = (min === 0 ? 59 : min - 1).toString().padStart(2, "0")
  const peekMinBelow = (min === 59 ? 0 : min + 1).toString().padStart(2, "0")

  const buildTime = (h: number, m: number) => ({ hours: h, minutes: m })

  const stepHour = (dir: 1 | -1) => {
    if (use12Hour) {
      let h12 = displayHour + dir
      if (h12 > 12) h12 = 1
      if (h12 < 1) h12 = 12
      const newH24 = period === "AM" ? (h12 === 12 ? 0 : h12) : (h12 === 12 ? 12 : h12 + 12)
      onChange?.(buildTime(newH24, min))
    } else {
      let h = h24 + dir
      if (h > 23) h = 0
      if (h < 0) h = 23
      onChange?.(buildTime(h, min))
    }
  }

  const stepMinute = (dir: 1 | -1) => {
    let m = min + dir
    if (m > 59) m = 0
    if (m < 0) m = 59
    onChange?.(buildTime(h24, m))
  }

  const togglePeriod = (p: string) => {
    const newH = p === "AM" ? (h24 >= 12 ? h24 - 12 : h24) : (h24 < 12 ? h24 + 12 : h24)
    onChange?.(buildTime(newH, min))
  }

  return (
    <div
      className={cn(
        "flex h-9 items-center gap-1 rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3 shadow-(--input-shadow)",
        "focus-within:ring-2 focus-within:ring-(--input-ring-color)/50",
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      {/* Segment typing */}
      <div {...fieldProps} ref={ref} className="flex items-center gap-[1px] flex-1">
        {state.segments.map((seg, i) => (
          <Segment key={i} segment={seg} state={state} />
        ))}
      </div>

      {/* Clock icon → opens visual time picker */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none"
          >
            <Clock className="h-4 w-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4" align="start">
          <div className="flex items-start gap-3">
            <StepperColumn
              label="Hour"
              value={displayHour.toString().padStart(2, "0")}
              onUp={() => stepHour(-1)}
              onDown={() => stepHour(1)}
              peekAbove={peekHourAbove}
              peekBelow={peekHourBelow}
            />

            <div className="flex items-center self-center pb-1 text-lg font-bold text-tertiary mt-8">:</div>

            <StepperColumn
              label="Min"
              value={min.toString().padStart(2, "0")}
              onUp={() => stepMinute(-1)}
              onDown={() => stepMinute(1)}
              peekAbove={peekMinAbove}
              peekBelow={peekMinBelow}
            />

            {use12Hour && (
              <div className="flex flex-col items-center gap-1 w-12 mt-7 ml-1">
                <span className="text-[10px] font-medium text-tertiary uppercase tracking-wide mb-1">AM/PM</span>
                {["AM", "PM"].map((p) => (
                  <button key={p} type="button" onClick={() => togglePeriod(p)}
                    className={cn(
                      "w-full rounded-md py-1.5 text-sm font-medium transition-colors",
                      p === period ? "bg-primary text-white" : "text-tertiary hover:bg-primary-50 hover:text-primary"
                    )}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 flex justify-between border-t border-(--popover-border-color) pt-3">
            <Button type="button" size="sm" variant="ghost" onClick={() => { onChange?.(null); setOpen(false) }}>
              Clear
            </Button>
            <Button type="button" size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
