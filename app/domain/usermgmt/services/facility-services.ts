import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { UpdateActivatableReq } from "@/domain/common/models/update-activable-req";

import {
  queryFacilitiesEndpoint,
  getFacilityDetailByIdEndpoint,
  createFacilityEndpoint,
  updateFacilityEndpoint,
  updateFacilityStatusEndpoint,
  uploadFacilityLogoEndpoint
} from "@/features/shared/endpoints/facility-mgmt";

import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

import type { QueryFacilitiesReq } from "../models/query-facilities-models";
import type { FacilityListItem } from "../models/facility-list-item";
import { FacilityListItemSchema } from "../models/facility-list-item";

import type { FacilityUpsertReq } from "../models/facility-upsert-models";
import { FacilityDetails } from "../models/facility-details";

export async function queryFacilities(req: QueryFacilitiesReq): Promise<ResEither<AppError, PagedRes<FacilityListItem>>> {
  try {
    const response = await api.client.post(queryFacilitiesEndpoint, req);
    const result = PagedRes.fromJson(response.data, FacilityListItemSchema.parse);
    return ResEither.data(result);
  }
  catch (error) {
    logger.error("Error querying facilities:", error);
    return ResEither.error(parseApiError(error));
  }
}

export async function upsertFacility(req: FacilityUpsertReq): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    // ✅ Backend expects PUT for create/update
    const response = await api.client.put(updateFacilityEndpoint, req);
    return ResEither.data(FacilityDetails.fromJson(response.data));
  }
  catch (error) {
    logger.error("Error saving facility:", error);
    return ResEither.error(parseApiError(error));
  }
}

export async function getFacilityDetailsById(id: number): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.get(getFacilityDetailByIdEndpoint(id));
    return ResEither.data(FacilityDetails.fromJson(response.data));
  }
  catch (error) {
    logger.error("Error fetching facility details:", error);
    return ResEither.error(parseApiError(error));
  }
}

export async function updateFacilityStatus(req: UpdateActivatableReq): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.post(updateFacilityStatusEndpoint(req.id), req);
    return ResEither.data(FacilityDetails.fromJson(response.data));
  }
  catch (error) {
    logger.error("Error updating facility status:", error);
    return ResEither.error(parseApiError(error));
  }
}

export async function uploadFacilityLogo(facilityId: number, file: File | null): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const formData = new FormData();
    if (file !== null) {
      formData.append("file", file);
    }

    const response = await api.client.post(uploadFacilityLogoEndpoint(facilityId), formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return ResEither.data(FacilityDetails.fromJson(response.data));
  }
  catch (error) {
    logger.error("Error uploading facility logo:", error);
    return ResEither.error(parseApiError(error));
  }
}
