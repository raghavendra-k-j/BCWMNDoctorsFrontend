// features/admin/app-config/services/services.ts
import { api } from "@/infra/api/api";
import type { ConfigSection, SaveConfigPayload } from "../models/applicationconfigmodel";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { ResEither } from "@/core/utils/res-either";
import {applicationconfigload,applicationconfigsave} from "@/features/shared/endpoints/common"



export async function loadAppConfig(): Promise<ResEither<AppError, ConfigSection[]>> {
    try {
        const res = await api.client.get(applicationconfigload);
        return ResEither.data(res.data as ConfigSection[]);
    } catch (err) {
        return ResEither.error(parseApiError(err));
    }
}

export async function saveAppConfig(
    payload: SaveConfigPayload
): Promise<ResEither<AppError, string>> {
    try {
        const res = await api.client.post(applicationconfigsave, payload);
        return ResEither.data(res.data ?? "Configuration saved!");
    } catch (err) {
        return ResEither.error(parseApiError(err));
    }
}
