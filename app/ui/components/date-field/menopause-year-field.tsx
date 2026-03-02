// src/ui/components/year-field/menopause-year-field.tsx
import type { FieldState } from "@/ui/forms/field-state"
import { useMemo } from "react"
import { makeObservable, computed } from "mobx"
import { YearFormField, type YearFormFieldProps } from "./year-picker"

class StringYearToDateAdapter {
    constructor(private readonly source: FieldState<string>) {
        makeObservable(this, {
            value: computed,
            errorMessage: computed,
            isDisabled: computed,
        })
    }

    get value(): Date | null {
        const year = parseInt(this.source.value)
        if (!year || isNaN(year)) return null
        const d = new Date()
        d.setFullYear(year)
        return d
    }

    get errorMessage() {
        if (this.source.errorMessage) return this.source.errorMessage
        const year = parseInt(this.source.value)
        if (!isNaN(year) && year > new Date().getFullYear()) {
            return "Year cannot be in the future"
        }
        return undefined
    }

    get isDisabled() { return this.source.isDisabled }

    set(date: Date | null) {
        this.source.set(date ? date.getFullYear().toString() : "")
    }

    touch() { this.source.touch() }
}

interface MenopauseYearFieldProps extends Omit<YearFormFieldProps, "field"> {
    field: FieldState<string>
    disableFutureYears?: boolean  // ✅ new prop
}

export function MenopauseYearField({ field, disableFutureYears, ...props }: MenopauseYearFieldProps) {
    const adapter = useMemo(() => new StringYearToDateAdapter(field), [field])
    return (
        <YearFormField
            {...props}
            field={adapter as unknown as FieldState<Date | null>}
            maxYear={disableFutureYears ? new Date().getFullYear() : undefined}  // ✅ pass maxYear
        />
    )
}