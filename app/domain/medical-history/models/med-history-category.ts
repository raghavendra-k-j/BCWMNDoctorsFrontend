import z from "zod";

export class MedicalHistoryCategory {

    public readonly label: string;
    public readonly value: string;
    public readonly confirmationQuestion: string;

    constructor({ label, value, confirmationQuestion }: { label: string, value: string, confirmationQuestion: string }) {
        this.label = label;
        this.value = value;
        this.confirmationQuestion = confirmationQuestion;
    }

    public static readonly PAST_MEDICAL_HISTORY = new MedicalHistoryCategory({
        label: "Past Medical History",
        value: "PAST_MEDICAL_HISTORY",
        confirmationQuestion: "Does the patient have Past Medical History?",
    });

    public static readonly SURGICAL_HISTORY = new MedicalHistoryCategory({
        label: "Surgical History",
        value: "SURGICAL_HISTORY",
        confirmationQuestion: "Does the patient have Surgical History?",
    });

    public static readonly FAMILY_HISTORY = new MedicalHistoryCategory({
        label: "Family History",
        value: "FAMILY_HISTORY",
        confirmationQuestion: "Does the patient have Family History?",
    });

    public static readonly PERSONAL_HISTORY = new MedicalHistoryCategory({
        label: "Personal History",
        value: "PERSONAL_HISTORY",
        confirmationQuestion: "Does the patient have Personal History?",
    });

    public static readonly DRUG_ALLERGIES = new MedicalHistoryCategory({
        label: "Drug Allergies",
        value: "DRUG_ALLERGIES",
        confirmationQuestion: "Does the patient have Drug Allergies?",
    });

    public static requireFromValue(value: string) {
        const category = this.values.find((c) => c.value === value)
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

export const MedicalHistoryCategorySchema = z.string().transform((value) => MedicalHistoryCategory.requireFromValue(value));
