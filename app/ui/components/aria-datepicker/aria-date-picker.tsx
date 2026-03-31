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
  /** Override locale to change segment order. "en-US" = MM/DD/YYYY, "en-GB" = DD/MM/YYYY */
  locale?: string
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
  locale: localeProp,
}: AriaDatePickerComponentProps) {
  const [open, setOpen] = React.useState(false)
  const { locale: localeDefault } = useLocale()
  const locale = localeProp ?? localeDefault

  const calValue = React.useMemo(() => value ? toCalDate(value) : null, [value])

  const ariaProps: AriaDatePickerProps<DateValue> = {
    value: calValue,
    onChange: (v) => onChange?.(v ? fromCalDate(v) : null),
    isDisabled: disabled,
    granularity: "day",
  }

  const fieldState = useDateFieldState({ ...ariaProps, locale, createCalendar })
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const { fieldProps } = useDateField(ariaProps, fieldState, fieldRef)

  const state = useDatePickerState(ariaProps)
  const groupRef = React.useRef<HTMLDivElement>(null)
  const { groupProps } = useDatePicker(ariaProps, state, groupRef)

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div
        {...groupProps}
        ref={groupRef}
        className={cn(
          "flex h-9 items-center gap-1 rounded-(--input-radius) border border-(--input-border-color) bg-(--input-bg) px-3 shadow-(--input-shadow) cursor-text",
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
