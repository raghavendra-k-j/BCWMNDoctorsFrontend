import { z } from "zod";

export class VisitInternalCategory {
    public readonly value: string;
    public readonly label: string;
    public readonly medicalHistoryInternalValue: string;

    constructor({ value, label, medicalHistoryInternalValue }: { value: string; label: string; medicalHistoryInternalValue: string }) {
        this.value = value;
        this.label = label;
        this.medicalHistoryInternalValue = medicalHistoryInternalValue;
    }

    static GYNAE = new VisitInternalCategory({ value: "GYNAE", label: "Gynaecology Visit", medicalHistoryInternalValue: "GYNAE" });
    static ANC_PNC = new VisitInternalCategory({ value: "ANC_PNC", label: "ANC/PNC Visit", medicalHistoryInternalValue: "ANC" });

    static fromValue(value: string | null | undefined): VisitInternalCategory | null {
        if (value === null || value === undefined) return null;
        const category = Object.values(VisitInternalCategory).find(s => s instanceof VisitInternalCategory && s.value === value) as VisitInternalCategory | undefined;
        return category ?? null;
    }

    static requireFromValue(value: string): VisitInternalCategory {
        const category = VisitInternalCategory.fromValue(value);
        if (!category) throw new Error(`Invalid VisitInternalCategory value: ${value}`);
        return category;
    }

    static requireFromMedicalHistoryInternalValue(value: string): VisitInternalCategory {
        const category = Object.values(VisitInternalCategory).find(s => s instanceof VisitInternalCategory && s.medicalHistoryInternalValue === value) as VisitInternalCategory | undefined;
        if (!category) throw new Error(`Invalid VisitInternalCategory medicalHistoryInternalValue: ${value}`);
        return category;
    }

}

export const VisitInternalCategorySchema = z.string().transform((v) => VisitInternalCategory.requireFromValue(v));
