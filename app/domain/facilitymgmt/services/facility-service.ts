import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { DeactivateEntityReq } from "@/domain/common/models/deactivate-entity-req";
import { PagedRes } from "@/domain/common/models/paged-res";
import {
    createFacilityEndpoint,
    deactivateFacilityEndpoint,
    getFacilityDetailsEndpoint,
    queryFacilitiesEndpoint,
    removeFacilityLogoEndpoint,
    updateFacilityDetailsEndpoint,
    updateFacilityLogoEndpoint,
    getFacilityUpsertPolicyEndpoint
} from "@/features/shared/endpoints/facility-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { FacilityDetailsSchema, type FacilityDetails } from "../models/facility-details";
import { FacilityListItemSchema, type FacilityListItem } from "../models/facility-list-item";
import type { CreateFacilityReq, QueryFacilitiesReq, UpsertFacilityReq, FacilityUpsertPolicy } from "../models/facility-models";
import { FacilityUpsertPolicySchema } from "../models/facility-models";
import { z } from "zod";

const CreateFacilityResSchema = z.object({
    id: z.coerce.string(),
});

export type CreateFacilityRes = z.infer<typeof CreateFacilityResSchema>;

function mapToFacilityDetails(data: any): FacilityDetails {
    if (data && typeof data === "object" && "facilityDetails" in data) {
        return FacilityDetailsSchema.parse({
            ...(data.facilityDetails as object),
            adminEmail: data.email,
            adminPhone: data.phone,
        });
    }
    return FacilityDetailsSchema.parse(data);
}

export async function getFacilityDetails(facilityId: string): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const endpoint = getFacilityDetailsEndpoint(facilityId);
        const response = await api.client.get(endpoint);
        const details = mapToFacilityDetails(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error getting facility details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function queryFacilities(req: QueryFacilitiesReq): Promise<ResEither<AppError, PagedRes<FacilityListItem>>> {
    try {
        const response = await api.client.post(queryFacilitiesEndpoint, req);
        const pagedRes = PagedRes.fromJson(response.data, (json) => {
            const item = json.facilityDetails ?? json;
            return FacilityListItemSchema.parse(item);
        });
        return ResEither.data(pagedRes);
    } catch (error) {
        logger.error("Error querying facilities:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function createFacility(req: CreateFacilityReq): Promise<ResEither<AppError, CreateFacilityRes>> {
    try {
        const endpoint = createFacilityEndpoint();
        const response = await api.client.post(endpoint, req);
        const result = CreateFacilityResSchema.parse(response.data);
        return ResEither.data(result);
    } catch (error) {
        logger.error("Error creating facility:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function updateFacility(facilityId: string, req: UpsertFacilityReq): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const response = await api.client.post(updateFacilityDetailsEndpoint(facilityId), req);
        const details = mapToFacilityDetails(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error updating facility:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function uploadFacilityLogo(
    facilityId: string,
    file: File
): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const formData = new FormData();
        formData.append('file', file);
        const endpoint = updateFacilityLogoEndpoint(facilityId);
        const response = await api.client.post(endpoint, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        });
        const details = mapToFacilityDetails(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error uploading facility logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function removeFacilityLogo(
    facilityId: string
): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const endpoint = removeFacilityLogoEndpoint(facilityId);
        const response = await api.client.post(endpoint, {});
        const details = mapToFacilityDetails(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error removing facility logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function deactivateFacility(
    facilityId: string,
    req: DeactivateEntityReq
): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const endpoint = deactivateFacilityEndpoint(facilityId);
        const response = await api.client.post(endpoint, req);
        const details = mapToFacilityDetails(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error deactivating facility:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getFacilityUpsertPolicy(): Promise<ResEither<AppError, FacilityUpsertPolicy>> {
    try {
        const endpoint = getFacilityUpsertPolicyEndpoint();
        const response = await api.client.get(endpoint);
        const policy = FacilityUpsertPolicySchema.parse(response.data);
        return ResEither.data(policy);
    } catch (error) {
        logger.error("Error fetching facility upsert policy:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}