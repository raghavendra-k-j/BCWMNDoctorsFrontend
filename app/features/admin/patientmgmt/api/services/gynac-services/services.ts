import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { api } from "@/infra/api/api";
import { getVisitNumberEndpoint, createVisitEndpoint, updateVisitEndpoint, getVisitHistoryEndpoint, getVisitDetailsEndpoint, getPatientDetailsEndpoint, getDiagnosisFlowEndpoint, getActiveDiagnosisEndpoint, getMenarcheHeightEndpoint, getVisitSummaryForPrintEndpoint, deletePrescriptionEndpoint, deleteDiagnosisEndpoint } from "../../enpoints/gynac-endpoints";
import {
    VisitNumberResponseSchema,
    type CreateGynacVisitReq,
    type VisitHistoryFilterReq,
    PaginatedVisitHistoryResponseSchema,
    type PaginatedVisitHistoryResponse,
    VisitDetailsResponseSchema,
    type VisitDetailsResponse,
    PatientDetailsSchema,
    type PatientDetails,
    DiagnosisFlowResponseSchema,
    type DiagnosisFlowResponse,
    MenarcheHeightResponseSchema,
    type MenarcheHeightResponse,
    VisitSummaryPrintSchema,
    type VisitSummaryPrint,
} from "../../index/gynac-model-schema";
import { ActiveDiagnosisResponseSchema, type ActiveDiagnosisResponse } from "../../models/gynac-models/active-diagnosis-schema";
import { logger } from "@/core/utils/logger";

export class GynacService {
    static async getPatientDetails(patientId: string): Promise<ResEither<AppError, PatientDetails>> {
        try {
            const url = getPatientDetailsEndpoint(patientId);
            const response = await api.client.get(url);
            const data = PatientDetailsSchema.parse(response.data);
            return ResEither.data(data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async getVisitNumber(patientId: string): Promise<ResEither<AppError, number>> {
        try {
            const url = getVisitNumberEndpoint(patientId);
            const response = await api.client.get(url);

            // Validate and parse the response
            const visitNumber = VisitNumberResponseSchema.parse(response.data);

            return ResEither.data(visitNumber);
        } catch (e) {
            logger.error('[GynacService] getVisitNumber error:', e);
            return ResEither.error(parseApiError(e));
        }
    }

    static async createVisit(data: CreateGynacVisitReq): Promise<ResEither<AppError, any>> {
        try {
            const url = createVisitEndpoint;
            const response = await api.client.post(url, data);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async updateVisit(
        patientId: string,
        visitId: string,
        data: CreateGynacVisitReq
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = updateVisitEndpoint(patientId, visitId);
            const response = await api.client.post(url, data);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async getVisitHistory(
        patientId: string,
        visitType: string,
        filters: VisitHistoryFilterReq
    ): Promise<ResEither<AppError, PaginatedVisitHistoryResponse>> {
        try {
            const url = getVisitHistoryEndpoint(patientId, visitType);
            const response = await api.client.post(url, filters);
            const visitHistory = PaginatedVisitHistoryResponseSchema.parse(response.data);

            return ResEither.data(visitHistory);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async getVisitDetails(
        patientId: string,
        visitId: string
    ): Promise<ResEither<AppError, VisitDetailsResponse>> {
        try {
            const url = getVisitDetailsEndpoint(patientId, visitId);
            const response = await api.client.get(url);

            // Validate and parse the response
            const visitDetails = VisitDetailsResponseSchema.parse(response.data);

            return ResEither.data(visitDetails);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }


    static async getDiagnosisFlow(
        patientId: string,
        visitId: number | string
    ): Promise<ResEither<AppError, DiagnosisFlowResponse>> {
        try {
            const url = getDiagnosisFlowEndpoint(patientId, visitId);
            logger.info('[GynacService] getDiagnosisFlow URL:', url);
            const response = await api.client.get(url);
            logger.info('[GynacService] getDiagnosisFlow raw response:', response.data);

            // Validate and parse the response
            const previousDiagnosis = DiagnosisFlowResponseSchema.parse(response.data);
            logger.info('[GynacService] getDiagnosisFlow parsed successfully:', previousDiagnosis);

            return ResEither.data(previousDiagnosis);
        } catch (e) {
            logger.debug('[GynacService] getDiagnosisFlow error:', e);
            if (e instanceof Error) {
                logger.debug('[GynacService] Error message:', e.message);
                logger.debug('[GynacService] Error stack:', e.stack);
            }
            return ResEither.error(parseApiError(e));
        }
    }

    static async getActiveDiagnosis(
        patientId: string,
        visitId: number | string
    ): Promise<ResEither<AppError, ActiveDiagnosisResponse>> {
        try {
            const url = getActiveDiagnosisEndpoint(patientId, visitId);
            const response = await api.client.get(url);

            // Validate and parse the response using the dedicated schema
            const activeDiagnosis = ActiveDiagnosisResponseSchema.parse(response.data);

            return ResEither.data(activeDiagnosis);
        } catch (e) {
            logger.error('[GynacService] getActiveDiagnosis error:', e);
            return ResEither.error(parseApiError(e));
        }
    }

    static async getMenarcheHeight(
        patientId: string,
        visitId: number | string
    ): Promise<ResEither<AppError, MenarcheHeightResponse>> {
        try {
            const url = getMenarcheHeightEndpoint(patientId, visitId);
            const response = await api.client.get(url);

            // Validate and parse the response
            const menarcheHeightData = MenarcheHeightResponseSchema.parse(response.data);

            return ResEither.data(menarcheHeightData);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async getVisitSummaryForPrint(
        patientId: string | number,
        visitId: string | number
    ): Promise<ResEither<AppError, VisitSummaryPrint>> {
        try {
            const url = getVisitSummaryForPrintEndpoint(patientId, visitId);
            const response = await api.client.get(url);
            const data = VisitSummaryPrintSchema.parse(response.data);
            return ResEither.data(data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }

    static async deletePrescription(
        patientId: string | number,
        prescriptionId: string | number
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = deletePrescriptionEndpoint(patientId, prescriptionId);
            const response = await api.client.post(url);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }
    static async deleteDiagnosis(
        patientId: string | number,
        visitDiagnosisId: string | number
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = deleteDiagnosisEndpoint(patientId, visitDiagnosisId);
            const response = await api.client.post(url);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(parseApiError(e));
        }
    }
}
