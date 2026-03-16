import type { MultiSelectFilterOption } from '@/features/shared/components/datatable';
import { logger } from '@sentry/react';

export enum MedicalRecordsStatus {
    NO = "NO",
    UPLOADED = "UPLOADED",
    PENDING = "PENDING",
}

export const medicalRecordsStatusLabels: Record<MedicalRecordsStatus, string> = {
    [MedicalRecordsStatus.NO]: "No",
    [MedicalRecordsStatus.UPLOADED]: "Uploaded",
    [MedicalRecordsStatus.PENDING]: "Pending",
};

/**
 * Medical records status filter options for the MultiSelectFilter component.
 */
export const medicalRecordsStatusFilterOptions: MultiSelectFilterOption[] = [
    { key: "UPLOADED", label: "Uploaded" },
    { key: "PENDING", label: "Pending" },
    { key: "NO", label: "No" },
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
    console.log("hasMedicalRecordsToUpload", hasMedicalRecordsToUpload);
    console.log("isMedicalRecordsUploaded", isMedicalRecordsUploaded);
    let result: MedicalRecordsStatus;
    if (isMedicalRecordsUploaded) {
        result = MedicalRecordsStatus.UPLOADED;
    } else if (hasMedicalRecordsToUpload) {
        result = MedicalRecordsStatus.PENDING;
    } else {
        result = MedicalRecordsStatus.NO;
    }
    logger.debug(`computeMedicalRecordsStatus result: ${result}`);
    return result;
}