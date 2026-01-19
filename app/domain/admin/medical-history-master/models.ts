export const MedicalHistoryCategory = {
    PAST_MEDICAL_HISTORY: "Past Medical History",
    FAMILY_HISTORY: "Family History",
    SURGICAL_HISTORY: "Surgical History",
    PERSONAL_HISTORY: "Personal History",
    DRUG_ALLERGY_HISTORY: "Drug Allergy History",
} as const;

export type MedicalHistoryCategory = typeof MedicalHistoryCategory[keyof typeof MedicalHistoryCategory];

export const MedicalHistoryInputType = {
    SINGLE_SELECT: "Single select",
    MULTI_SELECT: "Multi select",
    FREE_TEXT: "Free text",
} as const;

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
    category: string;
    name: string;
    inputType: string;
    options?: string;
    displayDefault?: string;
    displayOrder?: number;
    isActive?: boolean;
    inactivatedReason?: string;
}

export interface QueryMedicalHistoryMasterRes {
    items: MedicalHistoryMasterItem[];
    totalCount: number;
    filteredCount: number;
}
