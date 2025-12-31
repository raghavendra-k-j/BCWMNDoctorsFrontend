import { z } from "zod";
import { MedicalHistoryCategory, MedicalHistoryInputType } from "./models";

export const MedicalHistoryMasterSchema = z.object({
    id: z.string().optional(),
    category: z.nativeEnum(MedicalHistoryCategory),
    displayName: z.string().min(1, "Display name is required").max(100),
    inputType: z.nativeEnum(MedicalHistoryInputType),
    options: z.string().optional().default(""),
    displayDefault: z.boolean().default(false),
    displayOrder: z.number().int().min(1, "Display order must be at least 1"),
    active: z.boolean().default(true),
});

export type MedicalHistoryMasterFormValues = z.infer<typeof MedicalHistoryMasterSchema>;
