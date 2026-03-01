import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";

export interface ColumnConfig {
    nameColumnLabel: string;
    optionsLabel?: string
    sinceLabel?: string;
    showSinceColumn: boolean;
    showNotesColumn: boolean;
    showRiskColumn: boolean;
    showPlanOfManagementColumn: boolean;
    visitScopedMedHistoryNamesLabel?: string;
    visitScopedShowRisksCountColumn?: boolean;
}


export const getColumnConfigForCategory = (category: MedicalHistoryCategory): ColumnConfig => {
    if (category === MedicalHistoryCategory.PAST_MEDICAL_HISTORY) {
        return {
            nameColumnLabel: "Conditions",
            showSinceColumn: true,
            showNotesColumn: true,
            showRiskColumn: true,
            showPlanOfManagementColumn: true,
        };
    }
    if (category === MedicalHistoryCategory.SURGICAL_HISTORY) {
        return {
            nameColumnLabel: "Procedure",
            showSinceColumn: false,
            showNotesColumn: true,
            showRiskColumn: true,
            showPlanOfManagementColumn: true,
        };
    }
    if (category === MedicalHistoryCategory.FAMILY_HISTORY) {
        return {
            nameColumnLabel: "Condition",
            showSinceColumn: false,
            showNotesColumn: true,
            showRiskColumn: true,
            showPlanOfManagementColumn: true,
        };
    }
    if (category === MedicalHistoryCategory.PERSONAL_HISTORY) {
        return {
            nameColumnLabel: "Habit/Factor",
            optionsLabel: "Status",
            sinceLabel: "Duration",
            showSinceColumn: true,
            showNotesColumn: true,
            showRiskColumn: false,
            showPlanOfManagementColumn: false,
            visitScopedMedHistoryNamesLabel: "Habits/Factors",
            visitScopedShowRisksCountColumn: false,
        };
    }
    if (category === MedicalHistoryCategory.DRUG_ALLERGIES) {
        return {
            nameColumnLabel: "Allergen",
            showSinceColumn: false,
            showNotesColumn: true,
            showRiskColumn: true,
            showPlanOfManagementColumn: true,
        };
    }
    return {
        nameColumnLabel: "Condition",
        showSinceColumn: true,
        showNotesColumn: true,
        showRiskColumn: true,
        showPlanOfManagementColumn: true,
    };
};
