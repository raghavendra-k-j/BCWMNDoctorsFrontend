import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import { getVisitNumberEndpoint, createVisitEndpoint, updateVisitEndpoint, getVisitHistoryEndpoint, getVisitDetailsEndpoint, getPatientDetailsEndpoint, getPreviousDiagnosisEndpoint, getDiagnosisFlowEndpoint, getActiveDiagnosisEndpoint, getMenarcheHeightEndpoint, getVisitSummaryForPrintEndpoint } from "../endpoints/gayne-endpoints";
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
    PreviousDiagnosisResponseSchema,
    type PreviousDiagnosisResponse,
    DiagnosisFlowResponseSchema,
    type DiagnosisFlowResponse,
    VisitItemSchema,
    MenarcheHeightResponseSchema,
    type MenarcheHeightResponse,
    VisitSummaryPrintSchema,
    type VisitSummaryPrint,
} from "../model-schema";
import { ActiveDiagnosisResponseSchema, type ActiveDiagnosisResponse } from "../models/active-diagnosis-schema";

export class GynacService {
    static async getPatientDetails(patientId: string): Promise<ResEither<AppError, PatientDetails>> {
        try {
            const url = getPatientDetailsEndpoint(patientId);
            const response = await api.client.get(url);
            const data = PatientDetailsSchema.parse(response.data);
            return ResEither.data(data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async createVisit(data: CreateGynacVisitReq): Promise<ResEither<AppError, any>> {
        try {
            const url = createVisitEndpoint;
            const response = await api.client.post(url, data);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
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
            // const response = await api.client.get(url, { params: filters });
            // Validate and parse the response

            const visitHistory = PaginatedVisitHistoryResponseSchema.parse(response.data);

            return ResEither.data(visitHistory);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async getPreviousDiagnosis(
        patientId: string,
        visitId: number | string
    ): Promise<ResEither<AppError, PreviousDiagnosisResponse>> {
        try {
            const url = getPreviousDiagnosisEndpoint(patientId, visitId);
            console.log('[GynacService] getPreviousDiagnosis URL:', url);
            const response = await api.client.get(url);
            console.log('[GynacService] getPreviousDiagnosis raw response:', response.data);

            // Validate and parse the response
            const previousDiagnosis = PreviousDiagnosisResponseSchema.parse(response.data);
            console.log('[GynacService] getPreviousDiagnosis parsed successfully:', previousDiagnosis);

            return ResEither.data(previousDiagnosis);
        } catch (e) {
            console.error('[GynacService] getPreviousDiagnosis error:', e);
            if (e instanceof Error) {
                console.error('[GynacService] Error message:', e.message);
                console.error('[GynacService] Error stack:', e.stack);
            }
            return ResEither.error(AppError.fromAny(e));
        }
    }
    static async getDiagnosisFlow(
        patientId: string,
        visitId: number | string
    ): Promise<ResEither<AppError, DiagnosisFlowResponse>> {
        try {
            const url = getDiagnosisFlowEndpoint(patientId, visitId);
            console.log('[GynacService] getDiagnosisFlow URL:', url);
            const response = await api.client.get(url);
            console.log('[GynacService] getDiagnosisFlow raw response:', response.data);

            // Validate and parse the response
            const previousDiagnosis = DiagnosisFlowResponseSchema.parse(response.data);
            console.log('[GynacService] getDiagnosisFlow parsed successfully:', previousDiagnosis);

            return ResEither.data(previousDiagnosis);
        } catch (e) {
            console.error('[GynacService] getDiagnosisFlow error:', e);
            if (e instanceof Error) {
                console.error('[GynacService] Error message:', e.message);
                console.error('[GynacService] Error stack:', e.stack);
            }
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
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
            return ResEither.error(AppError.fromAny(e));
        }
    }
}
