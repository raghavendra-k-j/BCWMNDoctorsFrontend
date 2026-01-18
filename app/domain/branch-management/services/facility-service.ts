import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parseFacilityDetails, type FacilityDetails, } from "@/domain/facilitymgmt/models/facility-details";
import type { FacilityUpdateReq } from "@/domain/branch-management/models/facility-upsert-models";
import {createBranchEndpoint, deleteFacilityEndpoint, getbranchDetailsEndpoint, getFacilitiesEndpoint, getFacilityDetailsEndpoint, updateFacilityDetailsEndpoint, updateFacilityLogoEndpoint } from "@/features/shared/endpoints/facility-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseFacilityType, type FacilityType } from "../models/facility-type";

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

export async function createFacility(
  req: FacilityUpdateReq
): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.post(createBranchEndpoint(), req);
    const facilityDetails = parseFacilityDetails(response.data);
    return ResEither.data(facilityDetails);
  } catch (error) {
    logger.error("Error creating facility:", error);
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

export async function getFacilitiesDummy(): Promise<ResEither<AppError, { items: FacilityListItem[]; total: number }>> {
  try {
    const response = await api.client.post<FacilitySearchResponse>(
      getbranchDetailsEndpoint,
    );

    return ResEither.data({
      items: response.data.content,
      total: response.data.totalElements,
    });
  } catch (error) {
    logger.error("Error fetching facilities:", error);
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