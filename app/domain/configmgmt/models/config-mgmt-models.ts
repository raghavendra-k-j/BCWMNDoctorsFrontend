import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

//region Config Data Type Enum
export const ConfigDataTypeValues = ['STRING', 'NUMBER', 'BOOLEAN', 'JSON', 'LIST'] as const;
export type ConfigDataType = typeof ConfigDataTypeValues[number];

export const ConfigDataTypeSchema = z.enum(ConfigDataTypeValues);

//region Config Item (Response)
export const ConfigItemSchema = z.object({
    configId: z.number(),
    facilityId: z.number(),
    configKey: z.string(),
    configValue: z.string(),
    dataType: ConfigDataTypeSchema,
    configGroup: z.string().nullable(),
    updatedAt: z.string().transform(val => new Date(val)),
});

export type ConfigItem = z.infer<typeof ConfigItemSchema>;

export function parseConfigItem(json: JsonObject): ConfigItem {
    return ConfigItemSchema.parse(json);
}

//region Save Config Request
export const SaveConfigReqSchema = z.object({
    configId: z.number().optional(),
    facilityId: z.number().optional(), // Backend gets this from session
    configKey: z.string(),
    configValue: z.string().optional(),
    dataType: ConfigDataTypeSchema.optional(),
    configGroup: z.string().optional(),
});

export type SaveConfigReq = z.infer<typeof SaveConfigReqSchema>;

//region Helper Functions

/**
 * Extract the actual value from a config item based on its data type.
 * For simple types (STRING, NUMBER, BOOLEAN), returns the `value` property.
 * For complex types (JSON, LIST), returns the raw parsed JSON.
 */
export function extractConfigValue<T>(config: ConfigItem): T {
    const parsed = JSON.parse(config.configValue);
    if (config.dataType === 'JSON' || config.dataType === 'LIST') {
        return parsed as T;
    }
    return parsed.value as T;
}

/**
 * Wrap a value in the appropriate format for storage.
 * For simple types (STRING, NUMBER, BOOLEAN), wraps in `{value: ...}`.
 * For complex types (JSON, LIST), stores as raw JSON.
 */
export function wrapConfigValue(value: unknown, dataType: ConfigDataType): string {
    if (dataType === 'JSON' || dataType === 'LIST') {
        return JSON.stringify(value);
    }
    return JSON.stringify({ value });
}

/**
 * Get a display-friendly label for a ConfigDataType
 */
export function getConfigDataTypeLabel(dataType: ConfigDataType): string {
    switch (dataType) {
        case 'STRING': return 'String';
        case 'NUMBER': return 'Number';
        case 'BOOLEAN': return 'Boolean';
        case 'JSON': return 'JSON Object';
        case 'LIST': return 'List';
    }
}
