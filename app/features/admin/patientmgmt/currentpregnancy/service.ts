import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { api } from "@/infra/api/api";
import {
    PregnancyDetailsSchema,
    PregnancyListItemSchema,
    type PregnancyDetails,
    type PregnancyListItem,
    type QueryPregnanciesReq,
    type UpsertPregnancyReq
} from "./model";
// import type { QueryPregnanciesReq } from "./model";

// Endpoints
const getPregnancyByIdEndpoint = (patientId: number) => 
    `/dev/api/patients/currentpregnancy/${patientId}`;
const queryPregnanciesEndpoint = '/dev/api/patients/currentpregnancy/query';
const createPregnancyEndpoint = '/dev/api/patients/currentpregnancy';
const updatePregnancyEndpoint = (patientId: number, patientPregId: number) => 
    `/dev/api/patients/currentpregnancy/${patientId}/${patientPregId}/update`;

// Get single pregnancy by patient ID
export async function getPregnancyByPatientId(patientId: number): Promise<ResEither<AppError, PregnancyDetails | null>> {
    try {
        const response = await api.client.get(getPregnancyByIdEndpoint(patientId));
        // Handle empty/null response
        if (!response.data) {
            return ResEither.data(null);
        }
        const data = PregnancyDetailsSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get pregnancy by patient ID error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

// Query pregnancies with pagination
export async function queryPregnancies(req: QueryPregnanciesReq): Promise<ResEither<AppError, PagedRes<PregnancyListItem>>> {
    try {
        const response = await api.client.post(queryPregnanciesEndpoint, req);
        const data = PagedRes.fromJson(response.data, PregnancyListItemSchema.parse);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Query pregnancies error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

// Create or Update pregnancy
export async function upsertPregnancy(req: UpsertPregnancyReq): Promise<ResEither<AppError, number>> {
    try {
        let resolvedEndpoint: string;
        
        if (req.patientPregId) {
            // Update existing pregnancy
            resolvedEndpoint = updatePregnancyEndpoint(req.patientId, req.patientPregId);
        } else {
            // Create new pregnancy
            resolvedEndpoint = createPregnancyEndpoint;
        }
        
        const response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(response.data);
    } catch (error) {
        logger.error("Upsert pregnancy error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}
