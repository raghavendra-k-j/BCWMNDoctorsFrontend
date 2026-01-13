import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";

export interface MedicalHistoryMasterItem {
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    inputType: "Single Select" | "Multi Select" | "Text" | "Date";
    options: string; // Comma-separated string like "Yes,No"
    displayDefault: string;
    displayOrder: number;
    isActive: boolean;
}

export class DrugAllergiesService {
    static async getMasterData(): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
        try {
            const url = '/dev/api/patient/medicalhistorymaster/Drug%20Allergies';
            const response = await api.client.get(url);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }
}