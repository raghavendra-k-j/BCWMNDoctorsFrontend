import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { createPatientEndpoint, deactivatePatientEndpoint, getPatientDetailByIdEndpoint, patientSignupEndpoint, queryPatientsEndpoint, updatePatientEndpoint, updatePatientProfilePictureEndpoint } from "@/features/shared/endpoints/patient-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parsePatientDetails, type PatientDetails } from "../models/patient-details";
import type { PatientListItem } from "../models/patient-list-item";
import { PatientListItemSchema } from "../models/patient-list-item";
import type { PatientUpsertReq, UploadPatientPictureReq } from "../models/patient-upsert-models";
import { QueryPatientsReqSchema, type QueryPatientsReq } from "../models/query-patients-models";
import type { DeactivateEntityReq } from "@/domain/common/models/deactivate-entity-req";
import { facilityConfig } from "@/core/config/facility-config";
import { BranchListItemSchema, type BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import { queryBranchesEndpoint } from "@/features/shared/endpoints/facility-mgmt";
import { parsePatientSignupRes, type PatientSignupRes } from "../models/patient-signup-models";

export async function queryPatients(req: QueryPatientsReq): Promise<ResEither<AppError, PagedRes<PatientListItem>>> {
    try {
        const parsedReq = QueryPatientsReqSchema.parse(req);
        const response = await api.client.post(queryPatientsEndpoint, parsedReq);
        const result = PagedRes.fromJson(response.data, PatientListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error querying patients:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function createPatient(req: PatientUpsertReq): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const response = await api.client.post(createPatientEndpoint, req);
        return ResEither.data(parsePatientDetails(response.data));
    }
    catch (error) {
        logger.error("Error creating patient:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function patientSignup(req: PatientUpsertReq): Promise<ResEither<AppError, PatientSignupRes>> {
    try {
        const response = await api.client.post(patientSignupEndpoint, req);
        return ResEither.data(parsePatientSignupRes(response.data));
    }
    catch (error) {
        logger.error("Error creating patient signup:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function updatePatient(patientId: string, req: PatientUpsertReq): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const response = await api.client.post(updatePatientEndpoint(patientId), req);
        return ResEither.data(parsePatientDetails(response.data));
    }
    catch (error) {
        logger.error("Error updating patient:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function upsertPatient(req: PatientUpsertReq, patientId?: string | null): Promise<ResEither<AppError, PatientDetails>> {
    if (patientId) {
        return updatePatient(patientId, req);
    } else {
        return createPatient(req);
    }
}


export async function getPatientDetailsById(patientId: string): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const response = await api.client.get(getPatientDetailByIdEndpoint(patientId));
        const patientDetails = parsePatientDetails(response.data);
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
        const options = ["Spouse", "Parent", "Sibling", "Friend", "Other"];
        return ResEither.data(options);
    }
    catch (error) {
        logger.error("Error fetching emergency contact relation options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getEmergencyContactRelationships(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = ["Spouse", "Parent", "Sibling", "Friend", "Other"];
        return ResEither.data(options);
    } catch (error) {
        logger.error("Error fetching emergency contact relationships:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getRegistrationModeOptions(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = ["Online", "Offline", "Call Center"];
        return ResEither.data(options);
    } catch (error) {
        logger.error("Error fetching registration mode options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getAccountCreatedByOptions(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = ["Self", "Parent", "Spouse", "Guardian", "Others"];
        return ResEither.data(options);
    } catch (error) {
        logger.error("Error fetching account created by options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getSalutationOptions(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = ["Ms", "Mrs"];
        return ResEither.data(options);
    } catch (error) {
        logger.error("Error fetching salutation options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getMaritalStatusOptions(): Promise<ResEither<AppError, string[]>> {
    try {
        const options = ["Single", "Married", "Divorced", "Widowed"];
        return ResEither.data(options);
    } catch (error) {
        logger.error("Error fetching marital status options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getBranchOptions(facilityId: string = facilityConfig.facilityId): Promise<ResEither<AppError, BranchListItem[]>> {
    try {
        const response = await api.client.post(queryBranchesEndpoint(facilityId));
        return ResEither.data(PagedRes.fromJson(response.data, (e) => BranchListItemSchema.parse(e)).content);
    } catch (error) {
        logger.error("Error fetching branch options:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function uploadPatientProfilePicture(req: UploadPatientPictureReq): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const formData = new FormData();
        if (req.file) {
            formData.append('file', req.file);
        }
        const response = await api.client.post(updatePatientProfilePictureEndpoint(req.patientId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(parsePatientDetails(response.data));
    } catch (error) {
        logger.error("Error uploading patient profile picture:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function deactivatePatient(patientId: string, req: DeactivateEntityReq): Promise<ResEither<AppError, PatientDetails>> {
    try {
        const res = await api.client.post(deactivatePatientEndpoint(patientId), req);
        return ResEither.data(parsePatientDetails(res.data));
    }
    catch (error) {
        logger.error("Error deactivating patient:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}