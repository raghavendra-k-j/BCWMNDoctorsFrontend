import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import { getVisitNumberEndpoint, createVisitEndpoint, getVisitHistoryEndpoint } from "./gayne-endpoints";
import { 
    VisitNumberResponseSchema, 

    type CreateGynacVisitReq,
    type VisitHistoryFilterReq,
    PaginatedVisitHistoryResponseSchema,
    type PaginatedVisitHistoryResponse
} from "./model-schema";

export class GynacService {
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

    static async getVisitHistory(
        patientId: string, 
        filters: VisitHistoryFilterReq
    ): Promise<ResEither<AppError, PaginatedVisitHistoryResponse>> {
        try {
            const url = getVisitHistoryEndpoint(patientId);
            const response = await api.client.post(url, filters);
            
            // Validate and parse the response
            const visitHistory = PaginatedVisitHistoryResponseSchema.parse(response.data);
            
            return ResEither.data(visitHistory);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }
}
