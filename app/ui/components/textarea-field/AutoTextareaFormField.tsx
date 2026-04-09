// "use client"

// import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
// import { cn } from "@/ui/utils/cn"
// import type { FieldState } from "@/ui/forms/field-state"
// import { Observer } from "mobx-react-lite"
// import { forwardRef } from "react"
// import TextareaAutosize from "react-textarea-autosize"
// import type { TextareaAutosizeProps } from "react-textarea-autosize"

// export interface AutoTextareaFormFieldProps extends Omit<TextareaAutosizeProps, 'onChange' | 'value'> {
//   label: string
//   required?: boolean
//   field: FieldState<string>
//   name?: string
//   id?: string
//   placeholder?: string
//   description?: React.ReactNode
//   tooltip?: React.ReactNode
//   className?: string
//   minRows?: number
//   maxRows?: number
// }

// const AutoTextareaFormField = forwardRef<HTMLTextAreaElement, AutoTextareaFormFieldProps>(
//   (
//     {
//       label,
//       required,
//       field,
//       name,
//       id,
//       placeholder,
//       description,
//       tooltip,
//       className,
//       minRows = 3,
//       maxRows,
//       ...props
//     },
//     ref
//   ) => {
//     const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//       field.set(e.target.value);
//     };

//     const handleBlur = () => {
//       field.touch();
//     };

//     return (
//       <Field className={cn("gap-1", className)}>
//         <FieldLabel htmlFor={id} tooltip={tooltip}>
//           {label}
//           {required && <FieldReqMark />}
//         </FieldLabel>
//         <Observer>
//           {() => (
//             <TextareaAutosize
//               ref={ref}
//               id={id}
//               value={field.value}
//               onChange={handleChange}
//               onBlur={handleBlur}
//               name={name}
//               placeholder={placeholder}
//               disabled={field.isDisabled}
//               minRows={minRows}
//               maxRows={maxRows}
//               className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
//               {...props}
//             />
//           )}
//         </Observer>
//         {description && <FieldDescription>{description}</FieldDescription>}
//         <Observer>
//           {() =>
//             field.errorMessage ? (
//               <FieldError errors={[{ message: field.errorMessage }]} />
//             ) : null
//           }
//         </Observer>
//       </Field>
//     );
//   }
// );

// AutoTextareaFormField.displayName = "AutoTextareaFormField";

// export { AutoTextareaFormField }


"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import type { InputFormatter } from "@/ui/input-formatters"
import { useInputFormatters } from "@/ui/input-formatters"
import { Observer } from "mobx-react-lite"
import { forwardRef } from "react"
import TextareaAutosize from "react-textarea-autosize"
import type { TextareaAutosizeProps } from "react-textarea-autosize"

export interface AutoTextareaFormFieldProps extends Omit<TextareaAutosizeProps, 'onChange' | 'value'> {
  label: string
  required?: boolean
  field: FieldState<string>
  name?: string
  id?: string
  placeholder?: string
  description?: React.ReactNode
  tooltip?: React.ReactNode
  className?: string
  minRows?: number
  maxRows?: number
  inputFormatters?: InputFormatter[]
}

const AutoTextareaFormField = forwardRef<HTMLTextAreaElement, AutoTextareaFormFieldProps>(
  (
    {
      label,
      required,
      field,
      name,
      id,
      placeholder,
      description,
      tooltip,
      className,
      minRows = 3,
      maxRows,
      inputFormatters,
      disabled,
      ...props
    },
    ref
  ) => {
    const effectiveFormatters = inputFormatters || []
    const formattersHandler = useInputFormatters(effectiveFormatters)

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (effectiveFormatters.length > 0) {
        formattersHandler.onChange(e)
      }
      field.set(e.target.value);
    };

    const handleBlur = () => {
      field.touch();
    };

    const combinedRef = (element: HTMLTextAreaElement | null) => {
      if (effectiveFormatters.length > 0) {
        formattersHandler.ref(element)
      }
      if (typeof ref === 'function') {
        ref(element)
      } else if (ref) {
        ref.current = element
      }
    }

    // Use disabled prop if provided, otherwise fall back to field.isDisabled
    const isDisabled = disabled !== undefined ? disabled : field.isDisabled;

    return (
      <Field className={cn("gap-1", className)}>
        <FieldLabel htmlFor={id} tooltip={tooltip}>
          {label}
          {required && <FieldReqMark />}
        </FieldLabel>
        <Observer>
          {() => (
            <TextareaAutosize
              ref={combinedRef}
              id={id}
              value={field.value}
              onChange={handleChange}
              onBlur={handleBlur}
              name={name}
              placeholder={placeholder}
              disabled={isDisabled}
              minRows={minRows}
              maxRows={maxRows}
              className={cn(
                `block w-full min-h-[80px] resize-none
                rounded-(--input-radius)
                border border-(--input-border-color)
                bg-(--input-bg)
                px-(--input-padding-x) py-(--input-padding-y)
                [font-size:var(--input-font-size)] text-(--input-text-color)
                shadow-(--input-shadow)
                placeholder:text-(--input-placeholder-color) placeholder:[font-size:var(--input-placeholder-font-size)]
                focus:outline-none
                focus:ring-2
                focus:ring-(--input-ring-color)
                focus:ring-offset-(--input-ring-offset-color)
                disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled)`
              )}
              {...props}
            />
          )}
        </Observer>
        {description && <FieldDescription>{description}</FieldDescription>}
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
);

AutoTextareaFormField.displayName = "AutoTextareaFormField";

export { AutoTextareaFormField }