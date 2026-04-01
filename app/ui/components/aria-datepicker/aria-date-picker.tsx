"use client"

import * as React from "react"
import { useDateField, useDatePicker } from "@react-aria/datepicker"
import { useDateFieldState, useDatePickerState } from "@react-stately/datepicker"
import { createCalendar, CalendarDate } from "@internationalized/date"
import type { DateValue } from "@react-aria/datepicker"
import type { AriaDatePickerProps } from "@react-aria/datepicker"
import { useLocale } from "@react-aria/i18n"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover"
import { Calendar } from "@/ui/components/calendar"
import { Segment } from "./aria-field"

export interface AriaDatePickerComponentProps {
  value?: Date | null
  onChange?: (date: Date | null) => void
  className?: string
  disabled?: boolean
  fromYear?: number
  toYear?: number
}

function toCalDate(d: Date): CalendarDate {
  return new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
}
function fromCalDate(d: DateValue): Date {
  return new Date(d.year, d.month - 1, d.day)
}

export function AriaDatePicker({
  value,
  onChange,
  className,
  disabled = false,
  fromYear = 1900,
  toYear = new Date().getFullYear() + 10,
}: AriaDatePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const { locale } = useLocale()

  const calValue = React.useMemo(() => value ? toCalDate(value) : null, [value])

  const ariaProps: AriaDatePickerProps<DateValue> = {
    value: calValue,
    onChange: (v) => onChange?.(v ? fromCalDate(v) : null),
    isDisabled: disabled,
    granularity: "day",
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

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled}
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-tertiary hover:text-default transition-colors outline-none">
              <CalendarIcon className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value ?? undefined}
              onSelect={(d) => { onChange?.(d ?? null); setOpen(false) }}
              captionLayout="dropdown"
              startMonth={new Date(fromYear, 0)}
              endMonth={new Date(toYear, 11)}
              defaultMonth={value ?? undefined}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
