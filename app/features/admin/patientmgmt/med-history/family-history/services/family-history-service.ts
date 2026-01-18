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
    patientId: number;
    visitId?: number; // ✅ ADD THIS
    visitType?: string; // ✅ ADD THIS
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
    patientId: number;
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

    // ✅ CORRECTED: GET endpoint with patientId, visitId, visitType
    static async getPatientData(
        patientId: number,
        visitId: number = 1,
        visitType: string = 'Fam'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            // ✅ CORRECT URL FORMAT: /dev/api/patient/medicalhistorydata/{patientId}/{visitId}/{visitType}
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            console.log('=== GET PATIENT DATA ===');
            console.log('URL:', url);
            console.log('Patient ID:', patientId);
            console.log('Visit ID:', visitId);
            console.log('Visit Type:', visitType);
            console.log('=======================');
            
            const response = await api.client.get(url);
            
            console.log('=== GET RESPONSE SUCCESS ===');
            console.log('Status:', response.status);
            console.log('Data:', response.data);
            console.log('Number of records:', Array.isArray(response.data) ? response.data.length : 0);
            console.log('===========================');
            
            logger.info('[FamilyHistoryService] Patient data loaded successfully');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            console.log('=== GET REQUEST FAILED ===');
            console.log('Status:', e.response?.status);
            console.log('Error:', e.response?.data);
            console.log('==========================');
            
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

    // ✅ SAVE: POST /dev/api/patient/medicalhistorydata
    static async save(payload: MedicalHistoryDataPayload[]): Promise<ResEither<AppError, any>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata';
            
            if (payload.length === 0) {
                logger.warn('[FamilyHistoryService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            console.log('=== SAVING FAMILY HISTORY ===');
            console.log('URL:', url);
            console.log('Number of items:', payload.length);
            console.log('============================');
            
            const response = await api.client.post(url, payload);
            
            console.log('=== SAVE SUCCESS ===');
            console.log('Status:', response.status);
            console.log('Saved records:', response.data.length);
            console.log('===================');
            
            logger.info('[FamilyHistoryService] Save successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            console.log('=== SAVE FAILED ===');
            console.log('Status:', e.response?.status);
            console.log('Error:', e.response?.data);
            console.log('==================');
            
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

    // ✅ UPDATE: POST /dev/api/patient/medicalhistorydata/{patientId}/{visitId}/{visitType}
    static async update(
        patientId: number,
        visitId: number,
        visitType: string,
        payload: MedicalHistoryDataPayload[]
    ): Promise<ResEither<AppError, any>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            console.log('=== UPDATING FAMILY HISTORY ===');
            console.log('URL:', url);
            console.log('Number of items:', payload.length);
            console.log('==============================');
            
            const response = await api.client.post(url, payload);
            
            console.log('=== UPDATE SUCCESS ===');
            console.log('Status:', response.status);
            console.log('Updated records:', response.data.length);
            console.log('=====================');
            
            logger.info('[FamilyHistoryService] Update successful');
            return ResEither.data(response.data);
            
        } catch (e: any) {
            console.log('=== UPDATE FAILED ===');
            console.log('Status:', e.response?.status);
            console.log('Error:', e.response?.data);
            console.log('====================');
            
            logger.error('[FamilyHistoryService] Update failed:', e);
            
            let errorMessage = 'Failed to update family history';
            if (e.response?.data?.detail) {
                errorMessage = e.response.data.detail;
            }
            
            return ResEither.error(new AppError(errorMessage, e.response?.status));
        }
    }
}