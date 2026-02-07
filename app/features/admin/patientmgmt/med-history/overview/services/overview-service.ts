import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { logger } from '@/core/utils/logger';

// ✅ Response structure from the backend
export interface OverviewResponse {
    pastHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    surgicalHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    familyHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    personalHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    drugAllergies: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    currentMedications: {
        count: number;
        isRisk: boolean | null;
        lastUpdated: string | null;
        items: string[]; // Just medicine names
    };
}

export interface OverviewItem {
    medicalHistoryDataId: number;
    medicalHistoryMasterId: number;
    name: string;
    category: string;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: boolean;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
    createdAt: string;
    updatedAt: string;
}

export class OverviewService {
    /**
     * Get complete medical history overview for a patient
     * This single endpoint returns all medical history data
     */
    static async getOverview(patientId: string | number): Promise<ResEither<AppError, OverviewResponse>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/overview/${patientId}`;
            
            logger.debug('[OverviewService] Fetching overview from:', url);
            
            const response = await api.client.get(url);
            
            logger.info('[OverviewService] Overview loaded successfully for patient:', patientId);
            logger.debug('[OverviewService] Overview data:', {
                pastHistory: response.data.pastHistory?.count || 0,
                surgicalHistory: response.data.surgicalHistory?.count || 0,
                familyHistory: response.data.familyHistory?.count || 0,
                personalHistory: response.data.personalHistory?.count || 0,
                drugAllergies: response.data.drugAllergies?.count || 0,
                currentMedications: response.data.currentMedications?.count || 0
            });
            
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[OverviewService] Failed to fetch overview:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status,
                patientId
            });
            
            if (e.response?.status === 404) {
                logger.info('[OverviewService] No data found for patient:', patientId);
                // Return empty structure
                return ResEither.data({
                    pastHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    surgicalHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    familyHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    personalHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    drugAllergies: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    currentMedications: { count: 0, isRisk: null, lastUpdated: null, items: [] }
                });
            }
            
            return ResEither.error(AppError.fromAny(e));
        }
    }
}