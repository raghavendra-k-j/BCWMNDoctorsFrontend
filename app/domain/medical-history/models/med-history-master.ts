import { z } from "zod";
import { ActorInfoSchema } from "../../common/models/actor-info";
import { MedicalHistoryCategorySchema } from "./med-history-category";
import { MedicalHistoryInputTypeSchema } from "./med-history-input-type";
import { NoOptionPositionSchema } from "./no-option-position";

//#region MedHistoryMasterItem
export const MedHistoryMasterOptionItemSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string(),
    name: z.string(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
});
export type MedHistoryMasterOptionItem = z.infer<typeof MedHistoryMasterOptionItemSchema>;

export const MedHistoryMasterListItemSchema = z.object({
    medHistoryMasterId: z.coerce.string(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: z.array(MedHistoryMasterOptionItemSchema).nullable(),
    noOptionLabel: z.string().nullable(),
    noOptionPosition: NoOptionPositionSchema.nullable(),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
});
export type MedHistoryMasterListItem = z.infer<typeof MedHistoryMasterListItemSchema>;
//#endregion

//#region MedHistoryMasterDetails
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
    options: z.array(MedHistoryMasterOptionDetailsSchema).nullable(),
    noOptionLabel: z.string().nullable(),
    noOptionPosition: NoOptionPositionSchema.nullable(),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
    isActive: z.boolean(),
    inactivatedAt: z.coerce.date().nullable(),
    inactiveReason: z.string().nullable(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    creator: ActorInfoSchema.nullable().optional(),
    updater: ActorInfoSchema.nullable().optional(),
    usageCount: z.number(),
});
export type MedHistoryMasterDetails = z.infer<typeof MedHistoryMasterDetailsSchema>;
//#endregion

