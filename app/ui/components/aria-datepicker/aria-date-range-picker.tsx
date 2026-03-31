"use client"

import * as React from "react"
import { useDateField, useDateRangePicker } from "@react-aria/datepicker"
import { useDateFieldState, useDateRangePickerState } from "@react-stately/datepicker"
import { createCalendar, CalendarDate } from "@internationalized/date"
import type { DateValue } from "@react-aria/datepicker"
import type { AriaDateRangePickerProps } from "@react-aria/datepicker"
import type { RangeValue } from "@react-types/shared"
import { useLocale } from "@react-aria/i18n"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Calendar } from "@/ui/components/calendar"
import { Button } from "@/ui/components/button"
import { Segment } from "./aria-field"
import type { DateRange as DayPickerRange } from "react-day-picker"

export interface AriaDateRangePickerComponentProps {
  value?: { from: Date; to: Date } | null
  onChange?: (range: { from: Date; to: Date } | null) => void
  className?: string
  disabled?: boolean
  fromYear?: number
  toYear?: number
}

function toCalDate(d: Date) {
  return new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
}
function fromCalDate(d: DateValue): Date {
  return new Date(d.year, d.month - 1, d.day)
}

export function AriaDateRangePicker({
  value,
  onChange,
  className,
  disabled = false,
  fromYear = 1900,
  toYear = new Date().getFullYear() + 10,
}: AriaDateRangePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const { locale } = useLocale()
  const [draft, setDraft] = React.useState<DayPickerRange | undefined>(
    value ? { from: value.from, to: value.to } : undefined
  )

  const ariaValue = React.useMemo<RangeValue<DateValue> | null>(
    () => value ? { start: toCalDate(value.from), end: toCalDate(value.to) } : null,
    [value?.from, value?.to]
  )

  const ariaProps: AriaDateRangePickerProps<DateValue> = {
    value: ariaValue,
    onChange: (v) => onChange?.(v ? { from: fromCalDate(v.start), to: fromCalDate(v.end) } : null),
    isDisabled: disabled,
    granularity: "day",
  }

  const state = useDateRangePickerState(ariaProps)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const { groupProps } = useDateRangePicker(ariaProps, state, groupRef)

  // Individual date fields for start/end
  const startProps = { value: ariaValue?.start ?? null, isDisabled: disabled, granularity: "day" as const }
  const startFieldState = useDateFieldState({ ...startProps, locale, createCalendar })
  const startRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: startFieldProps } = useDateField(startProps, startFieldState, startRef)

  const endProps = { value: ariaValue?.end ?? null, isDisabled: disabled, granularity: "day" as const }
  const endFieldState = useDateFieldState({ ...endProps, locale, createCalendar })
  const endRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: endFieldProps } = useDateField(endProps, endFieldState, endRef)

  const handleCalendarSelect = (range: DayPickerRange | undefined) => {
    setDraft(range)
    if (range?.from && range?.to) {
      onChange?.({ from: range.from, to: range.to })
      setOpen(false)
    }
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div
        {...groupProps}
        ref={groupRef}
        className={cn(
          "flex h-9 items-center gap-1 rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3 shadow-(--input-shadow)",
          "focus-within:ring-2 focus-within:ring-(--input-ring-color)/50",
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        <div {...startFieldProps} ref={startRef} className="flex items-center gap-[1px]">
          {startFieldState.segments.map((seg, i) => <Segment key={i} segment={seg} state={startFieldState} />)}
        </div>
        <span className="text-tertiary px-1 text-sm select-none">–</span>
        <div {...endFieldProps} ref={endRef} className="flex items-center gap-[1px] flex-1">
          {endFieldState.segments.map((seg, i) => <Segment key={i} segment={seg} state={endFieldState} />)}
        </div>

        <Popover open={open} onOpenChange={(o) => {
          if (o) setDraft(value ? { from: value.from, to: value.to } : undefined)
          setOpen(o)
        }}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled}
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none">
              <CalendarIcon className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range" selected={draft} onSelect={handleCalendarSelect}
              captionLayout="dropdown"
              startMonth={new Date(fromYear, 0)} endMonth={new Date(toYear, 11)}
              defaultMonth={draft?.from ?? new Date()} numberOfMonths={2} autoFocus
            />
            <div className="flex items-center justify-between border-t border-(--popover-border-color) px-4 py-2">
              <div className="flex gap-1">
                <Button type="button" size="sm" variant="ghost" onClick={() => {
                  const t = new Date(); onChange?.({ from: t, to: t }); setOpen(false)
                }}>Today</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => {
                  const t = new Date(); const w = new Date(t); w.setDate(t.getDate() - 6)
                  onChange?.({ from: w, to: t }); setOpen(false)
                }}>Last 7 days</Button>
              </div>
              <Button type="button" size="sm" variant="ghost" onClick={() => { onChange?.(null); setOpen(false) }}>Clear</Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
