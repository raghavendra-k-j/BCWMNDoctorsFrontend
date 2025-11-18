import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    getCurrentFacilityEndpoint, 
    updateFacilityEndpoint, 
    updateFacilityLogoEndpoint 
} from "../../../features/shared/endpoints/facility-setting";
import { 
    FacilityCurrentResponse, 
    type FacilityUpdateReq, 
    type UploadFacilityLogoReq 
} from "../../../features/admin/facilities/model/facility-model";

/**
 * Get current facility details
 */
export async function getCurrentFacility(): Promise<ResEither<AppError, FacilityCurrentResponse>> {
    try {
        logger.info("Fetching current facility from:", getCurrentFacilityEndpoint);
        const response = await api.client.get(getCurrentFacilityEndpoint);
        logger.info("Current facility response:", response.data);
        return ResEither.data(FacilityCurrentResponse.fromJson(response.data));
    } catch (error) {
        logger.error("Error fetching current facility:", error);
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
        logger.info("Updating facility:", facilityId, req);
        const response = await api.client.put(updateFacilityEndpoint(facilityId), req);
        logger.info("Facility updated successfully:", response.data);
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
        // If file is null, send empty FormData to trigger removal
        if (req.file !== null) {
            formData.append('file', req.file);
            logger.info("Uploading facility logo:", req.facilityId);
        } else {
            logger.info("Removing facility logo:", req.facilityId);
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
        
        logger.info("Logo operation successful:", response.data);
        return ResEither.data(FacilityCurrentResponse.fromJson(response.data));
    } catch (error) {
        logger.error("Error with facility logo operation:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}