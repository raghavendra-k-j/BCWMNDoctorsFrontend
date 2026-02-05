import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import { logger } from '@/core/utils/logger';
import type { CurrentMedication } from "./model";

// ✅ Request structure (what we SEND to backend)
interface PrescriptionRequest {
    presscriptionId?: number;  // ✅ For UPDATE (with existing ID)
    patientid: string;
    branchId: number;
    doctorId: number;
    visitId: number;
    visitType: string;
    noteId: number;
    isCurrentMedication: boolean;
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url: string;
    meanTime: string;  // ✅ Backend uses "meanTime" not "medIntakeTiming"
}

// ✅ Response structure (what backend RETURNS) - matches your screenshot
interface PrescriptionResponse {
    presscriptionId: number;  // ✅ Note the spelling
    branchId: number;
    doctorId: number;
    patientid: string;
    visitId: number;
    visitType: string;
    noteId: number;
    isCurrentMedication: boolean;
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url: string;
    meanTime: string;  // ✅ Backend uses "meanTime"
}

export class CurrentMedicationService {
    
    // ✅ GET - Fetch all current medications
    static async getAll(
        patientId: string,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication[]>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            logger.debug('[CurrentMedicationService] Fetching medications from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[CurrentMedicationService] Raw response:', response.data);
            
            // ✅ Response is an array of prescriptions
            const prescriptionList: PrescriptionResponse[] = Array.isArray(response.data) 
                ? response.data 
                : [];
            
            // ✅ Filter only current medications
            const medications: CurrentMedication[] = prescriptionList
                .filter((p: PrescriptionResponse) => p.isCurrentMedication === true)
                .map((prescription: PrescriptionResponse) => ({
                    id: prescription.presscriptionId,  // ✅ Correct field name
                    patientId: prescription.patientid,
                    medicineName: prescription.medName || "",
                    dose: prescription.dose || "",
                    medIntakeTiming: prescription.meanTime || "",  // ✅ meanTime → medIntakeTiming
                    frequency: prescription.frequency || "",
                    duration: prescription.duration || "",
                    instructions: prescription.instructions || ""
                }));
            
            logger.info('[CurrentMedicationService] Loaded current medications:', medications.length);
            return ResEither.data(medications);
            
        } catch (e: any) {
            if (e.response?.status === 404) {
                logger.info('[CurrentMedicationService] No data found for patient:', patientId);
                return ResEither.data([]);
            }
            
            if (e.response?.status === 401 || e.response?.status === 403) {
                logger.warn('[CurrentMedicationService] Authorization error for patient:', patientId);
                return ResEither.data([]);
            }
            
            logger.error('[CurrentMedicationService] Failed to fetch medications:', {
                patientId,
                message: e.message,
                response: e.response?.data
            });
            return ResEither.error(AppError.fromAny(e));
        }
    }

    // ✅ CREATE - Add new current medication
    static async create(
        patientId: string, 
        data: Omit<CurrentMedication, "id" | "patientId">,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = '/dev/api/patient/medicalhistorydata/currentmedication';
            
            // ✅ Direct prescription payload matching backend structure
            const payload: PrescriptionRequest[] = [{
                presscriptionId: 0,  // ✅ 0 for new record
                patientid: patientId,  // ✅ lowercase 'id'
                branchId: 1,
                doctorId: 0,
                visitId: visitId,
                visitType: visitType,
                noteId: 0,
                isCurrentMedication: true,  // ✅ CRITICAL
                medName: data.medicineName,
                dose: data.dose,
                frequency: data.frequency || "",
                duration: data.duration || "",
                instructions: data.instructions || "",
                url: "",
                meanTime: data.medIntakeTiming || ""  // ✅ medIntakeTiming → meanTime
            }];

            logger.info('[CurrentMedicationService] Creating medication:', {
                url,
                visitType,
                medicineName: data.medicineName,
                payload
            });

            const response = await api.client.post(url, payload);
            
            logger.debug('[CurrentMedicationService] Create response:', response.data);
            
            // ✅ Response is an array
            const responseList: PrescriptionResponse[] = Array.isArray(response.data) 
                ? response.data 
                : [];
            
            if (responseList.length > 0) {
                const prescription = responseList[0];
                
                logger.info('[CurrentMedicationService] Medication created successfully, id:', prescription.presscriptionId);
                
                return ResEither.data({
                    id: prescription.presscriptionId,  // ✅ Correct field name
                    patientId: prescription.patientid,
                    medicineName: prescription.medName,
                    dose: prescription.dose,
                    medIntakeTiming: prescription.meanTime || "",  // ✅ meanTime → medIntakeTiming
                    frequency: prescription.frequency || "",
                    duration: prescription.duration || "",
                    instructions: prescription.instructions || ""
                });
            }
            
            throw new Error("No medication returned in response");
            
        } catch (e: any) {
            logger.error('[CurrentMedicationService] Create failed:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
            });
            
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

    // ✅ UPDATE - Update existing current medication
    static async update(
        patientId: string, 
        id: number, 
        data: Partial<CurrentMedication>,
        visitId: number = 1,
        visitType: string = 'ANC'
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
            
            // ✅ Direct prescription payload with existing ID
            const payload: PrescriptionRequest[] = [{
                presscriptionId: id,  // ✅ Existing ID for update
                patientid: patientId,  // ✅ lowercase 'id'
                branchId: 1,
                doctorId: 0,
                visitId: visitId,
                visitType: visitType,
                noteId: 0,
                isCurrentMedication: true,  // ✅ CRITICAL
                medName: data.medicineName || "",
                dose: data.dose || "",
                frequency: data.frequency || "",
                duration: data.duration || "",
                instructions: data.instructions || "",
                url: "",
                meanTime: data.medIntakeTiming || ""  // ✅ medIntakeTiming → meanTime
            }];

            logger.info('[CurrentMedicationService] Updating medication:', {
                url,
                visitType,
                id,
                medicineName: data.medicineName,
                payload
            });

            const response = await api.client.post(url, payload);
            
            logger.debug('[CurrentMedicationService] Update response:', response.data);
            
            // ✅ Response is an array
            const responseList: PrescriptionResponse[] = Array.isArray(response.data) 
                ? response.data 
                : [];
            
            if (responseList.length > 0) {
                const prescription = responseList[0];
                
                logger.info('[CurrentMedicationService] Medication updated successfully, id:', prescription.presscriptionId);
                
                return ResEither.data({
                    id: prescription.presscriptionId,  // ✅ Correct field name
                    patientId: prescription.patientid,
                    medicineName: prescription.medName,
                    dose: prescription.dose,
                    medIntakeTiming: prescription.meanTime || "",  // ✅ meanTime → medIntakeTiming
                    frequency: prescription.frequency || "",
                    duration: prescription.duration || "",
                    instructions: prescription.instructions || ""
                });
            }
            
            throw new Error("No medication returned in response");
            
        } catch (e: any) {
            logger.error('[CurrentMedicationService] Update failed:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status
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
}