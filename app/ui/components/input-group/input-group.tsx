"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { cva, type VariantProps } from "class-variance-authority"
import { Observer, observer } from "mobx-react-lite"
import * as React from "react"
import { Button } from "../button"
import { Input, type InputProps } from "../input"
import { Textarea, type TextareaProps } from "../textarea"

interface InputGroupContextValue {
  field: FieldState<string>
  maxLength?: number
  showLimitWarning: boolean
  setShowLimitWarning: (show: boolean) => void
}

const InputGroupContext = React.createContext<InputGroupContextValue | null>(null)

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group bg-surface border border-default rounded-(--input-radius) shadow-(--input-shadow) relative flex w-full items-center transition-[color,box-shadow] outline-none",
        "h-9 min-w-0 has-[>textarea]:h-auto",
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
        "has-[[data-slot=input-group-control]:focus-visible]:border-(--color-primary-500)",
        "has-[[data-slot=input-group-control]:focus-visible]:ring-(--color-primary-400)",
        "has-[[data-slot=input-group-control]:focus-visible]:ring-2",
        "has-[[data-slot][aria-invalid=true]]:border-(--color-destructive)",
        "has-[[data-slot][aria-invalid=true]]:ring-(--color-destructive)/20",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 font-medium select-none [&>svg:not([class*='size-'])]:size-4 [&>kbd]:rounded-[calc(var(--radius)-5px)] group-data-[disabled=true]/input-group:opacity-50",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 [.border-b]:pb-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 [.border-t]:pt-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        inputGroupAddonVariants({ align }),
        "text-secondary text-(--font-size-sm-m)",
        className
      )}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva("flex gap-2 items-center", {
  variants: {
    size: {
      xs: "h-6 gap-1 px-2 rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-3.5 has-[>svg]:px-2",
      sm: "h-8 px-2.5 gap-1.5 rounded-md has-[>svg]:px-2.5",
      "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
})

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "sm",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(
        inputGroupButtonVariants({ size }),
        "text-(--font-size-sm-m)",
        className
      )}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-secondary text-(--font-size-sm-m) flex items-center gap-2 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

const InputGroupInput = observer(React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, onChange, onKeyDown, onBlur, value, ...props }, ref) => {
    const ctx = React.useContext(InputGroupContext);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (ctx) {
        ctx.field.set(e.target.value);
        if (ctx.maxLength && e.target.value.length < ctx.maxLength) {
          ctx.setShowLimitWarning(false);
        }
      }
      onChange?.(e);
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (ctx) {
        if (
          ctx.maxLength &&
          e.currentTarget.value.length >= ctx.maxLength &&
          (e.key.length === 1 || e.key === "Unidentified") &&
          !e.ctrlKey && !e.metaKey && !e.altKey
        ) {
          ctx.setShowLimitWarning(true);
        }
      }
      onKeyDown?.(e);
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (ctx) {
        ctx.field.touch();
      }
      onBlur?.(e);
    }

    return (
      <Input
        ref={ref}
        data-slot="input-group-control"
        className={cn(
          "text-default text-(--input-font-size) flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 placeholder:text-tertiary",
          className
        )}
        value={ctx ? ctx.field.value : (value !== undefined ? value : "")}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        maxLength={ctx ? ctx.maxLength : props.maxLength}
        {...props}
      />
    )
  }
))
InputGroupInput.displayName = "InputGroupInput";

const InputGroupTextarea = observer(React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, onChange, onKeyDown, onBlur, value, ...props }, ref) => {
    const ctx = React.useContext(InputGroupContext);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (ctx) {
        ctx.field.set(e.target.value);
        if (ctx.maxLength && e.target.value.length < ctx.maxLength) {
          ctx.setShowLimitWarning(false);
        }
      }
      onChange?.(e);
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (ctx) {
        if (
          ctx.maxLength &&
          e.currentTarget.value.length >= ctx.maxLength &&
          (e.key.length === 1 || e.key === "Unidentified") &&
          !e.ctrlKey && !e.metaKey && !e.altKey
        ) {
          ctx.setShowLimitWarning(true);
        }
      }
      onKeyDown?.(e);
    }

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      if (ctx) {
        ctx.field.touch();
      }
      onBlur?.(e);
    }

    return (
      <Textarea
        ref={ref}
        data-slot="input-group-control"
        className={cn(
          "text-default text-(--input-font-size) flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 placeholder:text-tertiary",
          className
        )}
        value={ctx ? ctx.field.value : (value !== undefined ? value : "")}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        maxLength={ctx ? ctx.maxLength : props.maxLength}
        {...props}
      />
    )
  }
))
InputGroupTextarea.displayName = "InputGroupTextarea";

export interface InputGroupFormFieldProps extends Omit<InputProps, 'onChange' | 'value'> {
  label: React.ReactNode
  field: FieldState<string>
  required?: boolean
  description?: React.ReactNode
  tooltip?: React.ReactNode
  children: React.ReactNode
}

const InputGroupFormField = React.forwardRef<HTMLInputElement, InputGroupFormFieldProps>(
  ({ label, field, required, description, tooltip, children, className, maxLength, ...props }, ref) => {
    const [showLimitWarning, setShowLimitWarning] = React.useState(false)

    return (
      <InputGroupContext.Provider value={{
        field,
        maxLength,
        showLimitWarning,
        setShowLimitWarning
      }}>
        <Field className={cn("gap-1", className)}>
          <FieldLabel htmlFor={props.id} tooltip={tooltip}>
            {label}
            {required && <FieldReqMark />}
          </FieldLabel>
          <Observer>
            {() => (
              <InputGroup className="h-10">
                {children}
              </InputGroup>
            )}
          </Observer>
          {description && <FieldDescription>{description}</FieldDescription>}
          <Observer>
            {() => {
              const error = field.errorMessage
              const warning = field.warning
              const displayError =
                error ||
                (showLimitWarning && maxLength && field.value.length >= maxLength
                  ? `Cannot exceed ${maxLength} characters`
                  : warning)
              const isWarning = !error && (!!warning || showLimitWarning)

              return displayError ? (
                <FieldError
                  errors={[{ message: displayError }]}
                  className={cn(isWarning ? "text-warning-500" : "")}
                />
              ) : null
            }}
          </Observer>
        </Field>
      </InputGroupContext.Provider>
    )
  }
)
InputGroupFormField.displayName = "InputGroupFormField";

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton, InputGroupFormField, InputGroupInput, InputGroupText, InputGroupTextarea
}
