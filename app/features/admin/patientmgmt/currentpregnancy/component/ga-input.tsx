/**
 *   <GestationalAgeInput
 *       id="my-ga"
 *       label="GA At Delivery"
 *       field={store.gestationalAge}
 *       disabled={false}
 *   />
 */

import { Observer } from "mobx-react-lite";
import { Input } from "@/ui/components/input/input";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { parseGAString, buildGAString } from "./ga-utils";
import type { FieldState } from "@/ui/forms/field-state";
import { Field, FieldLabel, FieldError } from "@/ui/components/field";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface GestationalAgeInputProps {
    id: string;
    label: string;
    field: FieldState<string>;
    disabled?: boolean;
    readOnly?: boolean;
    weeksPlaceholder?: string;
    daysPlaceholder?: string;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function GestationalAgeInput({
    id,
    label,
    field,
    disabled = false,
    readOnly = false,
    weeksPlaceholder = "--",
    daysPlaceholder = "-",
}: GestationalAgeInputProps) {
    // In read-only / view mode → standard text field (matches other form fields)
    if (readOnly) {
        return (
            <TextFormField
                id={`${id}-view`}
                label={label}
                field={field as any}
                disabled={true}
                placeholder="-"
            />
        );
    }

    return (
        <Observer>
            {() => {
                const gaValue = field.value || "";
                const { weeks, days } = parseGAString(gaValue);

                const handleChange = (w: string, d: string) => {
                    field.set(buildGAString(w, d));
                };

                return (
                    <Field className="gap-1">
                        <FieldLabel htmlFor={`${id}-weeks`}>
                            {label}
                        </FieldLabel>

                        <div className="flex items-center gap-2">
                            {/* ── Weeks ── */}
                            <div className="flex items-center rounded-md border border-(--input-border-color) overflow-hidden focus-within:ring-2 focus-within:ring-(--input-ring-color) focus-within:border-(--input-border-color) transition-all w-[5.5rem]">
                                <Input
                                    id={`${id}-weeks`}
                                    value={weeks}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                        handleChange(e.target.value, days)
                                    }
                                    placeholder={weeksPlaceholder}
                                    disabled={disabled}
                                    className="border-none shadow-none focus:ring-0 rounded-none h-9 text-center"
                                    inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(2)]}
                                />
                                <div className="bg-slate-50 px-2 py-1.5 border-l border-slate-200 text-xs text-black select-none h-9 flex items-center">
                                    W
                                </div>
                            </div>

                            {/* ── Days ── */}
                            <div className="flex items-center rounded-md border border-(--input-border-color) overflow-hidden focus-within:ring-2 focus-within:ring-(--input-ring-color) focus-within:border-(--input-border-color) transition-all w-[5.5rem]">
                                <Input
                                    id={`${id}-days`}
                                    value={days}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                        handleChange(weeks, e.target.value)
                                    }
                                    placeholder={daysPlaceholder}
                                    disabled={disabled}
                                    className="border-none shadow-none focus:ring-0 rounded-none h-9 text-center"
                                    inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(1)]}
                                />
                                <div className="bg-slate-50 px-2 py-1.5 border-l border-slate-200 text-xs text-black select-none h-9 flex items-center">
                                    D
                                </div>
                            </div>
                        </div>

                        <Observer>
                            {() =>
                                field.errorMessage ? (
                                    <FieldError errors={[{ message: field.errorMessage }]} />
                                ) : null
                            }
                        </Observer>
                    </Field>
                );
            }}
        </Observer>
    );
}
