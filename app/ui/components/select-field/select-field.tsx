"use client"

import { forwardRef, type ReactNode } from "react"
import { Observer } from "mobx-react-lite"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

<<<<<<< HEAD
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
=======
/**
 * Props for SelectField component
 * @template T - The type of the field value (what's stored in InputValue)
 * @template O - The type of options in the array
 * @template V - The type of the value used in the select (typically string or number)
 */
export interface SelectFieldProps<T, O = { value: string; label: string }, V extends string | number = string> {
  /** Label text displayed above the field */
  label: string
  /** Shows a required indicator (*) next to the label */
  required?: boolean
  /** MobX InputValue instance for state management */
  field: InputValue<T>
  /** Name attribute for the select element (for form submission) */
  name?: string
  /** ID attribute for the select trigger */
  id?: string
  /** Array of options to display in the dropdown */
  options: O[]
  /** Placeholder text when nothing is selected */
  placeholder?: string
  /** Additional CSS class for the field container */
  className?: string
  /** 
   * Function to convert the field value (T) to a select value (V)
   * Required when T is not string/number
   * @example (user) => user.id.toString()
   */
  valueGetter?: (fieldValue: T) => V | ""
  /** 
   * Function to convert the select value (V) back to field value (T)
   * Required when T is not string/number
   * @example (id) => users.find(u => u.id === Number(id))
   */
  valueSetter?: (value: V) => T
  /** 
   * Function to extract the unique value from each option
   * Used as the key and value for SelectItem
   * @default (o) => o.value
   */
  optionValueGetter?: (option: O) => V
  /** 
   * Function to extract the display label from each option
   * @default (o) => o.label
   */
  optionLabelGetter?: (option: O) => ReactNode
  /** 
   * Enable clearable mode - adds a clear option at the top
   * When selected, sets field value to null
   */
  clearable?: boolean
  /**
   * Custom label for the clearable option
   * @default Uses the placeholder text
   */
  clearableLabel?: string
  /**
   * Custom renderer for each option item
   * Provides full control over option rendering
   * @example (option) => <div>{option.name} - {option.email}</div>
   */
  optionRenderer?: (option: O) => ReactNode
  /**
   * Disable the select field
   */
>>>>>>> feature/forgot-and-change-password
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
<<<<<<< HEAD
=======
  // Default getters if not provided
>>>>>>> feature/forgot-and-change-password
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
<<<<<<< HEAD
          let selectValue: string;
          
          if (field.value === null || field.value === undefined) {
            selectValue = clearable ? "__clear__" : "";
          } else if (valueGetter) {
            const val = valueGetter(field.value);
            selectValue = val === "" ? "" : String(val);
          } else {
=======
          // Convert field value to select value
          let selectValue: string;
          
          if (field.value === null || field.value === undefined) {
            // Handle null/undefined
            selectValue = clearable ? "__clear__" : "";
          } else if (valueGetter) {
            // Use custom valueGetter
            const val = valueGetter(field.value);
            selectValue = val === "" ? "" : String(val);
          } else {
            // Direct conversion
>>>>>>> feature/forgot-and-change-password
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