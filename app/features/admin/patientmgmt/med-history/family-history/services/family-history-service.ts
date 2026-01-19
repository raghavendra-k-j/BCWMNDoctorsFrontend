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
    medicalHistoryMasterId: number;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: string;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
}

// ✅ NEW: Response from backend when fetching patient data
export interface MedicalHistoryDataItem {
    medicalHistoryDataId: number;
    facilityId: number;
    branchId: number;
    patientId: number;
    medicalHistoryMasterId: number;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: string; // Will be "0" or "1" from backend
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

    // ✅ NEW: Fetch existing patient data
    static async getPatientData(
        patientId: number,
        category: string = 'Family History'
    ): Promise<ResEither<AppError, MedicalHistoryDataItem[]>> {
        try {
            const url = `/dev/api/patient/${patientId}/medicalhistorydata/${encodeURIComponent(category)}`;
            logger.debug('[FamilyHistoryService] Fetching patient data from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[FamilyHistoryService] Patient data response:', response.data);
            return ResEither.data(response.data);
        } catch (e: any) {
            // If 404, patient has no history yet - return empty array
            if (e.response?.status === 404) {
                logger.info('[FamilyHistoryService] No existing data for patient:', patientId);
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

    static async save(payload: MedicalHistoryDataPayload[]): Promise<ResEither<AppError, any>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata';
            
            if (payload.length === 0) {
                logger.warn('[FamilyHistoryService] No data to save');
                return ResEither.error(new AppError('No data to save', 400));
            }
            
            const firstItem = payload[0];
            if (!firstItem.patientId || firstItem.patientId === 0) {
                logger.warn('[FamilyHistoryService] Invalid patient ID:', firstItem.patientId);
                return ResEither.error(new AppError('Invalid patient ID', 400));
            }
            
            logger.debug('[FamilyHistoryService] Saving to:', url);
            logger.debug('[FamilyHistoryService] Number of items:', payload.length);
            payload.forEach((item, index) => {
                logger.debug(`[FamilyHistoryService] Item ${index}:`, {
                    medicalHistoryMasterId: item.medicalHistoryMasterId,
                    selectedOption: item.meddSelectedOption,
                    since: item.meddSince,
                    isRisk: item.meddIsRisk,
                    hasNotes: !!item.meddNotes,
                    hasPlan: !!item.meddPlanOfManagement
                });
            });
            logger.debug('[FamilyHistoryService] Full payload:', JSON.stringify(payload, null, 2));
            
            const response = await api.client.post(url, payload);
            
            logger.info('[FamilyHistoryService] Save successful:', response.data);
            return ResEither.data(response.data);
            
        } catch (e: any) {
            logger.error('[FamilyHistoryService] Save failed:', {
                message: e.message,
                status: e.response?.status,
                statusText: e.response?.statusText,
                responseData: e.response?.data,
                requestPayload: JSON.stringify(payload, null, 2),
                stack: e.stack
            });
            
            let errorMessage = 'Failed to save family history';
            let errorDetails = '';
            
            if (e.response?.data?.exceptionMessage) {
                // Extract the actual error from the backend
                errorMessage = 'Database error: ' + e.response.data.exceptionMessage;
            } else if (e.response?.data?.detail) {
                errorMessage = e.response.data.detail;
                errorDetails = e.response.data.message || '';
            } else if (e.response?.data?.message) {
                errorMessage = e.response.data.message;
            } else if (e.response?.status === 404) {
                errorMessage = 'Patient not found. Please verify the patient ID.';
            } else if (e.response?.status === 500) {
                errorMessage = 'Server error occurred while saving';
                errorDetails = 'This might be due to: missing required fields, invalid data format, or database constraints. Check the console for details.';
            } else if (e.response?.status === 400) {
                errorMessage = 'Invalid data format';
                errorDetails = e.response.data?.error || 'Please check your input';
            }
            
            const fullErrorMessage = errorDetails 
                ? `${errorMessage}. ${errorDetails}` 
                : errorMessage;
            
            console.error('=== DETAILED ERROR ===');
            console.error('Status:', e.response?.status);
            console.error('Message:', errorMessage);
            console.error('Details:', errorDetails);
            console.error('Response:', e.response?.data);
            console.error('Payload sent:', payload);
            console.error('=====================');
            
            return ResEither.error(new AppError(fullErrorMessage, e.response?.status));
        }
    }
}