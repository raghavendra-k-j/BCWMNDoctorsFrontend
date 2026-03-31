"use client"

import * as React from "react"
import { useDateField, useDateRangePicker, useTimeField } from "@react-aria/datepicker"
import { useDateFieldState, useDateRangePickerState, useTimeFieldState } from "@react-stately/datepicker"
import { createCalendar, CalendarDateTime, Time } from "@internationalized/date"
import type { DateValue, TimeValue } from "@react-aria/datepicker"
import type { AriaDateRangePickerProps, AriaTimeFieldProps } from "@react-aria/datepicker"
import type { RangeValue } from "@react-types/shared"
import { useLocale } from "@react-aria/i18n"
import { CalendarClock } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Calendar } from "@/ui/components/calendar"
import { Button } from "@/ui/components/button"
import { Segment } from "./aria-field"
import type { DateRange as DayPickerRange } from "react-day-picker"

export interface AriaDateTimeRangePickerComponentProps {
  value?: { from: Date; to: Date } | null
  onChange?: (range: { from: Date; to: Date } | null) => void
  use12Hour?: boolean
  className?: string
  disabled?: boolean
  fromYear?: number
  toYear?: number
}

function toCalDT(d: Date) {
  return new CalendarDateTime(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes())
}
function fromCalDT(d: DateValue): Date {
  const dt = d as CalendarDateTime
  return new Date(dt.year, dt.month - 1, dt.day, dt.hour ?? 0, dt.minute ?? 0)
}

export function AriaDateTimeRangePicker({
  value,
  onChange,
  use12Hour = true,
  className,
  disabled = false,
  fromYear = 1900,
  toYear = new Date().getFullYear() + 10,
}: AriaDateTimeRangePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const { locale } = useLocale()
  const [draftRange, setDraftRange] = React.useState<DayPickerRange | undefined>(
    value ? { from: value.from, to: value.to } : undefined
  )
  const [fromTime, setFromTime] = React.useState<{ hours: number; minutes: number } | null>(
    value ? { hours: value.from.getHours(), minutes: value.from.getMinutes() } : null
  )
  const [toTime, setToTime] = React.useState<{ hours: number; minutes: number } | null>(
    value ? { hours: value.to.getHours(), minutes: value.to.getMinutes() } : null
  )

  const ariaValue = React.useMemo<RangeValue<DateValue> | null>(
    () => value ? { start: toCalDT(value.from), end: toCalDT(value.to) } : null,
    [value?.from, value?.to]
  )

  const ariaProps: AriaDateRangePickerProps<DateValue> = {
    value: ariaValue,
    onChange: (v) => onChange?.(v ? { from: fromCalDT(v.start), to: fromCalDT(v.end) } : null),
    isDisabled: disabled,
    granularity: "minute",
    hourCycle: use12Hour ? 12 : 24,
  }

  const state = useDateRangePickerState(ariaProps)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const { groupProps } = useDateRangePicker(ariaProps, state, groupRef)

  const startProps = { value: ariaValue?.start ?? null, isDisabled: disabled, granularity: "minute" as const, hourCycle: (use12Hour ? 12 : 24) as 12 | 24 }
  const startFieldState = useDateFieldState({ ...startProps, locale, createCalendar })
  const startRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: startFieldProps } = useDateField(startProps, startFieldState, startRef)

  const endProps = { value: ariaValue?.end ?? null, isDisabled: disabled, granularity: "minute" as const, hourCycle: (use12Hour ? 12 : 24) as 12 | 24 }
  const endFieldState = useDateFieldState({ ...endProps, locale, createCalendar })
  const endRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: endFieldProps } = useDateField(endProps, endFieldState, endRef)

  const fromTimeValue = React.useMemo(
    () => fromTime ? new Time(fromTime.hours, fromTime.minutes) : null,
    [fromTime?.hours, fromTime?.minutes]
  )
  const toTimeValue = React.useMemo(
    () => toTime ? new Time(toTime.hours, toTime.minutes) : null,
    [toTime?.hours, toTime?.minutes]
  )

  const fromTimeProps: AriaTimeFieldProps<TimeValue> = {
    value: fromTimeValue,
    onChange: (v) => setFromTime(v ? { hours: v.hour, minutes: v.minute } : null),
    hourCycle: use12Hour ? 12 : 24, granularity: "minute",
  }
  const fromTimeState = useTimeFieldState({ ...fromTimeProps, locale })
  const fromTimeRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: fromTimeFieldProps } = useTimeField(fromTimeProps, fromTimeState, fromTimeRef)

  const toTimeProps: AriaTimeFieldProps<TimeValue> = {
    value: toTimeValue,
    onChange: (v) => setToTime(v ? { hours: v.hour, minutes: v.minute } : null),
    hourCycle: use12Hour ? 12 : 24, granularity: "minute",
  }
  const toTimeState = useTimeFieldState({ ...toTimeProps, locale })
  const toTimeRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: toTimeFieldProps } = useTimeField(toTimeProps, toTimeState, toTimeRef)

  const bothSelected = Boolean(draftRange?.from && draftRange?.to)

  const handleApply = () => {
    if (draftRange?.from && draftRange?.to) {
      const from = new Date(draftRange.from)
      from.setHours(fromTime?.hours ?? 0, fromTime?.minutes ?? 0, 0, 0)
      const to = new Date(draftRange.to)
      to.setHours(toTime?.hours ?? 23, toTime?.minutes ?? 59, 0, 0)
      onChange?.({ from, to })
    }
    setOpen(false)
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
          if (o) {
            setDraftRange(value ? { from: value.from, to: value.to } : undefined)
            setFromTime(value ? { hours: value.from.getHours(), minutes: value.from.getMinutes() } : null)
            setToTime(value ? { hours: value.to.getHours(), minutes: value.to.getMinutes() } : null)
          }
          setOpen(o)
        }}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled}
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none">
              <CalendarClock className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto max-w-[90vw] p-0" align="start">
            <Calendar
              mode="range" selected={draftRange} onSelect={setDraftRange}
              captionLayout="dropdown"
              startMonth={new Date(fromYear, 0)} endMonth={new Date(toYear, 11)}
              defaultMonth={draftRange?.from ?? new Date()} numberOfMonths={2} autoFocus
            />
            {bothSelected && (
              <div className="border-t border-(--popover-border-color) px-4 py-3 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-default w-20 shrink-0">Start time</span>
                  <div {...fromTimeFieldProps} ref={fromTimeRef}
                    className="flex h-9 flex-1 items-center gap-[1px] rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3">
                    {fromTimeState.segments.map((seg, i) => <Segment key={i} segment={seg} state={fromTimeState} />)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-default w-20 shrink-0">End time</span>
                  <div {...toTimeFieldProps} ref={toTimeRef}
                    className="flex h-9 flex-1 items-center gap-[1px] rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3">
                    {toTimeState.segments.map((seg, i) => <Segment key={i} segment={seg} state={toTimeState} />)}
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-(--popover-border-color) px-4 py-2">
              <Button type="button" size="sm" variant="ghost" onClick={() => {
                const t = new Date()
                setDraftRange({ from: t, to: t })
                setFromTime({ hours: 0, minutes: 0 })
                setToTime({ hours: 23, minutes: 59 })
              }}>Today</Button>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="ghost" onClick={() => { onChange?.(null); setOpen(false) }}>Clear</Button>
                <Button type="button" size="sm" onClick={handleApply} disabled={!bothSelected}>Apply</Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
