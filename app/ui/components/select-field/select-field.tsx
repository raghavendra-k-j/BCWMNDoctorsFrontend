"use client"

import { forwardRef, type ReactNode } from "react"
import { Observer } from "mobx-react-lite"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface SelectFieldProps<T, O = { value: string; label: string }, V extends string | number = string> {
  label: string
  required?: boolean
  field: InputValue<T>
  name?: string
  id?: string
  options: O[]
  placeholder?: string
  className?: string
  valueGetter?: (fieldValue: T) => V | ""
  valueSetter?: (value: V) => T
  optionValueGetter?: (option: O) => V
  optionLabelGetter?: (option: O) => ReactNode
  clearable?: boolean
  clearableLabel?: string
  optionRenderer?: (option: O) => ReactNode
  disabled?: boolean
}

const SelectField = forwardRef<HTMLButtonElement, SelectFieldProps<any, any, any>>(({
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
  optionValueGetter,
  optionLabelGetter,
  clearable,
  clearableLabel,
  optionRenderer,
  disabled,
}, ref) => {
  const getOptionValue = optionValueGetter || ((o: any) => o.value);
  const getOptionLabel = optionLabelGetter || ((o: any) => o.label);
  const effectiveClearableLabel = clearableLabel || placeholder;

  return (
    <Field className={cn("gap-1", className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <FieldReqMark />}
      </FieldLabel>
      <Observer>
        {() => {
          let selectValue: string;
          
          if (field.value === null || field.value === undefined) {
            selectValue = clearable ? "__clear__" : "";
          } else if (valueGetter) {
            const val = valueGetter(field.value);
            selectValue = val === "" ? "" : String(val);
          } else {
            selectValue = String(field.value);
          }

          return (
            <Select 
              value={selectValue} 
              onValueChange={(value) => {
                if (clearable && value === "__clear__") {
                  field.set(null as any);
                } else if (valueSetter) {
                  field.set(valueSetter(value as any));
                } else {
                  field.set(value as any);
                }
              }} 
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
                  const optionValue = String(getOptionValue(option));
                  return (
                    <SelectItem key={optionValue} value={optionValue}>
                      {optionRenderer ? optionRenderer(option) : getOptionLabel(option)}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          );
        }}
      </Observer>
      <Observer>
        {() => field.error ? <FieldError errors={[{ message: field.error }]} /> : null}
      </Observer>
    </Field>
  )
})

SelectField.displayName = "SelectField"

export { SelectField }