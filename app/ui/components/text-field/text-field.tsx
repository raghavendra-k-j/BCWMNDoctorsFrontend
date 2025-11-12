"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { Input, type InputProps } from "@/ui/components/input/input"
import { Field, FieldLabel, FieldError, FieldReqMark, FieldDescription } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface TextFieldProps extends Omit<InputProps, 'onChange' | 'value'> {
  label: string
  required?: boolean
  field: InputValue<any>
  name?: string
  id?: string
  placeholder?: string
  onlyAlphabets?: boolean; // new prop
  onlyNumbers?: boolean;   // new prop
  maxDigits?: number; // new prop
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      required,
      field,
      name,
      id,
      placeholder,
      className,
      onlyAlphabets,
      onlyNumbers,
      maxDigits,
      ...props
    },
    ref
  ) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value;

      // ✅ Apply restrictions
      if (onlyAlphabets) {
        value = value.replace(/[^A-Za-z\s]/g, ""); // only letters + space
      } else if (onlyNumbers) {
        value = value.replace(/[^0-9]/g, ""); // only digits
        if (maxDigits) {
          value = value.slice(0, maxDigits); // limit to given digits
        }
      }

      field.set(value);
    };

    return (
      <Field className={cn("gap-1", className)}>
        <FieldLabel htmlFor={id}>
          {label}
          {required && <FieldReqMark />}
        </FieldLabel>
        <Observer>
          {() => (
            <Input
              ref={ref}
              id={id}
              value={field.value}
              onChange={handleChange}
              name={name}
              placeholder={placeholder}
              {...props}
            />
          )}
        </Observer>
        <Observer>
          {() =>
            field.error ? (
              <FieldError errors={[{ message: field.error }]} />
            ) : null
          }
        </Observer>
      </Field>
    );
  }
);

TextField.displayName = "TextField";

export { TextField };