"use client"

import * as React from "react"
import { useDateField, useTimeField } from "@react-aria/datepicker"
import { useDateFieldState, useTimeFieldState } from "@react-stately/datepicker"
import { createCalendar, CalendarDateTime, Time } from "@internationalized/date"
import type { DateValue, TimeValue } from "@react-aria/datepicker"
import type { AriaDatePickerProps, AriaTimeFieldProps } from "@react-aria/datepicker"
import { useLocale } from "@react-aria/i18n"
import { CalendarClock } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Calendar } from "@/ui/components/calendar"
import { Button } from "@/ui/components/button"
import { Segment } from "./aria-field"

export interface AriaDateTimePickerComponentProps {
  value?: Date | null
  onChange?: (date: Date | null) => void
  use12Hour?: boolean
  className?: string
  disabled?: boolean
  fromYear?: number
  toYear?: number
}

function toCalDT(d: Date) {
  return new CalendarDateTime(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes())
}

export function AriaDateTimePicker({
  value,
  onChange,
  use12Hour = true,
  className,
  disabled = false,
  fromYear = 1900,
  toYear = new Date().getFullYear() + 10,
}: AriaDateTimePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const { locale } = useLocale()
  const [draftDate, setDraftDate] = React.useState<Date | undefined>(value ?? undefined)
  const [draftTime, setDraftTime] = React.useState<{ hours: number; minutes: number } | null>(
    value ? { hours: value.getHours(), minutes: value.getMinutes() } : null
  )

  React.useEffect(() => {
    setDraftDate(value ?? undefined)
    setDraftTime(value ? { hours: value.getHours(), minutes: value.getMinutes() } : null)
  }, [value])

  const calValue = React.useMemo(() => value ? toCalDT(value) : null, [value])

  const mainProps: AriaDatePickerProps<DateValue> = {
    value: calValue,
    onChange: (v) => {
      if (!v) { onChange?.(null); return }
      const dt = v as CalendarDateTime
      onChange?.(new Date(dt.year, dt.month - 1, dt.day, dt.hour ?? 0, dt.minute ?? 0))
    },
    isDisabled: disabled,
    granularity: "minute",
    hourCycle: use12Hour ? 12 : 24,
  }
  const fieldState = useDateFieldState({ ...mainProps, locale, createCalendar })
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps } = useDateField(mainProps, fieldState, fieldRef)

  const draftTimeValue = React.useMemo(
    () => draftTime ? new Time(draftTime.hours, draftTime.minutes) : null,
    [draftTime?.hours, draftTime?.minutes]
  )

  const timeAriaProps: AriaTimeFieldProps<TimeValue> = {
    value: draftTimeValue,
    onChange: (v) => setDraftTime(v ? { hours: v.hour, minutes: v.minute } : null),
    hourCycle: use12Hour ? 12 : 24,
    granularity: "minute",
  }
  const timeState = useTimeFieldState({ ...timeAriaProps, locale })
  const timeRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps: timeFieldProps } = useTimeField(timeAriaProps, timeState, timeRef)

  const handleDone = () => {
    if (draftDate) {
      const d = new Date(draftDate)
      d.setHours(draftTime?.hours ?? 0, draftTime?.minutes ?? 0, 0, 0)
      onChange?.(d)
    }
    setOpen(false)
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div
        className={cn(
          "flex h-9 items-center gap-1 rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3 shadow-(--input-shadow)",
          "focus-within:ring-2 focus-within:ring-(--input-ring-color)/50",
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        <div {...fieldProps} ref={fieldRef} className="flex items-center gap-[1px] flex-1 min-w-0">
          {fieldState.segments.map((seg, i) => <Segment key={i} segment={seg} state={fieldState} />)}
        </div>

        <Popover open={open} onOpenChange={(o) => {
          if (o) {
            setDraftDate(value ?? undefined)
            setDraftTime(value ? { hours: value.getHours(), minutes: value.getMinutes() } : null)
          }
          setOpen(o)
        }}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled}
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none">
              <CalendarClock className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single" selected={draftDate} onSelect={setDraftDate}
              captionLayout="dropdown"
              startMonth={new Date(fromYear, 0)} endMonth={new Date(toYear, 11)}
              defaultMonth={draftDate} autoFocus
            />
            <div className="border-t border-(--popover-border-color) px-4 py-3 flex items-center gap-3">
              <span className="text-sm font-medium text-default shrink-0">Time</span>
              <div {...timeFieldProps} ref={timeRef}
                className="flex h-9 flex-1 items-center gap-[1px] rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3">
                {timeState.segments.map((seg, i) => <Segment key={i} segment={seg} state={timeState} />)}
              </div>
            </div>
            <div className="flex justify-between border-t border-(--popover-border-color) px-4 py-2">
              <Button type="button" size="sm" variant="ghost" onClick={() => { onChange?.(null); setOpen(false) }}>Clear</Button>
              <Button type="button" size="sm" onClick={handleDone} disabled={!draftDate}>Done</Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
