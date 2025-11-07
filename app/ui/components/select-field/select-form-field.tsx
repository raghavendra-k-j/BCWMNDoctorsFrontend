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
import { forwardRef, type ReactNode } from "react"
import { Controller, type Control, type FieldValues, type Path, type RegisterOptions } from "react-hook-form"

export interface SelectFormFieldProps<
  T extends FieldValues,
  TOption = any,
  TOptionKey extends string | number = string
> {
  label: string
  required?: boolean
  control: Control<T>
  name: Path<T>
  id?: string
  options: TOption[]
  placeholder?: string
  className?: string
  valueGetter?: (value: any) => TOptionKey | ""
  valueSetter?: (optionValue: TOptionKey) => any
  optionValueGetter?: (option: TOption) => TOptionKey
  optionLabelGetter?: (option: TOption) => ReactNode
  clearable?: boolean
  clearableLabel?: string
  optionRenderer?: (option: TOption) => ReactNode
  disabled?: boolean
  rules?: RegisterOptions<T>
}

export const SelectFormField = forwardRef<
  HTMLButtonElement,
  SelectFormFieldProps<any, any, any>
>(
  (
    {
      label,
      required,
      control,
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
      rules,
    },
    ref
  ) => {
    const effectiveClearableLabel = clearableLabel || placeholder

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field, fieldState: { error } }) => {
          const selectValue =
            field.value == null
              ? clearable
                ? "__clear__"
                : ""
              : String(valueGetter ? valueGetter(field.value) : field.value)

          const handleChange = (val: string) => {
            if (clearable && val === "__clear__") {
              field.onChange(null)
            } else if (valueSetter) {
              field.onChange(valueSetter(val as any))
            } else {
              field.onChange(val)
            }
          }

          return (
            <Field className={cn("gap-1", className)}>
              <FieldLabel htmlFor={id}>
                {label}
                {required && <FieldReqMark />}
              </FieldLabel>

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

              {error && <FieldError errors={[{ message: error.message }]} />}
            </Field>
          )
        }}
      />
    )
  }
)

SelectFormField.displayName = "SelectFormField"
