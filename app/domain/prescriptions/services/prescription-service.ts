import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { medDurationUnitOptions, medDurationUnitOptionsValueLabelMap, type MedicineDurationUnitOption } from "../models/medicine-duration-unit";
import { medIntakeTimingOptions, medIntakeTimingOptionsValueLabelMap, type MedicineIntakeTiming } from "../models/medicine-intake-timing";
import {
    PrescriptionDetailsSchema,
    type PrescriptionDetails,
} from "../models/prescription";
import {
    PrescriptionSummarySchema,
    type PrescriptionSummary
} from "../models/prescription-summary";
import {
    PrescriptionUpsertPolicySchema,
    type PrescriptionDetailsSaveReq,
    type PrescriptionUpsertPolicy
} from "../models/prescription-upsert";
import {
    getPrescriptionsEndpoint,
    getPrescriptionSummaryEndpoint,
    updatePrescriptionsEndpoint
} from "./endpoints";

// Upsert prescriptions
export async function upsertPrescriptions({
    patientId,
    visitId,
    visitType,
    prescriptions
}: {
    patientId: string;
    visitId: string | null;
    visitType: VisitInternalCategory;
    prescriptions: PrescriptionDetailsSaveReq[];
}): Promise<ResEither<AppError, PrescriptionDetails[]>> {
    try {
        const endpoint = updatePrescriptionsEndpoint({
            patientId: patientId,
            visitId: visitId == null ? "0" : visitId,
            visitType: visitType.value
        });
        const response = await api.client.post(endpoint, prescriptions);
        return ResEither.data(PrescriptionDetailsSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Upsert Prescriptions", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Get prescriptions by patient/visit
export async function getPrescriptions({ patientId, visitId, visitType, }: { patientId: string; visitId: string | null; visitType: VisitInternalCategory; }): Promise<ResEither<AppError, PrescriptionDetails[]>> {
    try {
        const response = await api.client.get(getPrescriptionsEndpoint({
            patientId: patientId,
            visitId: visitId == null ? "0" : visitId,
            visitType: visitType.value
        }));
        return ResEither.data(PrescriptionDetailsSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Get Prescriptions", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Get prescription summary by patient
export async function getPrescriptionSummaryByPatient({ patientId, excludeVisitId }: { patientId: string; excludeVisitId: string | null; }): Promise<ResEither<AppError, PrescriptionSummary[]>> {
    try {
        const response = await api.client.get(getPrescriptionSummaryEndpoint({ patientId, excludeVisitId }));
        const results = response.data.map((item: unknown) => PrescriptionSummarySchema.parse(item));
        return ResEither.data(results);
    }
    catch (e) {
        logger.error("Get Prescription Summary by Patient", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Get upsert policy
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


// Get medicine intake timing options
export function getMedicineIntakeTimingOptions(): MedicineIntakeTiming[] {
    return medIntakeTimingOptions;
}

// Get medicine duration unit options
export function getMedicineDurationUnitOptions():MedicineDurationUnitOption[]  {
    return medDurationUnitOptions;
}

// Get medicine intake timing options label
export function getMedicineIntakeTimingOptionsLabel(value: string): string | null {
    const label =  medIntakeTimingOptionsValueLabelMap.get(value);
    return label ?? null;
}

// Get medicine duration unit options label
export function getMedicineDurationUnitOptionsLabel(value: string): string | null {
    const label =  medDurationUnitOptionsValueLabelMap.get(value);
    return label ?? null;
}