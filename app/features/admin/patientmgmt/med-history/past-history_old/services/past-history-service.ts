import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { logger } from '@/core/utils/logger';

export interface MedicalHistoryMasterItem {
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    inputType: string;
    options: string;
    displayDefault: string;
    displayOrder: number;
    isActive: boolean;
}

export interface MedicalHistoryDataPayload {
    medicalHistoryDataId?: number;
    facilityId: number;
    branchId: number;
    patientId: string | number;
    visitId?: number;
    visitType?: string;
    medicalHistoryMasterId: number;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: boolean;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
}

export interface MedicalHistoryDataItem {
    medicalHistoryDataId: number;
    facilityId: number;
    branchId: number;
    patientId: string | number;
    medicalHistoryMasterId: number;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: boolean;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
    createdAt?: string;
    updatedAt?: string;
}

export class PastHistoryService {
    static async getMasterData(): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
        try {
            const url = '/dev/api/patient/medicalhistorymaster/Past%20History';
            logger.debug('[PastHistoryService] Fetching master data from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[PastHistoryService] Master data response:', response.data);
            return ResEither.data(response.data);
        } catch (e: any) {
            logger.error('[PastHistoryService] Failed to fetch master data:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async getPatientData(
        patientId: string | number,
        visitId: number = 1,
        visitType: string = 'Past'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[PastHistoryService] Fetching patient data from:', url);
            
            const response = await api.client.get(url);
            
            logger.info('[PastHistoryService] Patient data loaded successfully for patient:', patientId);
            return ResEither.data(response.data);
            
        } catch (e: any) {
            if (e.response?.status === 404) {
                logger.info('[PastHistoryService] No data found for patient:', patientId);
                return ResEither.data([]);
            }
            
            if (e.response?.status === 401 || e.response?.status === 403) {
                logger.warn('[PastHistoryService] Authorization error for patient:', patientId);
                return ResEither.data([]);
            }
            
            logger.error('[PastHistoryService] Failed to fetch patient data:', {
                patientId,
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    // ✅ Single method for both create and update
    static async save(payload: MedicalHistoryDataPayload[]): Promise<ResEither<AppError, any>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata';
            
            if (payload.length === 0) {
                logger.warn('[PastHistoryService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            // ✅ Determine if this is create or update based on payload
            const hasExistingIds = payload.some(item => item.medicalHistoryDataId && item.medicalHistoryDataId > 0);
            
            logger.info('[PastHistoryService] Saving data:', {
                url,
                operation: hasExistingIds ? 'UPDATE' : 'CREATE',
                patientId: payload[0]?.patientId,
                payloadCount: payload.length,
                items: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    selectedOption: p.meddSelectedOption
                }))
            });
            
            const response = await api.client.post(url, payload);
            
            logger.info('[PastHistoryService] Save successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[PastHistoryService] Save failed:', {
                message: e.message,
                status: e.response?.status,
                data: e.response?.data,
                payload: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    patientId: p.patientId
                }))
            });
            
            let errorMessage = 'Failed to save past history';
            
            if (e.response?.data?.exceptionMessage) {
                errorMessage = 'Database error: ' + e.response.data.exceptionMessage;
            } else if (e.response?.data?.detail) {
                errorMessage = e.response.data.detail;
            } else if (e.response?.data?.message) {
                errorMessage = e.response.data.message;
            }
            
            return ResEither.error(new AppError(errorMessage, e.response?.status));
        }
    }
}