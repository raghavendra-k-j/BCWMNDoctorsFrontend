import React from "react";
import dayjs from "dayjs";
import { Observer } from "mobx-react-lite";
import { Calendar, X } from "lucide-react";
import { Field, FieldLabel, FieldReqMark, FieldError } from "@/ui/components/field/field";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { Input } from "@/ui/components/input";
import type { FieldState } from "@/ui/forms/field-state";

// Special field for LMP that allows both date picking and free text
export function LMPFormField({ field, label, required }: { field: FieldState<string>, label: string, required?: boolean }) {
    const dateInputRef = React.useRef<HTMLInputElement>(null);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            field.set(dayjs(e.target.value).format("DD/MM/YYYY"));
        } else {
            field.set("");
        }
        field.touch();
    };

    return (
        <Field className="gap-1 col-span-12 @lg/md:col-span-6 @3xl/md:col-span-4">
            <FieldLabel>
                {label}
                {required && <FieldReqMark />}
            </FieldLabel>
            <Observer>
                {() => (
                    <div className="relative">
                        <InputGroup>
                            <InputGroupInput
                                placeholder="DD/MM/YYYY "
                                value={field.value}
                                onChange={(e) => field.set(e.target.value)}
                                onBlur={() => field.touch()}
                            />
                            {field.value && (
                                <InputGroupButton
                                    type="button"
                                    onClick={() => field.set("")}
                                    className="text-tertiary hover:text-destructive"
                                >
                                    <X className="h-4 w-4" />
                                </InputGroupButton>
                            )}
                            <InputGroupButton
                                type="button"
                                onClick={() => (dateInputRef.current as any)?.showPicker?.()}
                                className="text-tertiary hover:text-primary"
                            >
                                <Calendar className="h-4 w-4" />
                            </InputGroupButton>
                        </InputGroup>
                        {/* Hidden date picker */}
                        <Input
                            ref={dateInputRef}
                            type="date"
                            max={dayjs().format("YYYY/MM/DD")}
                            className="invisible absolute bottom-0 left-0 h-0 w-0"
                            onChange={handleDateChange}
                        />
                    </div>
                )}
            </Observer>
            <Observer>
                {() => field.errorMessage ? <FieldError errors={[{ message: field.errorMessage }]} /> : null}
            </Observer>
        </Field>
    );
}
