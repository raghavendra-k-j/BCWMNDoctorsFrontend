"use client"

import * as React from "react"
import { useDateField, useDatePicker } from "@react-aria/datepicker"
import { useDateFieldState, useDatePickerState } from "@react-stately/datepicker"
import { createCalendar, CalendarDate, parseDate } from "@internationalized/date"
import type { DateValue } from "@react-aria/datepicker"
import type { AriaDatePickerProps } from "@react-aria/datepicker"
import { useLocale } from "@react-aria/i18n"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Calendar } from "@/ui/components/calendar"
import { Segment } from "./aria-field"
import { facilityConfig } from "@/core/config/facility-config"

export interface AriaDatePickerComponentProps {
  value?: Date | null
  onChange?: (date: Date | null) => void
  className?: string
  disabled?: boolean
  fromYear?: number
  toYear?: number
  /** Override locale to control date format. e.g. "en-US" = MM/DD/YYYY, "en-GB" = DD/MM/YYYY */
  locale?: string
  /** Minimum selectable date as YYYY-MM-DD string */
  min?: string
  /** Maximum selectable date as YYYY-MM-DD string */
  max?: string
}

/** Maps a dayjs-style date format string to a BCP-47 locale that produces the same segment order */
function dateFormatToLocale(format: string): string {
  const upper = format.toUpperCase()
  if (upper.startsWith("YYYY")) return "sv-SE"  // ISO: YYYY-MM-DD
  if (upper.startsWith("MM"))   return "en-US"  // US:  MM/DD/YYYY
  return "en-GB"                                 // default: DD/MM/YYYY
}

function toCalDate(d: Date): CalendarDate {
  return new CalendarDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
}
function fromCalDate(d: DateValue): Date {
  return new Date(Date.UTC(d.year, d.month - 1, d.day))
}

export function AriaDatePicker({
  value,
  onChange,
  className,
  disabled = false,
  fromYear = 1900,
  toYear = new Date().getFullYear() + 10,
  locale: localeProp,
  min,
  max,
}: AriaDatePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const [calendarMonth, setCalendarMonth] = React.useState<Date>(() => value ?? new Date())
  const { locale: systemLocale } = useLocale()

  const locale = React.useMemo(() => {
    if (localeProp) return localeProp
    try { return dateFormatToLocale(facilityConfig.dateFormat) } catch { return systemLocale }
  }, [localeProp, systemLocale])

  const calValue = React.useMemo(() => value ? toCalDate(value) : null, [value])

  const minCalDate = React.useMemo(() => min ? parseDate(min) : undefined, [min])
  const maxCalDate = React.useMemo(() => max ? parseDate(max) : undefined, [max])

  const ariaProps: AriaDatePickerProps<DateValue> = {
    value: calValue,
    onChange: (v) => onChange?.(v ? fromCalDate(v) : null),
    isDisabled: disabled,
    granularity: "day",
    minValue: minCalDate,
    maxValue: maxCalDate,
  }

  const state = useDatePickerState(ariaProps)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const { groupProps, fieldProps: pickerFieldProps } = useDatePicker(ariaProps, state, groupRef)

  const fieldState = useDateFieldState({ ...pickerFieldProps, locale, createCalendar })
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps } = useDateField(pickerFieldProps, fieldState, fieldRef)

  // When the user partially fills the field (some segments filled, some placeholder),
  // React Aria doesn't fire onChange — so the external controlled value stays stale
  // and fights back to restore the cleared segment on next render. Fix: detect partial
  // state and immediately sync null to the parent so the controlled value matches.
  const hasPartialInput = React.useMemo(() => {
    const numeric = fieldState.segments.filter(s => s.type !== 'literal')
    return numeric.some(s => !s.isPlaceholder) && numeric.some(s => s.isPlaceholder)
  }, [fieldState.segments])

  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange
  React.useEffect(() => {
    if (hasPartialInput) onChangeRef.current?.(null)
  }, [hasPartialInput])

  // Sync calendar navigation to selected value when popover opens
  React.useEffect(() => {
    if (open) setCalendarMonth(value ?? new Date())
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // When popover closes without a date click, commit year/month navigation to the existing date
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && value) {
      const newYear = calendarMonth.getFullYear()
      const newMonth = calendarMonth.getMonth()
      if (value.getUTCFullYear() !== newYear || value.getUTCMonth() !== newMonth) {
        const day = value.getUTCDate()
        const maxDay = new Date(newYear, newMonth + 1, 0).getDate()
        onChange?.(new Date(Date.UTC(newYear, newMonth, Math.min(day, maxDay))))
      }
    }
    setOpen(nextOpen)
  }

  // Convert UTC-stored date to local-midnight for DayPicker display
  const calendarSelected = React.useMemo(() => {
    if (!value) return undefined
    return new Date(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate())
  }, [value])

  // Today button: check if today falls within min/max bounds
  const isTodayDisabled = React.useMemo(() => {
    const t = new Date()
    const todayUtc = new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()))
    if (minCalDate) {
      const minD = new Date(Date.UTC(minCalDate.year, minCalDate.month - 1, minCalDate.day))
      if (todayUtc < minD) return true
    }
    if (maxCalDate) {
      const maxD = new Date(Date.UTC(maxCalDate.year, maxCalDate.month - 1, maxCalDate.day))
      if (todayUtc > maxD) return true
    }
    return false
  }, [minCalDate, maxCalDate])

  const handleTodayClick = () => {
    const t = new Date()
    onChange?.(new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())))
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
        <div {...fieldProps} ref={fieldRef} className="flex items-center gap-[1px] flex-1">
          {fieldState.segments.map((seg, i) => (
            <Segment key={i} segment={seg} state={fieldState} />
          ))}
        </div>

        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled}
              className="ml-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none">
              <CalendarIcon className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={calendarSelected}
              onSelect={(d) => {
                if (!d) { onChange?.(null); setOpen(false); return }
                onChange?.(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
                setOpen(false)
              }}
              month={calendarMonth}
              onMonthChange={setCalendarMonth}
              captionLayout="dropdown"
              startMonth={min ? new Date(minCalDate!.year, minCalDate!.month - 1) : new Date(fromYear, 0)}
              endMonth={max ? new Date(maxCalDate!.year, maxCalDate!.month - 1) : new Date(toYear, 11)}
              disabled={[
                ...(min ? [{ before: new Date(minCalDate!.year, minCalDate!.month - 1, minCalDate!.day) }] : []),
                ...(max ? [{ after: new Date(maxCalDate!.year, maxCalDate!.month - 1, maxCalDate!.day) }] : []),
              ]}
              autoFocus
            />
            <div className="border-t px-3 py-2 flex justify-end">
              <button
                type="button"
                disabled={isTodayDisabled}
                onClick={handleTodayClick}
                className="cursor-pointer text-xs font-medium text-primary hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Today
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
