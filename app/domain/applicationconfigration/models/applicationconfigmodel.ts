// features/admin/app-config/models/model.ts
import { z } from "zod";

export const ConfigFieldSchema = z.object({
    name: z.string(),
    label: z.string(),
    type: z.enum(["text", "textarea", "number", "select"]),
    defaultValue: z.any().optional(),
    selectedValue: z.any().optional(),
    options: z.array(z.any()).optional(),
});

export type ConfigField = z.infer<typeof ConfigFieldSchema>;

export const ConfigSectionSchema = z.object({
    section: z.string(),
    fields: z.array(ConfigFieldSchema),
});

export type ConfigSection = z.infer<typeof ConfigSectionSchema>;

export const SaveConfigPayloadSchema = z.array(
    z.object({
        section: z.string(),
        fields: z.array(
            z.object({
                name: z.string(),
                selectedValue: z.any(),
            })
        ),
    })
);

export type SaveConfigPayload = z.infer<typeof SaveConfigPayloadSchema>;
