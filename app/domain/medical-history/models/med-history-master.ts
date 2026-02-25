import { z } from "zod";
import { ActorInfoSchema } from "../../common/models/actor-info";
import { MedicalHistoryCategorySchema } from "./med-history-category";
import { MedicalHistoryInputTypeSchema } from "./med-history-input-type";

export const MedHistoryMasterOptionItemSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string(),
    name: z.string(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    createdAt: z.string().transform((val) => new Date(val)),
});
export type MedHistoryMasterOptionItem = z.infer<typeof MedHistoryMasterOptionItemSchema>;

export const MedHistoryMasterListItemSchema = z.object({
    medHistoryMasterId: z.coerce.string(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: z.array(MedHistoryMasterOptionItemSchema),
    selectOptionLabel: z.string().nullable().default("Select Option"),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    createdAt: z.string().transform((val) => new Date(val)),
});
export type MedHistoryMasterListItem = z.infer<typeof MedHistoryMasterListItemSchema>;

export const MedHistoryMasterOptionDetailsSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string(),
    medHistoryMasterId: z.coerce.string(),
    name: z.string(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    usageCount: z.number(),
});
export type MedHistoryMasterOptionDetails = z.infer<typeof MedHistoryMasterOptionDetailsSchema>;

export const MedHistoryMasterDetailsSchema = z.object({
    medHistoryMasterId: z.coerce.string(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: z.array(MedHistoryMasterOptionDetailsSchema),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    inactivatedAt: z.string().transform((val) => new Date(val)).nullable(),
    inactiveReason: z.string().nullable(),
    createdAt: z.string().transform((val) => new Date(val)),
    updatedAt: z.string().transform((val) => new Date(val)),
    creator: ActorInfoSchema.nullable().optional(),
    updater: ActorInfoSchema.nullable().optional(),
    usageCount: z.number(),
});
export type MedHistoryMasterDetails = z.infer<typeof MedHistoryMasterDetailsSchema>;

