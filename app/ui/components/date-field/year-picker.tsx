"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Button } from "@/ui/components/button"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, useState, type ReactNode } from "react"

export interface YearFormFieldProps {
    label: ReactNode
    required?: boolean
    field: FieldState<Date | null>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    tooltip?: React.ReactNode
    disabled?: boolean
    allowClear?: boolean
    className?: string
    maxYear?: number  // ✅ new prop
}

const YearFormField = forwardRef<HTMLButtonElement, YearFormFieldProps>(
    (
        {
            label,
            required,
            field,
            name,
            id,
            placeholder = "Select Year",
            description,
            tooltip,
            disabled = false,
            allowClear = true,
            className,
            maxYear,  // ✅ new prop
        },
        ref
    ) => {
        const [isOpen, setIsOpen] = useState(false);
        const [displayYear, setDisplayYear] = useState(new Date().getFullYear());

        const startYear = Math.floor(displayYear / 10) * 10;
        const years = Array.from({ length: 10 }, (_, i) => startYear + i);

        const handleYearSelect = (year: number) => {
            if (maxYear !== undefined && year > maxYear) return;  // ✅ block future years

            const currentYear = field.value ? field.value.getFullYear() : null;
            if (allowClear && currentYear === year) {
                field.set(null);
                field.touch();
                setIsOpen(false);
                return;
            }

            const oldDate = field.value ?? new Date();
            const newDate = new Date(oldDate);
            newDate.setFullYear(year);
            field.set(newDate);
            field.touch();
            setIsOpen(false);
        };

        const handlePrevDecade = () => {
            setDisplayYear(displayYear - 10);
        };

        const handleNextDecade = () => {
            setDisplayYear(displayYear + 10);
        };

        const handleClear = () => {
            field.set(null);
            field.touch();
            setIsOpen(false);
        };

        return (
            <Field className={cn("gap-1", className)}>
                <FieldLabel htmlFor={id} tooltip={tooltip}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>

                <div className="relative">
                    <Observer>
                        {() => {
                            const currentYear = field.value ? field.value.getFullYear() : null;
                            return (
                                <Button
                                    ref={ref}
                                    type="button"
                                    variant="outline"
                                    id={id}
                                    disabled={disabled || field.isDisabled}
                                    onClick={() => !disabled && !field.isDisabled && setIsOpen(!isOpen)}
                                    className="w-full justify-start font-normal"
                                >
                                    {currentYear ? <span className="text-muted">{currentYear.toString()}</span> : <span className="text-tertiary">{placeholder}</span>}
                                </Button>
                            );
                        }}
                    </Observer>

                    <Observer>
                        {() => {
                            if (!isOpen || disabled || field.isDisabled) return null;
                            const currentYear = field.value ? field.value.getFullYear() : null;

                            return (
                                <div className="absolute top-full left-0 mt-2 bg-surface border border-neutral-300/70 rounded-lg shadow-lg p-4 z-50 w-72">
                                    {/* Header with navigation */}
                                    <div className="flex justify-between items-center mb-4">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={handlePrevDecade}
                                        >
                                            ←
                                        </Button>
                                        <span className="font-semibold text-center flex-1 text-sm">
                                            {startYear} - {startYear + 9}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={handleNextDecade}
                                        >
                                            →
                                        </Button>
                                    </div>

                                    {/* Year grid (5 columns) */}
                                    <div className="grid grid-cols-5 gap-2 mb-3">
                                        {years.map((year) => {
                                            const isFuture = maxYear !== undefined && year > maxYear;  // ✅
                                            return (
                                                <Button
                                                    key={year}
                                                    type="button"
                                                    variant={currentYear === year ? "default" : "secondary"}
                                                    size="sm"
                                                    onClick={() => handleYearSelect(year)}
                                                    className={cn("h-10", isFuture && "opacity-40 cursor-not-allowed")}  // ✅
                                                    disabled={isFuture}  // ✅
                                                    title={currentYear === year && allowClear ? "Click again to deselect" : ""}
                                                >
                                                    {year}
                                                </Button>
                                            );
                                        })}
                                    </div>

                                    {/* Clear and Close buttons */}
                                    <div className="flex gap-2">
                                        {allowClear && currentYear && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleClear}
                                                className="flex-1"
                                            >
                                                Clear
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIsOpen(false)}
                                            className="flex-1"
                                        >
                                            Done
                                        </Button>
                                    </div>
                                </div>
                            );
                        }}
                    </Observer>
                </div>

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

YearFormField.displayName = "YearFormField";

export { YearFormField }