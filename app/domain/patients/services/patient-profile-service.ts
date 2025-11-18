import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";

export async function getPatientProfileById(id: string): Promise<ResEither<AppError, any>> {
    try {
        const response = await api.client.get("http://localhost:8080/dev/api/v1/patient-profile/" + id);
        const rawData = response.data;
        return ResEither.data(rawData);
    }
    catch (error) {
        const appError = error as AppError;
        return ResEither.error(appError);
    }
}
