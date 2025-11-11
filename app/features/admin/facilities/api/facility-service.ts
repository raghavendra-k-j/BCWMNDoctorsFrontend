// import { AppError } from "@/core/error/app-error";
// import { logger } from "@/core/utils/logger";
// import { ResEither } from "@/core/utils/res-either";
// import { api } from "@/infra/api/api";
// import { parseApiError } from "@/infra/api/api-error-utils";
// import { 
//     getFacilityByIdEndpoint, 
//     updateFacilityEndpoint, 
//     updateFacilityLogoEndpoint 
// } from "../endpoints/facility-setting";

// // Type definitions for facility requests
// export interface FacilityUpdateReq {
//     id: number;
//     facilityName: string;
//     facilityType: string;
//     addressLine1: string;
//     addressLandmark?: string;
//     city: string;
//     state: string;
//     pincode: string;
//     country: string;
//     contactNumber: string;
//     website?: string;
//     email?: string;
//     isActive: string;
//     inactiveReason?: string;
// }

// export interface UploadFacilityLogoReq {
//     facilityId: number;
//     file: File | null;
// }

// // Response type - adjust based on your actual API response
// export interface FacilityDetails {
//     id: number;
//     facilityName: string;
//     facilityType: string;
//     addressLine1: string;
//     addressLandmark?: string;
//     city: string;
//     state: string;
//     pincode: string;
//     country: string;
//     contactNumber: string;
//     website?: string;
//     email?: string;
//     isActive: string;
//     inactiveReason?: string;
//     logoUrl?: string;
// }

// /**
//  * Get facility details by ID
//  */
// export async function getFacilityById(id: number): Promise<ResEither<AppError, FacilityDetails>> {
//     try {
//         const response = await api.client.get(getFacilityByIdEndpoint(id));
//         return ResEither.data(response.data as FacilityDetails);
//     } catch (error) {
//         logger.error("Error fetching facility details:", error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// /**
//  * Update facility information
//  */
// export async function updateFacility(req: FacilityUpdateReq): Promise<ResEither<AppError, FacilityDetails>> {
//     try {
//         const response = await api.client.put(updateFacilityEndpoint, req);
//         return ResEither.data(response.data as FacilityDetails);
//     } catch (error) {
//         logger.error("Error updating facility:", error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// /**
//  * Upload facility logo
//  */
// export async function uploadFacilityLogo(req: UploadFacilityLogoReq): Promise<ResEither<AppError, FacilityDetails>> {
//     try {
//         const formData = new FormData();
//         if (req.file !== null) {
//             formData.append('file', req.file);
//         }
//         const response = await api.client.post(
//             updateFacilityLogoEndpoint(req.facilityId), 
//             formData, 
//             {
//                 headers: {
//                     'Content-Type': 'multipart/form-data',
//                 },
//             }
//         );
//         return ResEither.data(response.data as FacilityDetails);
//     } catch (error) {
//         logger.error("Error uploading facility logo:", error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    getFacilityByIdEndpoint, 
    updateFacilityEndpoint, 
    updateFacilityLogoEndpoint 
} from "../endpoints/facility-setting";
import { FacilityDetails, type FacilityUpsertReq, type UploadFacilityLogoReq } from "../facility-model";

/**
 * Get facility details by ID
 */
export async function getFacilityById(id: number): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const response = await api.client.get(getFacilityByIdEndpoint(id));
        return ResEither.data(FacilityDetails.fromJson(response.data));
    } catch (error) {
        logger.error("Error fetching facility details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Update facility information
 */
export async function updateFacility(req: FacilityUpsertReq): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const response = await api.client.put(updateFacilityEndpoint, req);
        return ResEither.data(FacilityDetails.fromJson(response.data));
    } catch (error) {
        logger.error("Error updating facility:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Upload facility logo
 */
export async function uploadFacilityLogo(req: UploadFacilityLogoReq): Promise<ResEither<AppError, FacilityDetails>> {
    try {
        const formData = new FormData();
        if (req.file !== null) {
            formData.append('file', req.file);
        }
        const response = await api.client.post(
            updateFacilityLogoEndpoint(req.facilityId), 
            formData, 
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return ResEither.data(FacilityDetails.fromJson(response.data));
    } catch (error) {
        logger.error("Error uploading facility logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}