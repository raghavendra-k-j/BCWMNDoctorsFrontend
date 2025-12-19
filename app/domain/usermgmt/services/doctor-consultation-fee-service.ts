import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { DoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { parseDoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { getDoctorFeeByApptTypeEndpoint, getFallbackFeeEndpoint } from "@/features/shared/endpoints/doctor-fee";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

export async function getDoctorFeeByApptType({ doctorId, apptTypeId }: { doctorId: string, apptTypeId: string }): Promise<ResEither<AppError, DoctorConsultationFee>> {
    try {
        const response = await api.client.get(getDoctorFeeByApptTypeEndpoint(doctorId, apptTypeId));
        const feeInfo = parseDoctorConsultationFee(response.data);
        return ResEither.data(feeInfo);
    }
    catch (error) {
        logger.error("Error fetching doctor fee by doctor id and appt type id:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getFallbackFee(): Promise<ResEither<AppError, DoctorConsultationFee>> {
    try {
        const response = await api.client.get(getFallbackFeeEndpoint);
        const feeInfo = parseDoctorConsultationFee(response.data);
        return ResEither.data(feeInfo);
    }
    catch (error) {
        logger.error("Error fetching fallback fee:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}