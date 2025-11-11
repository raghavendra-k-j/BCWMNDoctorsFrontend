import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    getCurrentFacilityEndpoint, 
    updateFacilityEndpoint, 
    updateFacilityLogoEndpoint 
} from "../endpoints/facility-setting";
import { 
    FacilityCurrentResponse, 
    type FacilityUpdateReq, 
    type UploadFacilityLogoReq 
} from "../facility-model";

/**
 * Get current facility details
 */
export async function getCurrentFacility(): Promise<ResEither<AppError, FacilityCurrentResponse>> {
    try {
        console.log("Fetching current facility from:", getCurrentFacilityEndpoint);
        const response = await api.client.get(getCurrentFacilityEndpoint);
        console.log("Current facility response:", response.data);
        return ResEither.data(FacilityCurrentResponse.fromJson(response.data));
    } catch (error) {
        logger.error("Error fetching current facility:", error);
        console.error("getCurrentFacility error details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Update facility information (excluding logo)
 */
export async function updateFacility(
    facilityId: number, 
    req: FacilityUpdateReq
): Promise<ResEither<AppError, FacilityCurrentResponse>> {
    try {
        const response = await api.client.put(updateFacilityEndpoint(facilityId), req);
        return ResEither.data(FacilityCurrentResponse.fromJson(response.data));
    } catch (error) {
        logger.error("Error updating facility:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Upload or remove facility logo
 * - If file is provided: uploads new logo
 * - If file is null: removes existing logo
 */
export async function uploadFacilityLogo(req: UploadFacilityLogoReq): Promise<ResEither<AppError, FacilityCurrentResponse>> {
    try {
        const formData = new FormData();
        
        // Only append file if it's not null (to upload)
        // If file is null/omitted, server will remove the logo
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
        return ResEither.data(FacilityCurrentResponse.fromJson(response.data));
    } catch (error) {
        logger.error("Error uploading facility logo:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}