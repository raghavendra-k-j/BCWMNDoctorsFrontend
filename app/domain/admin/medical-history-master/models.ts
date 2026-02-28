export const MedicalHistoryCategory = {
    PAST_MEDICAL_HISTORY: "Past Medical History",
    FAMILY_HISTORY: "Family History",
    SURGICAL_HISTORY: "Surgical History",
    PERSONAL_HISTORY: "Personal History",
    DRUG_ALLERGY_HISTORY: "Drug Allergies",
} as const;

export type MedicalHistoryCategory = typeof MedicalHistoryCategory[keyof typeof MedicalHistoryCategory];

// export const MedicalHistoryInputType = {
//     SINGLE_SELECT: "Single select",
//     MULTI_SELECT: "Multi select",
//     FREE_TEXT: "Free text",
// } as const;

export type MedicalHistoryInputType = typeof MedicalHistoryInputType[keyof typeof MedicalHistoryInputType];

export interface MedicalHistoryMasterItem {
    id: string;
    category: MedicalHistoryCategory;
    displayName: string;
    inputType: MedicalHistoryInputType;
    options: string; // comma-separated
    displayDefault: boolean;
    displayOrder: number;
    active: boolean;
    createdAt: string;
    createdBy: string;
    updatedAt: string;
    updatedBy: string;
    inactivatedAt?: string;
}

export interface QueryMedicalHistoryMasterReq {
    searchQuery?: string;
    categories?: string[];
    statuses?: ('Active' | 'Inactive')[];
    page: number;
    pageSize: number;
}

export interface CreateMedicalHistoryMasterReq {
    medicalHistoryMasterId?: number; // Optional, 0 or omitted for new records
    category: string;
    name: string;
    inputType: string;
    options?: string; // Comma-separated values
    displayDefault?: string; // "Yes" or "No" (not boolean)
    displayOrder?: number;
    isActive?: boolean;
}

export interface UpdateMedicalHistoryMasterReq {
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    inputType: string;
    options?: string;
    displayDefault?: string; // "Yes" or "No"
    displayOrder?: number;
    isActive?: boolean;
}

export interface QueryMedicalHistoryMasterRes {
    items: MedicalHistoryMasterItem[];
    totalCount: number;
    filteredCount: number;
}
