// ============================================
// Patient Consultation History API Services
// ============================================

import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    fetchPatientConsultationsEndpoint,
    fetchPatientConsultationDetailEndpoint,
} from "./endpoints";
import {
    parseConsultationList,
    type ConsultationRecord,
} from "./model";

// ============ FETCH ALL CONSULTATIONS FOR PATIENT ============

export async function fetchPatientConsultations(
    patientId: string
): Promise<ResEither<AppError, ConsultationRecord[]>> {
    try {
        logger.info("Fetching patient consultations", { patientId });
        
        const response = await api.client.post(
            fetchPatientConsultationsEndpoint(patientId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw API response:", response.data);
        
        const consultations = parseConsultationList(response.data);
        logger.info("Consultations fetched", { count: consultations.length });
        
        return ResEither.data(consultations);
    } catch (error) {
        logger.error("Error fetching patient consultations:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ FETCH SINGLE CONSULTATION DETAIL ============

export async function fetchPatientConsultationDetail(
    patientId: number,
    visitId: number
): Promise<ResEither<AppError, ConsultationRecord>> {
    try {
        logger.info("Fetching consultation detail", { patientId, visitId });
        
        const response = await api.client.get(
            fetchPatientConsultationDetailEndpoint(patientId, visitId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw consultation detail response:", response.data);
        
        // Use parseConsultationList which handles both nested and flat structures
        const consultations = parseConsultationList(response.data);
        
        if (consultations.length === 0) {
            throw new Error("Consultation not found");
        }
        
        logger.info("Consultation detail parsed successfully", consultations[0]);
        return ResEither.data(consultations[0]);
    } catch (error) {
        logger.error("Error fetching consultation detail:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}