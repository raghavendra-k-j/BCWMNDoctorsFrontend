import type { MultiSelectFilterOption } from '@/features/shared/components/datatable';

export enum MedicalRecordsStatus {
    NOT_REQUIRED = "NOT_REQUIRED",
    UPLOADED = "UPLOADED",
    PENDING = "PENDING",
}

export const medicalRecordsStatusLabels: Record<MedicalRecordsStatus, string> = {
    [MedicalRecordsStatus.NOT_REQUIRED]: "Not Required",
    [MedicalRecordsStatus.UPLOADED]: "Uploaded",
    [MedicalRecordsStatus.PENDING]: "Pending",
};

/**
 * Medical records status filter options for the MultiSelectFilter component.
 */
export const medicalRecordsStatusFilterOptions: MultiSelectFilterOption[] = [
    { key: "UPLOADED", label: "Uploaded" },
    { key: "PENDING", label: "Pending" },
    { key: "NOT_REQUIRED", label: "Not Required" },
];

/**
 * Computes the medical records status from boolean values
 * @param hasMedicalRecordsToUpload - Whether records need to be uploaded
 * @param isMedicalRecordsUploaded - Whether records have been uploaded
 * @returns The computed MedicalRecordsStatus
 */
export function computeMedicalRecordsStatus(
    hasMedicalRecordsToUpload: boolean,
    isMedicalRecordsUploaded: boolean
): MedicalRecordsStatus {
    if (!hasMedicalRecordsToUpload) {
        return MedicalRecordsStatus.NOT_REQUIRED;
    }
    if (isMedicalRecordsUploaded) {
        return MedicalRecordsStatus.UPLOADED;
    }
    return MedicalRecordsStatus.PENDING;
}
