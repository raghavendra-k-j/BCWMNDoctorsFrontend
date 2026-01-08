
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";
import { CurrentMedicationEndpoints } from "./endpoints";
import type { CurrentMedication } from "./model";

export class CurrentMedicationService {
    static async getAll(patientId: string): Promise<ResEither<AppError, CurrentMedication[]>> {
        try {
            const url = CurrentMedicationEndpoints.root(patientId);
            const response = await api.client.get(url);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async create(patientId: string, data: Omit<CurrentMedication, "id" | "patientId">): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = CurrentMedicationEndpoints.root(patientId);
            const response = await api.client.post(url, data);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }

    static async update(patientId: string, id: number, data: Partial<CurrentMedication>): Promise<ResEither<AppError, CurrentMedication>> {
        try {
            const url = CurrentMedicationEndpoints.item(patientId, id);
            const response = await api.client.put(url, data);
            return ResEither.data(response.data);
        } catch (e) {
            return ResEither.error(AppError.fromAny(e));
        }
    }

   
}

