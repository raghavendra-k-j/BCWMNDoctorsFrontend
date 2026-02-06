import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import { logger } from '@/core/utils/logger';
import type { CurrentMedication } from "./model";

// ✅ CREATE Request
interface CreatePrescriptionRequest {
    id: null;
    patientId: string;
    branchId: number;
    doctorId: number;
    visitId: number;
    visitType: string;
    noteId: number;
    isCurrentMedication: boolean;
    visitDate: string;
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url: string;
    medIntakeTiming: string;
}

// ✅ UPDATE Request - EXACT match to Swagger
interface UpdatePrescriptionRequest {
    presscriptionId: number;  // ✅ NOT "id"
    branchId: number;
    doctorId: number;
    patientId: string;
    visitId: number;
    visitType: string;
    noteId: number;
    isCurrentMedication: boolean;
    visitDate?: string;       // ✅ Optional
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url: string;
    meanTime: string;         // ✅ NOT "medIntakeTiming"
}

// ✅ Response structure
interface PrescriptionResponse {
    presscriptionId?: number;
    branchId?: number;
    doctorId?: number | null;
    patientId?: string;
    visitId?: number;
    visitType?: string | null;
    noteId?: number;
    isCurrentMedication?: boolean;
    medName?: string;
    dose?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
    url?: string | null;
    meanTime?: string;
}

export class CurrentMedicationService {
    
    static async getAll(
        patientId: string,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[CurrentMedicationService] GET:', url);
            
            const response = await api.client.get(url);
            
            const dataList: any[] = Array.isArray(response.data) ? response.data : [];
            
            const medications: CurrentMedication[] = dataList
                .filter((item: any) => {
                    const isCurrent = item.isCurrentMedication === true || 
                                    item.isCurrentMedication === 'true' ||
                                    item.isCurrentMedication === 1;
                    return isCurrent;
                })
                .map((item: PrescriptionResponse) => ({
                    id: item.presscriptionId || 0,
                    patientId: item.patientId || patientId,
                    medicineName: item.medName || "",
                    dose: item.dose || "",
                    medIntakeTiming: item.meanTime || "",
                    frequency: item.frequency || "",
                    duration: item.duration || "",
                    instructions: item.instructions || ""
                }));
            
            logger.info('[CurrentMedicationService] Loaded medications:', medications.length);
            return ResEither.data(medications);
            
        } catch (e: any) {
            if (e.response?.status === 404 || e.response?.status === 401 || e.response?.status === 403) {
                return ResEither.data([]);
            }
            
            logger.error('[CurrentMedicationService] GET failed:', e.message);
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async create(
        patientId: string, 
        data: Omit<CurrentMedication, "id" | "patientId">,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata/currentmedication';
            
            const payload: CreatePrescriptionRequest[] = [{
                id: null,
                patientId: patientId,
                branchId: 1,
                doctorId: 2,
                visitId: visitId,
                visitType: visitType,
                noteId: 0,
                isCurrentMedication: true,
                visitDate: new Date().toISOString(),
                medName: data.medicineName,
                dose: data.dose,
                frequency: data.frequency || "",
                duration: data.duration || "",
                instructions: data.instructions || "",
                url: "",
                medIntakeTiming: data.medIntakeTiming || ""
            }];

            logger.info('[CurrentMedicationService] CREATE:', {
                url,
                medName: data.medicineName
            });

            const response = await api.client.post(url, payload);
            
            const responseList: PrescriptionResponse[] = Array.isArray(response.data) ? response.data : [response.data];
            
            if (responseList.length > 0) {
                const item = responseList[0];
                const createdId = item.presscriptionId || 0;
                
                logger.info('[CurrentMedicationService] Created, id:', createdId);
                
                return ResEither.data({
                    id: createdId,
                    patientId: item.patientId || patientId,
                    medicineName: item.medName || data.medicineName,
                    dose: item.dose || data.dose,
                    medIntakeTiming: item.meanTime || data.medIntakeTiming || "",
                    frequency: item.frequency || data.frequency || "",
                    duration: item.duration || data.duration || "",
                    instructions: item.instructions || data.instructions || ""
                });
            }
            
            throw new Error("No medication returned");
            
        } catch (e: any) {
            logger.error('[CurrentMedicationService] CREATE failed:', e.message);
            
            let errorMessage = 'Failed to create medication';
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

    // ✅ COMPLETELY FIXED UPDATE
    static async update(
        patientId: string, 
        id: number, 
        data: Partial<CurrentMedication>,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            const payload: UpdatePrescriptionRequest[] = [{
                presscriptionId: id,      // ✅ NOT "id"
                branchId: 1,
                doctorId: 2,
                patientId: patientId,
                visitId: visitId,
                visitType: visitType,
                noteId: 0,
                isCurrentMedication: true,
                visitDate: new Date().toISOString(),
                medName: data.medicineName || "",
                dose: data.dose || "",
                frequency: data.frequency || "",
                duration: data.duration || "",
                instructions: data.instructions || "",
                url: "",
                meanTime: data.medIntakeTiming || "" 
            }];

            logger.info('[CurrentMedicationService] UPDATE:', {
                url,
                presscriptionId: id,
                medName: data.medicineName,
                payload: payload[0]
            });

            const response = await api.client.post(url, payload);
            
            logger.debug('[CurrentMedicationService] UPDATE response:', response.data);
            
            const responseList: PrescriptionResponse[] = Array.isArray(response.data) ? response.data : [response.data];
            
            if (responseList.length > 0) {
                const item = responseList[0];
                const updatedId = item.presscriptionId || id;
                
                logger.info('[CurrentMedicationService] Updated successfully, returned id:', updatedId);
                
                return ResEither.data({
                    id: updatedId,
                    patientId: item.patientId || patientId,
                    medicineName: item.medName || data.medicineName || "",
                    dose: item.dose || data.dose || "",
                    medIntakeTiming: item.meanTime || data.medIntakeTiming || "",
                    frequency: item.frequency || data.frequency || "",
                    duration: item.duration || data.duration || "",
                    instructions: item.instructions || data.instructions || ""
                });
            }
            
            throw new Error("No medication returned");
            
        } catch (e: any) {
            logger.error('[CurrentMedicationService] UPDATE failed:', {
                message: e.message,
                response: e.response?.data
            });
            
            let errorMessage = 'Failed to update medication';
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

    // ✅ DELETE medication
    static async delete(
        patientId: string,
        id: number,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, void>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${id}/${visitId}/${visitType}`;
            
            logger.info('[CurrentMedicationService] DELETE:', {
                url,
                presscriptionId: id
            });

            await api.client.delete(url);
            
            logger.info('[CurrentMedicationService] Deleted successfully, id:', id);
            
            return ResEither.data(undefined);
            
        } catch (e: any) {
            logger.error('[CurrentMedicationService] DELETE failed:', {
                message: e.message,
                response: e.response?.data
            });
            
            let errorMessage = 'Failed to delete medication';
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