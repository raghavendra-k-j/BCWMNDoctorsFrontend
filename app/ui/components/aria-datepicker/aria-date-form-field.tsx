"use client"

import * as React from "react"
import { Observer } from "mobx-react-lite"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import { AriaDatePicker } from "./aria-date-picker"

export interface AriaDateFormFieldProps {
  label: string
  field: FieldState<Date | null>
  id?: string
  required?: boolean
  description?: React.ReactNode
  className?: string
  clearable?: boolean
  clearText?: string
  fromYear?: number
  toYear?: number
  disabled?: boolean
}

export function AriaDateFormField({
  label,
  field,
  id,
  required,
  description,
  className,
  clearable,
  clearText = "Clear",
  fromYear,
  toYear,
  disabled,
}: AriaDateFormFieldProps) {
  return (
    <Field className={cn("gap-1", className)}>
      <div className="flex items-center justify-between">
        <FieldLabel htmlFor={id}>
          {label}
          {required && <FieldReqMark />}
        </FieldLabel>
        {clearable && (
          <Observer>
            {() => field.value && !(disabled || field.isDisabled) ? (
              <button
                type="button"
                onClick={() => field.set(null)}
                className="text-xs text-primary hover:underline"
              >
                {clearText}
              </button>
            ) : null}
          </Observer>
        )}
      </div>

      <Observer>
        {() => (
          <AriaDatePicker
            value={field.value}
            onChange={(v) => { field.set(v); field.touch() }}
            disabled={disabled || field.isDisabled}
            className="w-full"
            fromYear={fromYear}
            toYear={toYear}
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
