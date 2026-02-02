import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { PagedRes } from "@/domain/common/models/paged-res";
import { createBranchEndpoint, getBranchDetailsEndpoint, updateBranchEndpoint, uploadBranchLogoEndpoint, removeBranchLogoEndpoint, queryBranchesEndpoint, deactivateBranchEndpoint, getBranchUpsertPolicyEndpoint } from "@/features/shared/endpoints/facility-mgmt";
import { BranchListItemSchema, type BranchListItem } from "../../facilitymgmt/models/branch-list-item";
import type { QueryBranchesReq, BranchUpsertPolicy } from "../../facilitymgmt/models/branch-models";
import { BranchUpsertPolicySchema } from "../../facilitymgmt/models/branch-models";
import { type BranchDetails, BranchDetailsSchema } from "../models/branch-details";
import type { BranchUpsertReq } from "../models/branch-models";
import type { DeactivateEntityReq } from "@/domain/common/models/deactivate-entity-req";

export async function getBranchDetails(facilityId: string, branchId: string): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const endpoint = getBranchDetailsEndpoint(facilityId, branchId);
        const response = await api.client.get(endpoint);
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error getting branch details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function queryBranches(
    facilityId: string,
    req: QueryBranchesReq
): Promise<ResEither<AppError, PagedRes<BranchListItem>>> {
    try {
        const endpoint = queryBranchesEndpoint(facilityId);
        const response = await api.client.post(endpoint, req);

        const pagedRes = PagedRes.fromJson(response.data, (json) => BranchListItemSchema.parse(json));
        return ResEither.data(pagedRes);
    } catch (error) {
        logger.error("Error querying branches:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function createBranch(
    facilityId: string,
    req: BranchUpsertReq
): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const endpoint = createBranchEndpoint(facilityId);
        const response = await api.client.post(endpoint, req);
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error creating branch:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function updateBranch(
    facilityId: string,
    branchId: string,
    req: BranchUpsertReq
): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const endpoint = updateBranchEndpoint(facilityId, branchId);
        const response = await api.client.post(endpoint, req);
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error updating branch:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function uploadBranchLogo(
    facilityId: string,
    branchId: string,
    file: File
): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const endpoint = uploadBranchLogoEndpoint(facilityId, branchId);
        const response = await api.client.post(endpoint, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        });
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error uploading branch logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function removeBranchLogo(
    facilityId: string,
    branchId: string,
): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const endpoint = removeBranchLogoEndpoint(facilityId, branchId);
        const response = await api.client.post(endpoint, {});
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error removing branch logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function deactivateBranch(
    facilityId: string,
    branchId: string,
    req: DeactivateEntityReq
): Promise<ResEither<AppError, BranchDetails>> {
    try {
        const endpoint = deactivateBranchEndpoint(facilityId, branchId);
        const response = await api.client.post(endpoint, req);
        const details = BranchDetailsSchema.parse(response.data);
        return ResEither.data(details);
    } catch (error) {
        logger.error("Error deactivating branch:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getBranchUpsertPolicy(facilityId: string): Promise<ResEither<AppError, BranchUpsertPolicy>> {
    try {
        const endpoint = getBranchUpsertPolicyEndpoint(facilityId);
        const response = await api.client.get(endpoint);
        const policy = BranchUpsertPolicySchema.parse(response.data);
        return ResEither.data(policy);
    } catch (error) {
        logger.error("Error fetching branch upsert policy:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}