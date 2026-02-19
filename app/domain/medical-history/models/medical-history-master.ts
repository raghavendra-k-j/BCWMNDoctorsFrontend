import { z } from "zod";

export class MedicalHistoryCategory {

    public readonly label: string;
    public readonly value: string;
    public readonly internalValue: string;
    public readonly noDataName: string;
    public readonly confirmationQuestion: string;

    constructor({ label, value, internalValue, noDataName, confirmationQuestion }: { label: string, value: string, internalValue: string, noDataName: string, confirmationQuestion: string }) {
        this.label = label;
        this.value = value;
        this.internalValue = internalValue;
        this.noDataName = noDataName;
        this.confirmationQuestion = confirmationQuestion;
    }

    public static readonly PAST_MEDICAL_HISTORY = new MedicalHistoryCategory({
        label: "Past Medical History",
        value: "past-history",
        internalValue: "Past Medical History",
        noDataName: "No Past History",
        confirmationQuestion: "Does the patient have Past History?"
    });

    public static readonly FAMILY_HISTORY = new MedicalHistoryCategory({
        label: "Family History",
        value: "family-history",
        internalValue: "Family History",
        noDataName: "No Family History",
        confirmationQuestion: "Does the patient have Family History?"
    });

    public static readonly SURGICAL_HISTORY = new MedicalHistoryCategory({
        label: "Surgical History",
        value: "surgical-history",
        internalValue: "Surgical History",
        noDataName: "No Surgical History",
        confirmationQuestion: "Does the patient have Surgical History?"
    });

    public static readonly PERSONAL_HISTORY = new MedicalHistoryCategory({
        label: "Personal History",
        value: "personal-history",
        internalValue: "Personal History",
        noDataName: "No Personal History",
        confirmationQuestion: "Does the patient have Personal History?"
    });

    public static readonly DRUG_ALLERGIES = new MedicalHistoryCategory({
        label: "Drug Allergies",
        value: "drug-allergies",
        internalValue: "Drug Allergies",
        noDataName: "No Drug Allergies",
        confirmationQuestion: "Does the patient have Drug Allergies?"
    });

    public static requireFromValue(value: string) {
        const category = this.values.find((c) => c.value === value || c.internalValue === value);
        if (!category) {
            throw new Error(`Invalid medical history category: ${value}`);
        }
        return category;
    }

    public static readonly values = [
        this.PAST_MEDICAL_HISTORY,
        this.FAMILY_HISTORY,
        this.SURGICAL_HISTORY,
        this.PERSONAL_HISTORY,
        this.DRUG_ALLERGIES
    ];
}

export enum MedicalHistoryInputType {
    SINGLE_SELECT = "Single Select",
    MULTI_SELECT = "Multi Select",
    FREE_TEXT = "Free Text",
}


export const MedicalHistoryCategorySchema = z.string().transform((value) => MedicalHistoryCategory.requireFromValue(value));
export const MedicalHistoryOptionsSchema = z.preprocess((val) => {
    if (Array.isArray(val)) return val;
    if (!val || typeof val !== 'string') return [];
    return val.split(',').map(opt => opt.trim()).filter(Boolean);
}, z.array(z.string()))
    .catch([])
    .default([]);
export const DisplayDefaultSchema = z.preprocess((val) => {
    if (val === "Yes") return true;
    if (val === "No") return false;
    return false;
}, z.boolean());


export const MedicalHistoryInputTypeSchema = z
    .preprocess((val) => {
        if (typeof val !== 'string') return val;
        const lower = val.toLowerCase();
        if (lower === "single select") return MedicalHistoryInputType.SINGLE_SELECT;
        if (lower === "multi select") return MedicalHistoryInputType.MULTI_SELECT;
        if (lower === "free text") return MedicalHistoryInputType.FREE_TEXT;
        return val;
    }, z.enum(MedicalHistoryInputType))
    .transform((val) => val as MedicalHistoryInputType);

export const MedicalHistoryMasterSchema = z.object({
    medicalHistoryMasterId: z.coerce.string(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: MedicalHistoryOptionsSchema,
    displayDefault: DisplayDefaultSchema,
    displayOrder: z.coerce.number(),
    isActive: z.coerce.boolean(),
});

export type MedicalHistoryMaster = z.infer<typeof MedicalHistoryMasterSchema>;

export function isNoDataItem(master: MedicalHistoryMaster, category: MedicalHistoryCategory): boolean {
    return master.name === category.noDataName;
}

export function filterNoDataItems(masters: MedicalHistoryMaster[], category: MedicalHistoryCategory): MedicalHistoryMaster[] {
    return masters.filter(master => !isNoDataItem(master, category));
}

export function findNoDataItem(masters: MedicalHistoryMaster[], category: MedicalHistoryCategory): MedicalHistoryMaster | undefined {
    return masters.find(master => isNoDataItem(master, category));
}