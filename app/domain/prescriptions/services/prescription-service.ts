import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    PrescriptionDetailsSchema,
    PrescriptionUpsertPolicySchema,
    type PrescriptionDetails,
    type PrescriptionDetailsSaveReq,
    type PrescriptionUpsertPolicy,
    type VisitCurrentMedicationsSummary,
    VisitCurrentMedicationsSummarySchema
} from "../models/prescription";

// Endpoints
export const createPrescriptionsEndpoint = `dev/api/patient/medicalhistorydata/currentmedication`;
export const updatePrescriptionsEndpoint = ({ patientId, visitId, visitType }: { patientId: string; visitId: string; visitType: string; }) => `dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
export const getPrescriptionsEndpoint = ({ patientId, visitId, visitType }: { patientId: string; visitId: string; visitType: string; }) => `dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;

// Create prescriptions and return saved list from server
export async function createPrescriptions({ prescriptions }: { prescriptions: PrescriptionDetailsSaveReq[]; }): Promise<ResEither<AppError, PrescriptionDetails[]>> {
    try {
        const response = await api.client.post(createPrescriptionsEndpoint, prescriptions);
        return ResEither.data(PrescriptionDetailsSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Create Prescriptions", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Update existing current medication
export async function updatePrescriptions({
    patientId,
    visitId,
    visitType,
    prescriptions
}: {
    patientId: string;
    visitId: string;
    visitType: VisitInternalCategory;
    prescriptions: PrescriptionDetailsSaveReq[];
}): Promise<ResEither<AppError, PrescriptionDetails[]>> {
    try {
        const response = await api.client.post(updatePrescriptionsEndpoint({ patientId, visitId, visitType: visitType.medicalHistoryInternalValue }), prescriptions);
        return ResEither.data(PrescriptionDetailsSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Update Prescriptions", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Get current medications
export async function getPrescriptions({
    patientId,
    visitId,
    visitType
}: {
    patientId: string;
    visitId: string;
    visitType: VisitInternalCategory;
}): Promise<ResEither<AppError, PrescriptionDetails[]>> {
    try {
        const response = await api.client.get(getPrescriptionsEndpoint({ patientId, visitId, visitType: visitType.medicalHistoryInternalValue }));
        return ResEither.data(PrescriptionDetailsSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Get Prescriptions", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}


export function getPrescriptionUpsertPolicy(): PrescriptionUpsertPolicy {
    return PrescriptionUpsertPolicySchema.parse({
        medicineNameMinLength: 2,
        medicineNameMaxLength: 200,
        doseMaxLength: 100,
        timeMaxLength: 50,
        frequencyMaxLength: 100,
        durationMaxLength: 100,
        instructionsMaxLength: 500,
    });
}

//#region Visit Summary
export const visitCurrentMedicationsSummaryEndpoint = (
    patientId: string,
    visitType: string
) => `dev/api/patient/medicalhistorydata/${patientId}/${visitType}/current-medications-summary`;

export async function getVisitCurrentMedicationsSummary({
    patientId,
    visitType
}: {
    patientId: string;
    visitType: VisitInternalCategory;
}): Promise<ResEither<AppError, VisitCurrentMedicationsSummary[]>> {
    try {
        const response = await api.client.get(
            visitCurrentMedicationsSummaryEndpoint(patientId, visitType.medicalHistoryInternalValue)
        );
        const results = response.data.map((item: unknown) =>
            VisitCurrentMedicationsSummarySchema.parse(item)
        );
        return ResEither.data(results);
    }
    catch (e) {
        logger.error("Get Visit Current Medications Summary", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}
//#endregion