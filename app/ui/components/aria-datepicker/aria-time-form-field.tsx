"use client"

import * as React from "react"
import { Observer } from "mobx-react-lite"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import type { TimeValue } from "@/core/utils/date-input-format"
import { AriaTimePicker } from "./aria-time-picker"

export interface AriaTimeFormFieldProps {
  label: string
  field: FieldState<TimeValue | null>
  id?: string
  required?: boolean
  description?: React.ReactNode
  className?: string
  use12Hour?: boolean
  disabled?: boolean
}

export function AriaTimeFormField({
  label,
  field,
  id,
  required,
  description,
  className,
  use12Hour = true,
  disabled,
}: AriaTimeFormFieldProps) {
  return (
    <Field className={cn("gap-1", className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <FieldReqMark />}
      </FieldLabel>

      <Observer>
        {() => (
          <AriaTimePicker
            value={field.value}
            onChange={(v) => { field.set(v); field.touch() }}
            disabled={disabled || field.isDisabled}
            use12Hour={use12Hour}
            className="w-full"
          />
        )}
      </Observer>

      {description && <FieldDescription>{description}</FieldDescription>}

      <Observer>
        {() => field.errorMessage ? (
          <FieldError errors={[{ message: field.errorMessage }]} />
        ) : null}
      </Observer>
    </Field>
  )
}
