import { AppError } from "@/core/error/app-error";
import type { JsonObject } from "@/core/types/json";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import {
    createConfigEndpoint,
    deleteConfigByIdEndpoint,
    deleteConfigByKeyEndpoint,
    getConfigByKeyEndpoint,
    loadConfigsByGroupEndpoint,
    loadConfigsEndpoint,
    saveConfigsBatchEndpoint,
    updateConfigEndpoint
} from "@/features/shared/endpoints/config-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseConfigItem, type ConfigItem, type SaveConfigReq } from "../models/config-mgmt-models";

/**
 * Load all configurations for the current facility
 */
export async function loadConfigs(): Promise<ResEither<AppError, ConfigItem[]>> {
    try {
        const response = await api.client.get(loadConfigsEndpoint);
        const data = (response.data as JsonObject[]).map(parseConfigItem);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Load configs error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Load configurations by group for the current facility
 */
export async function loadConfigsByGroup(group: string): Promise<ResEither<AppError, ConfigItem[]>> {
    try {
        const response = await api.client.get(loadConfigsByGroupEndpoint(group));
        const data = (response.data as JsonObject[]).map(parseConfigItem);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Load configs by group error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Get a single configuration by key for the current facility
 */
export async function getConfigByKey(configKey: string): Promise<ResEither<AppError, ConfigItem>> {
    try {
        const response = await api.client.get(getConfigByKeyEndpoint(configKey));
        const data = parseConfigItem(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get config by key error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Create a new configuration
 */
export async function createConfig(req: SaveConfigReq): Promise<ResEither<AppError, ConfigItem>> {
    try {
        const response = await api.client.post(createConfigEndpoint, req);
        const data = parseConfigItem(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Create config error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Update an existing configuration
 */
export async function updateConfig(configId: number, req: SaveConfigReq): Promise<ResEither<AppError, ConfigItem>> {
    try {
        const response = await api.client.put(updateConfigEndpoint(configId), req);
        const data = parseConfigItem(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Update config error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Create or update multiple configurations in batch
 */
export async function saveConfigsBatch(reqs: SaveConfigReq[]): Promise<ResEither<AppError, ConfigItem[]>> {
    try {
        const response = await api.client.post(saveConfigsBatchEndpoint, reqs);
        const data = (response.data as JsonObject[]).map(parseConfigItem);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Save configs batch error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Delete a configuration by ID
 */
export async function deleteConfigById(configId: number): Promise<ResEither<AppError, void>> {
    try {
        await api.client.delete(deleteConfigByIdEndpoint(configId));
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Delete config by ID error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Delete a configuration by key for the current facility
 */
export async function deleteConfigByKey(configKey: string): Promise<ResEither<AppError, void>> {
    try {
        await api.client.delete(deleteConfigByKeyEndpoint(configKey));
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Delete config by key error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
