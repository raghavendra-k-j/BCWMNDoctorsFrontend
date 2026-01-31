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

export class DrugAllergiesService {
    static async getMasterData(): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
        try {
            // ✅ Use "Drug Allergies" instead of just "Drug"
            const url = '/dev/api/patient/medicalhistorymaster/Drug%20Allergies';
            logger.debug('[DrugAllergiesService] Fetching master data from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[DrugAllergiesService] Master data response:', response.data);
            return ResEither.data(response.data);
        } catch (e: any) {
            logger.error('[DrugAllergiesService] Failed to fetch master data:', {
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
        visitType: string = 'Drug'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[DrugAllergiesService] Fetching patient data from:', url);
            
            const response = await api.client.get(url);
            
            logger.info('[DrugAllergiesService] Patient data loaded successfully for patient:', patientId);
            return ResEither.data(response.data);
            
        } catch (e: any) {
            if (e.response?.status === 404) {
                logger.info('[DrugAllergiesService] No data found for patient:', patientId);
                return ResEither.data([]);
            }
            
            if (e.response?.status === 401 || e.response?.status === 403) {
                logger.warn('[DrugAllergiesService] Authorization error for patient:', patientId);
                return ResEither.data([]);
            }
            
            logger.error('[DrugAllergiesService] Failed to fetch patient data:', {
                patientId,
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async save(
        patientId: string | number,
        visitId: number,
        visitType: string,
        payload: MedicalHistoryDataPayload[]
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            if (payload.length === 0) {
                logger.warn('[DrugAllergiesService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            const hasExistingIds = payload.some(item => item.medicalHistoryDataId && item.medicalHistoryDataId > 0);
            
            logger.info('[DrugAllergiesService] Saving data:', {
                url,
                method: 'POST',
                operation: hasExistingIds ? 'UPDATE' : 'CREATE',
                patientId,
                visitId,
                visitType,
                payloadCount: payload.length,
                items: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    allergen: p.meddSelectedOption,
                    patientId: p.patientId,
                    facilityId: p.facilityId,
                    branchId: p.branchId
                })),
                fullPayload: JSON.stringify(payload, null, 2)
            });
            
            const response = await api.client.post(url, payload);
            
            logger.info('[DrugAllergiesService] Save successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[DrugAllergiesService] Save failed:', {
                message: e.message,
                status: e.response?.status,
                statusText: e.response?.statusText,
                data: e.response?.data,
                url: `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`,
                payloadSummary: payload.map(p => ({
                    medicalHistoryDataId: p.medicalHistoryDataId,
                    medicalHistoryMasterId: p.medicalHistoryMasterId,
                    patientId: p.patientId,
                    facilityId: p.facilityId,
                    branchId: p.branchId,
                    visitType: p.visitType
                }))
            });
            
            let errorMessage = 'Failed to save drug allergies';
            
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
}