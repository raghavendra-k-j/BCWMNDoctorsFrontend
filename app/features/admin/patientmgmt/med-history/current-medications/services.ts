import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import type { CurrentMedication } from "./model";

// ✅ Backend expects this structure based on swagger
interface MedicalHistoryDataPayload {
    medicalHistoryDataId: number;
    facilityId: number;
    branchId: number;
    patientId: string;
    visitId: number;
    visitType: string;
    pregnancyNumber?: number;
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: boolean;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
    prescriptionReqList: PrescriptionRequest[];
}

interface PrescriptionRequest {
    id?: number;
    patientId: string;
    branchId: number;
    doctorId?: number;
    visitId: number;
    visitType: string;
    noteId?: number;
    isCurrentMedication: boolean;
    visitDate?: string;
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url?: string;
    medIntakeTiming: string;
}

// ✅ Backend response structure (actual format)
interface BackendResponse {
    medicalHistoryDataDetailsList: any[];
    prescriptionDetailsDTOList: PrescriptionDTO[];
}

interface PrescriptionDTO {
    presscriptionId: number;
    branchId: number;
    doctorId?: number;
    patientId: string;
    visitId: number;
    visitType?: string;
    noteId?: number;
    isCurrentMedication: boolean;
    medName: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string;
    url?: string;
    meanTime: string;  // ✅ Backend uses "meanTime" not "medIntakeTiming"
}

export class CurrentMedicationService {
    private static readonly BASE_URL = "/dev/api/patient/medicalhistorydata";
    
    static async getAll(patientId: string): Promise<ResEither<AppError, CurrentMedication[]>> {
        try {
            // ✅ FIXED: Backend doesn't support GET, use POST with query payload
            const payload: MedicalHistoryDataPayload[] = [{
                medicalHistoryDataId: 0,
                facilityId: 1,
                branchId: 1,
                patientId: patientId,
                visitId: 1,
                visitType: "Current",
                pregnancyNumber: 0,
                medicalHistoryMasterId: 0,
                category: "CURRENTMEDICATION",
                name: "Current Medications",
                meddSelectedOption: "",
                meddSince: "",
                meddIsRisk: false,
                meddNotes: "",
                meddPlanOfManagement: "",
                meddComments: "",
                prescriptionReqList: []  // Empty list for fetching
            }];

            const response = await api.client.post(this.BASE_URL, payload);
            
            const data = response.data;
            
            // ✅ Handle the actual response structure
            if (data.prescriptionDetailsDTOList && Array.isArray(data.prescriptionDetailsDTOList)) {
                const medications: CurrentMedication[] = data.prescriptionDetailsDTOList
                    .filter((p: PrescriptionDTO) => p.isCurrentMedication)
                    .map((prescription: PrescriptionDTO) => ({
                        id: prescription.presscriptionId,
                        patientId: prescription.patientId,
                        medicineName: prescription.medName || "",
                        dose: prescription.dose || "",
                        medIntakeTiming: prescription.meanTime || "",
                        frequency: prescription.frequency || "",
                        duration: prescription.duration || "",
                        instructions: prescription.instructions || ""
                    }));
                
                return ResEither.data(medications);
            }
            
            return ResEither.data([]);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async create(
        patientId: string, 
        data: Omit<CurrentMedication, "id" | "patientId">
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const payload: MedicalHistoryDataPayload[] = [{
                medicalHistoryDataId: 0,
                facilityId: 1,
                branchId: 1,
                patientId: patientId,
                visitId: 1,
                visitType: "Current",
                pregnancyNumber: 0,
                medicalHistoryMasterId: 0,
                category: "CURRENTMEDICATION",
                name: "Current Medications",
                meddSelectedOption: "",
                meddSince: "",
                meddIsRisk: false,
                meddNotes: "",
                meddPlanOfManagement: "",
                meddComments: "",
                prescriptionReqList: [{
                    patientId: patientId,
                    branchId: 1,
                    visitId: 1,
                    visitType: "Current",
                    isCurrentMedication: true,
                    medName: data.medicineName,
                    dose: data.dose,
                    frequency: data.frequency || "",
                    duration: data.duration || "",
                    instructions: data.instructions || "",
                    medIntakeTiming: data.medIntakeTiming || ""
                }]
            }];

            const response = await api.client.post(this.BASE_URL, payload);
            
            // ✅ Handle actual backend response structure
            const responseData = response.data as BackendResponse;
            if (responseData.prescriptionDetailsDTOList && responseData.prescriptionDetailsDTOList.length > 0) {
                const prescription = responseData.prescriptionDetailsDTOList[0];
                return ResEither.data({
                    id: prescription.presscriptionId,
                    patientId: prescription.patientId,
                    medicineName: prescription.medName,
                    dose: prescription.dose,
                    medIntakeTiming: prescription.meanTime || "",
                    frequency: prescription.frequency || "",
                    duration: prescription.duration || "",
                    instructions: prescription.instructions || ""
                });
            }
            
            throw new Error("Failed to extract created medication from response");
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async update(
        patientId: string, 
        id: number, 
        data: Partial<CurrentMedication>
    ): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const payload: MedicalHistoryDataPayload[] = [{
                medicalHistoryDataId: 0,
                facilityId: 1,
                branchId: 1,
                patientId: patientId,
                visitId: 1,
                visitType: "Current",
                pregnancyNumber: 0,
                medicalHistoryMasterId: 0,
                category: "CURRENTMEDICATION",
                name: "Current Medications",
                meddSelectedOption: "",
                meddSince: "",
                meddIsRisk: false,
                meddNotes: "",
                meddPlanOfManagement: "",
                meddComments: "",
                prescriptionReqList: [{
                    id: id,
                    patientId: patientId,
                    branchId: 1,
                    visitId: 1,
                    visitType: "Current",
                    isCurrentMedication: true,
                    medName: data.medicineName || "",
                    dose: data.dose || "",
                    frequency: data.frequency || "",
                    duration: data.duration || "",
                    instructions: data.instructions || "",
                    medIntakeTiming: data.medIntakeTiming || ""
                }]
            }];

            const response = await api.client.post(this.BASE_URL, payload);
            
            // ✅ Handle actual backend response structure
            const responseData = response.data as BackendResponse;
            if (responseData.prescriptionDetailsDTOList && responseData.prescriptionDetailsDTOList.length > 0) {
                const prescription = responseData.prescriptionDetailsDTOList[0];
                return ResEither.data({
                    id: prescription.presscriptionId,
                    patientId: prescription.patientId,
                    medicineName: prescription.medName,
                    dose: prescription.dose,
                    medIntakeTiming: prescription.meanTime || "",
                    frequency: prescription.frequency || "",
                    duration: prescription.duration || "",
                    instructions: prescription.instructions || ""
                });
            }
            
            throw new Error("Failed to extract updated medication from response");
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }
}