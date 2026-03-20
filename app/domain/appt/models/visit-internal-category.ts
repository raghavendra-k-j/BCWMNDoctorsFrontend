import { z } from "zod";

export class VisitInternalCategory {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static GYNAE = new VisitInternalCategory({ value: "GYNAE", label: "Gynaecology Visit" });
    static OBSTETRICS = new VisitInternalCategory({ value: "OBSTETRICS", label: "Obstetrics Visit" });
    static ANC_PNC = new VisitInternalCategory({ value: "ANC_PNC", label: "ANC/PNC Visit" });

    static fromValue(value: string | null | undefined): VisitInternalCategory | null {
        if (value === null || value === undefined) return null;
        const category = Object.values(VisitInternalCategory).find(s => s instanceof VisitInternalCategory && s.value.toLowerCase() === value.toLowerCase()) as VisitInternalCategory | undefined;
        return category ?? null;
    }

    static requireFromValue(value: string): VisitInternalCategory {
        const category = VisitInternalCategory.fromValue(value);
        if (!category) throw new Error(`Invalid VisitInternalCategory value: ${value}`);
        return category;
    }
}

export const VisitInternalCategorySchema = z.string().transform((v) => VisitInternalCategory.requireFromValue(v));
