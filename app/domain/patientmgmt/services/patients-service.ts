import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { createPatientEndpoint, getPatientDetailByIdEndpoint, queryPatientsEndpoint } from "@/features/shared/endpoints/patient-mgmt";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { CreatePatientReq } from "../models/patient-upsert-models";
import { PatientDetails } from "../models/patient-details";
import type { PatientListItem } from "../models/patient-list-item";
import { PatientListItemSchema } from "../models/patient-list-item";
import type { QueryPatientsReq } from "../models/query-patients-models";
import { api } from "@/infra/api/api";
import { PatientProfile } from "@/domain/patients/models/patient-profile";

export async function queryPatients(req: QueryPatientsReq): Promise<ResEither<AppError, PagedRes<PatientListItem>>> {
    try {
        const response = await api.client.post(queryPatientsEndpoint, req);
        const result = PagedRes.fromJson(response.data, PatientListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error querying patients:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}




export async function createPatient(req: CreatePatientReq): Promise<ResEither<AppError, any>> {
    try {
        const response = await api.client.post(createPatientEndpoint, req);
        const rawData = response.data;
        return ResEither.data(rawData);
        // const patient = PatientProfile.fromJson(rawData);
        // patient.patientId;
        // return ResEither.data(patient);
    }
    catch (error) {
        logger.error("Error creating patient:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getPatientDetailsById(id: number): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const response = await api.client.get(getPatientDetailByIdEndpoint(id));
        const patientDetails = PatientDetails.fromJson(response.data);
        return ResEither.data(patientDetails);
    }
    catch (error) {
        logger.error("Error fetching patient details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getEmergencyContactRelationOptions(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = [
            "Spouse",
            "Parent",
            "Sibling",
            "Friend",
            "Other"
        ];
        return ResEither.data(options);
    }
    catch (error) {
        logger.error("Error fetching emergency contact relation options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}