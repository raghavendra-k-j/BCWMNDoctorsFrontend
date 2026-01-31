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

export class SurgicalHistoryService {
    static async getMasterData(): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
        try {
            const url = '/dev/api/patient/medicalhistorymaster/Surgical%20History';
            logger.debug('[SurgicalHistoryService] Fetching master data from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[SurgicalHistoryService] Master data response:', response.data);
            return ResEither.data(response.data);
        } catch (e: any) {
            logger.error('[SurgicalHistoryService] Failed to fetch master data:', {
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
        visitType: string = 'Surg'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[SurgicalHistoryService] Fetching patient data from:', url);
            
            const response = await api.client.get(url);
            
            logger.info('[SurgicalHistoryService] Patient data loaded successfully');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            if (e.response?.status === 404) {
                logger.info('[SurgicalHistoryService] No data found for patient');
                return ResEither.data([]);
            }
            
            if (e.response?.status === 401 || e.response?.status === 403) {
                logger.warn('[SurgicalHistoryService] Authorization error');
                return ResEither.data([]);
            }
            
            logger.error('[SurgicalHistoryService] Failed to fetch patient data:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    // ✅ FIXED: Added patientId, visitId, visitType parameters to URL
    static async save(
        patientId: string | number,
        visitId: number,
        visitType: string,
        payload: MedicalHistoryDataPayload[]
    ): Promise<ResEither<AppError, any>> {
        try {
            // ✅ Use the same URL pattern as Past History and Drug Allergies
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            if (payload.length === 0) {
                logger.warn('[SurgicalHistoryService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            logger.info('[SurgicalHistoryService] Saving data:', {
                url,
                method: 'POST',
                patientId,
                visitId,
                visitType,
                payloadCount: payload.length,
                surgeries: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    surgery: p.meddSelectedOption
                }))
            });
            
            const response = await api.client.post(url, payload);
            
            logger.info('[SurgicalHistoryService] Save successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[SurgicalHistoryService] Save failed:', {
                message: e.message,
                status: e.response?.status,
                statusText: e.response?.statusText,
                data: e.response?.data,
                url: `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`
            });
            
            let errorMessage = 'Failed to save surgical history';
            
            if (e.response?.data?.exceptionMessage) {
                errorMessage = 'Database error: ' + e.response.data.exceptionMessage;
            } else if (e.response?.data?.detail) {
                errorMessage = e.response.data.detail;
            } else if (e.response?.data?.message) {
                errorMessage = e.response.data.message;
            } else if (e.response?.status === 400) {
                errorMessage = 'Invalid data sent to server. Please check the form data.';
            } else if (e.response?.status === 404) {
                errorMessage = 'API endpoint not found. Please check the server configuration.';
            }
            
            return ResEither.error(new AppError(errorMessage, e.response?.status));
        }
    }

    static async update(
        patientId: string | number,
        visitId: number,
        visitType: string,
        payload: MedicalHistoryDataPayload[]
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            const response = await api.client.post(url, payload);
            
            logger.info('[SurgicalHistoryService] Update successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[SurgicalHistoryService] Update failed:', e);
            
            let errorMessage = 'Failed to update surgical history';
            if (e.response?.data?.detail) {
                errorMessage = e.response.data.detail;
            }
            
            return ResEither.error(new AppError(errorMessage, e.response?.status));
        }
    }
}