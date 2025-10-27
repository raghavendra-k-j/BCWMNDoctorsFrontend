"use client"

import {
  Field,
  FieldError,
  FieldLabel,
  FieldReqMark,
} from "@/ui/components/field/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select/select"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"
import { Observer } from "mobx-react-lite"
import { forwardRef, type ReactNode } from "react"

export interface SelectFieldProps<
  TValue,
  TOption = TValue,
  TOptionKey extends string | number = string
> {
  label: string
  required?: boolean
  field: InputValue<TValue>
  name?: string
  id?: string
  options: TOption[]
  placeholder?: string
  className?: string
  valueGetter?: (value: TValue) => TOptionKey | ""
  valueSetter?: (optionValue: TOptionKey) => TValue
  optionValueGetter?: (option: TOption) => TOptionKey
  optionLabelGetter?: (option: TOption) => ReactNode
  clearable?: boolean
  clearableLabel?: string
  optionRenderer?: (option: TOption) => ReactNode
  disabled?: boolean
}

export const SelectField = forwardRef<
  HTMLButtonElement,
  SelectFieldProps<any, any, any>
>(
  (
    {
      label,
      required,
      field,
      name,
      id,
      options,
      placeholder = "Select an option",
      className,
      valueGetter,
      valueSetter,
      optionValueGetter = (o: any) => (o?.value ?? o),
      optionLabelGetter = (o: any) => (o?.label ?? String(o)),
      clearable,
      clearableLabel,
      optionRenderer,
      disabled,
    },
    ref
  ) => {
    const effectiveClearableLabel = clearableLabel || placeholder

    return (
      <Field className={cn("gap-1", className)}>
        <FieldLabel htmlFor={id}>
          {label}
          {required && <FieldReqMark />}
        </FieldLabel>

        <Observer>
          {() => {
            const selectValue =
              field.value == null
                ? clearable
                  ? "__clear__"
                  : ""
                : String(valueGetter ? valueGetter(field.value) : field.value)

            const handleChange = (val: string) => {
              if (clearable && val === "__clear__") {
                field.set(null as any)
              } else if (valueSetter) {
                field.set(valueSetter(val as any))
              } else {
                field.set(val as any)
              }
            }

            return (
              <Select
                value={selectValue}
                onValueChange={handleChange}
                name={name}
                disabled={disabled}
              >
                <SelectTrigger ref={ref} id={id}>
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>

                <SelectContent>
                  {clearable && (
                    <SelectItem key="__clear__" value="__clear__">
                      {effectiveClearableLabel}
                    </SelectItem>
                  )}
                  {options.map((option) => {
                    const val = String(optionValueGetter(option))
                    const label =
                      optionRenderer?.(option) ?? optionLabelGetter(option)
                    return (
                      <SelectItem key={val} value={val}>
                        {label}
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            )
          }}
        </Observer>

        <Observer>
          {() => (field.error ? <FieldError>{field.error}</FieldError> : null)}
        </Observer>
      </Field>
    )
  }
)

SelectField.displayName = "SelectField"
