import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parseFacilityDetails, type FacilityDetails, } from "@/domain/facilitymgmt/models/facility-details";
import type { FacilityUpdateReq } from "@/domain/facilitymgmt/models/facility-upsert-models";
import { getFacilityDetailsEndpoint, updateFacilityDetailsEndpoint, updateFacilityLogoEndpoint } from "@/features/shared/endpoints/facility-mgmt";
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

const createFacilityEndpoint = () => `http://45.194.46.34:20040/dev/api/v2/facilities`;

export async function createFacility(
  req: FacilityUpdateReq
): Promise<ResEither<AppError, FacilityDetails>> {
  try {
    const response = await api.client.post(createFacilityEndpoint(), req);
    const facilityDetails = parseFacilityDetails(response.data);
    return ResEither.data(facilityDetails);
  } catch (error) {
    logger.error("Error creating facility:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}


import type { FacilityListItem } from "../models/facility-list-item";

// export async function getFacilitiesDummy(
//   page: number,
//   size: number,
//   filters?: {
//     searchQuery?: string;
//     statusFilter?: boolean | null;
//     typeFilter?: string | null;
//     cityFilter?: string | null;
//   }
// ): Promise<{ items: FacilityListItem[]; total: number }> {
//   const all: FacilityListItem[] = Array.from({ length: 42 }).map((_, i) => ({
//     facilityId: `FAC-${i + 1}`,
//     name: `Facility ${i + 1}`,
//     type: i % 2 === 0 ? "Hospital" : "Clinic",
//     phone: `9876543${i.toString().padStart(3, "0")}`,
//     city: ["Delhi", "Mumbai", "Bangalore"][i % 3],
//     isActive: i % 4 !== 0,
//   }));

//   let filtered = all;

//   if (filters) {
//     if (filters.searchQuery) {
//       const q = filters.searchQuery.toLowerCase();
//       filtered = filtered.filter(f => f.name.toLowerCase().includes(q) || (f.city && f.city.toLowerCase().includes(q)));
//     }

//     if (filters.statusFilter !== undefined && filters.statusFilter !== null) {
//       filtered = filtered.filter(f => f.isActive === filters.statusFilter);
//     }

//     if (filters.typeFilter) {
//       filtered = filtered.filter(f => f.type === filters.typeFilter);
//     }

//     if (filters.cityFilter) {
//       filtered = filtered.filter(f => f.city === filters.cityFilter);
//     }
//   }

//   const start = (page - 1) * size;
//   const end = start + size;

//   return {
//     items: filtered.slice(start, end),
//     total: filtered.length,
//   };
// }
type FacilitySearchResponse = {
  content: FacilityListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};

export async function getFacilitiesDummy(
  page: number,
  size: number,
  filters?: {
    searchQuery?: string;
    statusFilter?: boolean | null;
    typeFilter?: string | null;
    cityFilter?: string | null;
  }
): Promise<ResEither<AppError, { items: FacilityListItem[]; total: number }>> {
  try {
    const response = await api.client.post<FacilitySearchResponse>(
      "http://45.194.46.34:20040/dev/api/v2/facilities/search",
      {
        page: page - 1, // backend is 0-based
        size,
        name: filters?.searchQuery ?? null,
        type: filters?.typeFilter ?? null,
        city: filters?.cityFilter ?? null,
        status:
          filters?.statusFilter === undefined
            ? null
            : filters.statusFilter,
        sortBy: "name",
        sortDirection: "ASC",
      }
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
            `http://45.194.46.34:20040/dev/api/v2/facilities/${facilityId}/delete`
        );

        return ResEither.data(undefined);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}