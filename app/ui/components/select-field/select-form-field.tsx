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
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, type ReactNode } from "react"

export interface SelectFormFieldProps<T> {
  label: string
  required?: boolean
  field: FieldState<T | null>
  options: T[]
  optionValue: (option: T) => string | number | null
  optionLabel: (option: T) => ReactNode
  placeholder?: string
  clearable?: boolean
  className?: string
  name?: string
  id?: string
  disabled?: boolean
  optionDisabled?: (option: T) => boolean
  onValueChange?: (value: T | null) => void
}

const CLEAR_VALUE = "__CLEAR_SELECTION__";

function SelectFormFieldInner<T>(
  {
    label,
    required,
    field,
    options,
    optionValue,
    optionLabel,
    placeholder = "Select an option",
    clearable = true,
    className,
    name,
    id,
    disabled,
    optionDisabled,
    onValueChange,
  }: SelectFormFieldProps<T>,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
  const handleChange = (value: string) => {
    if (value === CLEAR_VALUE) {
      field.set(null);
      onValueChange?.(null);
      return;
    }

    const selected = options.find(
      option => String(optionValue(option)) === value
    );

    field.set(selected !== undefined ? selected : null);
    onValueChange?.(selected !== undefined ? selected : null);
  };

  const handleBlur = () => {
    field.touch();
  };

  const getCurrentValue = (): string | undefined => {
    if (field.value === null) return undefined;
    return String(optionValue(field.value));
  };

  return (
    <Field className={cn("gap-1", className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <FieldReqMark />}
      </FieldLabel>

      <Observer>
        {() => {
          const currentValue = getCurrentValue();
          return (
            <Select
              key={currentValue}
              value={getCurrentValue()}
              onValueChange={handleChange}
              name={name}
              disabled={disabled || field.isDisabled}
            >
              <SelectTrigger ref={ref} id={id} onBlur={handleBlur}>
                <SelectValue placeholder={<div className="text-(--input-placeholder-color)">{placeholder}</div>} />
              </SelectTrigger>

              <SelectContent>
                {clearable && (
                  <SelectItem key={CLEAR_VALUE} value={CLEAR_VALUE} className="text-(--input-placeholder-color)">
                    {placeholder}
                  </SelectItem>
                )}
                {options.map((option) => {
                  const value = String(optionValue(option))
                  return (
                    <SelectItem key={value} value={value} disabled={optionDisabled?.(option)}>
                      {optionLabel(option)}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          )
        }}
      </Observer>

      <Observer>
        {() =>
          field.errorMessage ? (
            <FieldError errors={[{ message: field.errorMessage }]} />
          ) : null
        }
      </Observer>
    </Field>
  );
}

const SelectFormField = forwardRef(SelectFormFieldInner) as <T>(props: SelectFormFieldProps<T> & { ref?: React.ForwardedRef<HTMLButtonElement> }) => ReturnType<typeof SelectFormFieldInner>;
export { SelectFormField }

