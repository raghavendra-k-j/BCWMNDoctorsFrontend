"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Button } from "@/ui/components/button"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover/popover-view"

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
        const [pendingYear, setPendingYear] = useState<number | null>(null);

        const startYear = Math.floor(displayYear / 10) * 10;
        const years = Array.from({ length: 10 }, (_, i) => startYear + i);

        const handleOpenChange = (open: boolean) => {
            setIsOpen(open);
            if (open) {
                setPendingYear(field.value ? field.value.getFullYear() : null);
                setDisplayYear(field.value ? field.value.getFullYear() : new Date().getFullYear());
            }
        };

        const handleYearSelect = (year: number) => {
            if (maxYear !== undefined && year > maxYear) return;  // ✅ block future years
            setPendingYear(year);
        };

        const handlePrevDecade = () => {
            setDisplayYear(displayYear - 10);
        };

        const handleNextDecade = () => {
            setDisplayYear(displayYear + 10);
        };

        const handleClear = () => {
            field.set(null);
            setPendingYear(null);
        };

        const handleDone = () => {
            if (pendingYear === null) {
                field.set(null);
            } else {
                const oldDate = field.value ?? new Date();
                const newDate = new Date(oldDate);
                newDate.setFullYear(pendingYear);
                field.set(newDate);
            }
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

                            const actionButtons = (
                                <div className="flex gap-2 " >
                                    {allowClear && (
                                        <Button
                                            type="button"
                                            variant="clear"
                                            size="sm"
                                            onClick={handleClear}
                                            className="flex-1"
                                        >
                                            Clear
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => {
                                            field.set(null);
                                            setIsOpen(false);
                                        }}
                                        className="flex-1"
                                    >
                                        Close
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="default"
                                        size="sm"
                                        onClick={handleDone}
                                        className="flex-1"
                                    >
                                        Done
                                    </Button>
                                </div>
                            );

                            return (
                                <Popover open={isOpen} onOpenChange={handleOpenChange}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            ref={ref}
                                            type="button"
                                            variant="outline"
                                            id={id}
                                            disabled={disabled || field.isDisabled}
                                            className="w-full justify-between font-normal px-3"
                                        >
                                            {currentYear ? <span className="text-muted">{currentYear.toString()}</span> : <span className="text-tertiary">{placeholder}</span>}
                                            <ChevronDown className="size-4 opacity-50 ml-2" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-72 p-4 space-y-4" align="start">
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
                                                        variant={pendingYear === year ? "default" : "secondary"}
                                                        size="sm"
                                                        onClick={() => handleYearSelect(year)}
                                                        className={cn("h-10", isFuture && "opacity-40 cursor-not-allowed")}  // ✅
                                                        disabled={isFuture}  // ✅
                                                    >
                                                        {year}
                                                    </Button>
                                                );
                                            })}
                                        </div>

                                        {/* Action buttons at bottom */}
                                        {actionButtons}
                                    </PopoverContent>
                                </Popover>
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