// ============================================
// Consultation Form API Services
// ============================================

import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    createConsultationEndpoint,
    updateConsultationEndpoint,
    fetchVisitNumberEndpoint,
    fetchConsultationByVisitIdEndpoint,
    fetchAllConsultationsEndpoint,
    fetchAppointmentIdEndpoint,
} from "./endpoints";
import {
    ConsultationRecordSchema,
    ConsultationDetailResponseSchema,
    AppointmentDetailsSchema,
    parseConsultationDetail,
    parseConsultationList,
    type ConsultationRecord,
    type AppointmentDetails,
    type CreateConsultationRequest,
    type UpdateConsultationRequest,
} from "./model";
// ============ API 1: CREATE CONSULTATION - FIXED ============

export async function createConsultation(
    req: CreateConsultationRequest
): Promise<ResEither<AppError, ConsultationRecord>> {
    try {
        logger.info("Creating consultation", { patientId: req.patientId, visitId: req.visitId });
        
        const response = await api.client.post(createConsultationEndpoint(), req, {
            headers: {
                'Content-Type': 'application/json',
                'accept': '*/*'
            }
        });
        
        logger.info("Raw create API response:", response.data);
        
        // Parse the nested response structure (same as API 4)
        const apiResponse = ConsultationDetailResponseSchema.parse(response.data);
        const consultation = parseConsultationDetail(apiResponse);
        
        logger.info("Consultation created successfully", { visitHistoryId: consultation.visitHistoryId });
        return ResEither.data(consultation);
    } catch (error) {
        logger.error("Error creating consultation:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ API 2: UPDATE CONSULTATION - FIXED ============

export async function updateConsultation(
    patientId: number,
    visitId: number,
    req: UpdateConsultationRequest
): Promise<ResEither<AppError, ConsultationRecord>> {
    try {
        logger.info("Updating consultation", { patientId, visitId });
        
        const response = await api.client.post(
            updateConsultationEndpoint(patientId, visitId),
            req,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw update API response:", response.data);
        
        // Parse the nested response structure (same as API 4)
        const apiResponse = ConsultationDetailResponseSchema.parse(response.data);
        const consultation = parseConsultationDetail(apiResponse);
        
        logger.info("Consultation updated successfully", { visitHistoryId: consultation.visitHistoryId });
        return ResEither.data(consultation);
    } catch (error) {
        logger.error("Error updating consultation:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
// ============ API 3: FETCH VISIT NUMBER ============

export async function fetchVisitNumber(
    patientId: number
): Promise<ResEither<AppError, string>> {
    try {
        logger.info("Fetching visit number", { patientId });
        
        const response = await api.client.get(fetchVisitNumberEndpoint(patientId), {
            headers: {
                'accept': '*/*'
            }
        });
        
        const visitNumber = String(response.data);
        
        logger.info("Visit number fetched", { visitNumber });
        return ResEither.data(visitNumber);
    } catch (error) {
        logger.error("Error fetching visit number:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ API 4: FETCH CONSULTATION BY VISIT ID ============

export async function fetchConsultationByVisitId(
    patientId: number,
    visitId: number
): Promise<ResEither<AppError, ConsultationRecord>> {
    try {
        logger.info("Fetching consultation by visit ID", { patientId, visitId });
        
        const response = await api.client.get(
            fetchConsultationByVisitIdEndpoint(patientId, visitId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        // Parse the nested response structure
        const apiResponse = ConsultationDetailResponseSchema.parse(response.data);
        const consultation = parseConsultationDetail(apiResponse);
        
        logger.info("Consultation fetched successfully", { visitHistoryId: consultation.visitHistoryId });
        return ResEither.data(consultation);
    } catch (error) {
        logger.error("Error fetching consultation:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ API 5: FETCH ALL CONSULTATIONS ============

export async function fetchAllConsultations(
    patientId: number
): Promise<ResEither<AppError, ConsultationRecord[]>> {
    try {
        logger.info("Fetching all consultations", { patientId });
        
        const response = await api.client.post(fetchAllConsultationsEndpoint(patientId), {
            headers: {
                'accept': '*/*'
            }
        });
        
        // Log raw response for debugging
        logger.info("Raw API response:", response.data);
        
        // Try to parse with more lenient schema
        try {
            const consultations = parseConsultationList(response.data);
            logger.info("Consultations fetched", { count: consultations.length });
            return ResEither.data(consultations);
        } catch (parseError) {
            logger.error("Zod parsing error:", parseError);
            logger.error("Failed data:", JSON.stringify(response.data, null, 2));
            throw parseError;
        }
    } catch (error) {
        logger.error("Error fetching consultations:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ API 6: FETCH APPOINTMENT ID ============

export async function fetchAppointmentId(
    patientId: number
): Promise<ResEither<AppError, AppointmentDetails>> {
    try {
        logger.info("Fetching appointment ID", { patientId });
        
        const response = await api.client.get(fetchAppointmentIdEndpoint(patientId), {
            headers: {
                'accept': '*/*'
            }
        });
        
        const appointment = AppointmentDetailsSchema.parse(response.data);
        
        logger.info("Appointment fetched", { appointmentId: appointment.appointmentId });
        return ResEither.data(appointment);
    } catch (error) {
        logger.error("Error fetching appointment:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}