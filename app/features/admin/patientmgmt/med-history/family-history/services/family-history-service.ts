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

export class FamilyHistoryService {
    static async getMasterData(): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
        try {
            const url = '/dev/api/patient/medicalhistorymaster/Family%20History';
            logger.debug('[FamilyHistoryService] Fetching master data from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[FamilyHistoryService] Master data response:', response.data);
            return ResEither.data(response.data);
        } catch (e: any) {
            logger.error('[FamilyHistoryService] Failed to fetch master data:', {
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
        visitType: string = 'Fam'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[FamilyHistoryService] Fetching patient data from:', url);
            
            const response = await api.client.get(url);
            
            logger.info('[FamilyHistoryService] Patient data loaded successfully');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            if (e.response?.status === 404) {
                logger.info('[FamilyHistoryService] No data found for patient');
                return ResEither.data([]);
            }
            
            if (e.response?.status === 401 || e.response?.status === 403) {
                logger.warn('[FamilyHistoryService] Authorization error');
                return ResEither.data([]);
            }
            
            logger.error('[FamilyHistoryService] Failed to fetch patient data:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    // ✅ SAVE (CREATE): Use simple URL - NO parameters
    static async save(payload: MedicalHistoryDataPayload[]): Promise<ResEither<AppError, any>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata';
            
            if (payload.length === 0) {
                logger.warn('[FamilyHistoryService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            logger.info('[FamilyHistoryService] Creating new family history:', {
                url,
                method: 'POST',
                payloadCount: payload.length,
                conditions: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    condition: p.meddSelectedOption
                }))
            });
            
            const response = await api.client.post(url, payload);
            
            logger.info('[FamilyHistoryService] Save successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[FamilyHistoryService] Save failed:', {
                message: e.message,
                status: e.response?.status,
                data: e.response?.data
            });
            
            let errorMessage = 'Failed to save family history';
            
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

    // ✅ UPDATE: Use parameterized URL - WITH parameters
    static async update(
        patientId: string | number,
        visitId: number,
        visitType: string,
        payload: MedicalHistoryDataPayload[]
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.info('[FamilyHistoryService] Updating family history:', {
                url,
                method: 'POST',
                patientId,
                visitId,
                visitType,
                payloadCount: payload.length,
                conditions: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    condition: p.meddSelectedOption
                }))
            });
            
            const response = await api.client.post(url, payload);
            
            logger.info('[FamilyHistoryService] Update successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[FamilyHistoryService] Update failed:', {
                message: e.message,
                status: e.response?.status,
                data: e.response?.data
            });
            
            let errorMessage = 'Failed to update family history';
            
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