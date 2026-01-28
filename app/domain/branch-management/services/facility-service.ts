import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parseFacilityDetails, type FacilityDetails, } from "@/domain/facilitymgmt/models/facility-details";
import type { FacilityUpdateReq } from "@/domain/branch-management/models/facility-upsert-models";
import { createBranchEndpoint, deleteFacilityEndpoint, getbranchDetailsEndpoint, getFacilitiesEndpoint, getFacilityDetailsEndpoint, updateFacilityDetailsEndpoint, updateFacilityLogoEndpoint, getBranchListByFacilityIdEndpoint, getBranchDetailsEndpoint, updateBranchEndpoint, updateBranchLogoEndpoint, deleteBranchEndpoint } from "@/features/shared/endpoints/facility-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseFacilityType, type FacilityType } from "../models/facility-type";
import { type Branch, parseBranch } from "../models/branch";

// Get the current facility details
export async function getFacilityDetailsById(facilityId: string): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.get(getFacilityDetailsEndpoint(facilityId));
    const facilityDetail = parseFacilityDetails(response.data);
    return ResEither.data(facilityDetail);
  }
  catch (error) {
    logger.error("Error fetching facility details:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}

// Update facility details
export async function updateFacilityDetails(facilityId: string, req: FacilityUpdateReq): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.put(updateFacilityDetailsEndpoint(facilityId), req);
    const facilityDetails = parseFacilityDetails(response.data);
    return ResEither.data(facilityDetails);
  }
  catch (error) {
    logger.error("Error updating facility details:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}


// Upload facility logo
export async function uploadFacilityLogo(facilityId: string, logoFile: File | null): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const formData = new FormData();
    if (logoFile) {
      formData.append('file', logoFile);
    }
    const endpoint = updateFacilityLogoEndpoint(facilityId);
    const response = await api.client.post(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    const facilityDetails = parseFacilityDetails(response.data);
    return ResEither.data(facilityDetails);
  }
  catch (error) {
    logger.error("Error uploading facility logo:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}

export async function getFacilityTypeOptions(): Promise<ResEither<AppError, Array<FacilityType>>> {
  const rawData = [
    {
      value: "Hospital",
      label: "Hospital"
    },
    {
      value: "Clinic",
      label: "Clinic"
    },
  ];
  const facilityTypes = rawData.map(item => parseFacilityType(item));
  return ResEither.data(facilityTypes);
}

//const createFacilityEndpoint = () => createFacilityEndpoint();

// Rename to createBranch as createBranchEndpoint creates a branch
export async function createBranch(
  req: FacilityUpdateReq
): Promise<ResEither<AppError, Branch>> {
  try {
    const response = await api.client.post(createBranchEndpoint(), req);
    const branch = parseBranch(response.data);
    return ResEither.data(branch);
  } catch (error) {
    logger.error("Error creating branch:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}


import type { FacilityListItem } from "../models/facility-list-item";

type FacilitySearchResponse = {
  content: FacilityListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};


export async function getBranchList(facilityId: number | string, page: number, size: number): Promise<ResEither<AppError, { items: FacilityListItem[]; total: number }>> {
  try {
    const response = await api.client.post<FacilitySearchResponse>(
      getBranchListByFacilityIdEndpoint(facilityId),
      { page: page - 1, size } // API is 0-indexed
    );

    return ResEither.data({
      items: response.data.content,
      total: response.data.totalElements,
    });
  } catch (error) {
    logger.error("Error fetching branches:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}


export async function deleteFacility(
  facilityId: string
): Promise<ResEither<AppError, void>> {
  try {
    await api.client.post(
      deleteFacilityEndpoint(facilityId)
    );

    return ResEither.data(undefined);
  }
  catch (error) {
    const apiError = AppError.fromAny(error);
    return ResEither.error(apiError);
  }
}

// Get branch details by facilityId and branchId
export async function getBranchById(
  facilityId: number | string,
  branchId: number | string
): Promise<ResEither<AppError, FacilityListItem>> {
  try {
    const response = await api.client.get(
      getBranchDetailsEndpoint(facilityId, branchId)
    );
    return ResEither.data(response.data);
  } catch (error) {
    logger.error("Error fetching branch details:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}

// Update branch details
export async function updateBranch(
  facilityId: number | string,
  branchId: number | string,
  req: FacilityUpdateReq
): Promise<ResEither<AppError, FacilityListItem>> {
  try {
    const response = await api.client.post(
      updateBranchEndpoint(facilityId, branchId),
      req
    );
    return ResEither.data(response.data);
  } catch (error) {
    logger.error("Error updating branch:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}

// Upload branch logo
export async function uploadBranchLogo(
  facilityId: number | string,
  branchId: number | string,
  logoFile: File | null
): Promise<ResEither<AppError, FacilityListItem>> {
  try {
    const formData = new FormData();
    if (logoFile) {
      formData.append('file', logoFile);
    }
    const endpoint = updateBranchLogoEndpoint(facilityId, branchId);
    const response = await api.client.post(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return ResEither.data(response.data);
  } catch (error) {
    logger.error("Error uploading branch logo:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}

// Delete branch with reason
export async function deleteBranch(
  facilityId: number | string,
  branchId: number | string,
  reason: string
): Promise<ResEither<AppError, void>> {
  try {
    await api.client.post(
      deleteBranchEndpoint(facilityId, branchId),
      { reason }
    );
    return ResEither.data(undefined);
  } catch (error) {
    logger.error("Error deleting branch:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}