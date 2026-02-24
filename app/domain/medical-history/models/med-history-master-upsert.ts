import { z } from "zod";
import { SearchablePagedReqSchema } from "../../common/models/paged-req";
import { SortCriteriaSchema } from "../../common/models/sort-criteria";
import { MedicalHistoryCategorySchema } from "./med-history-category";
import { MedicalHistoryInputTypeSchema } from "./med-history-input-type";

export const MedHistoryMasterOptionUpsertReqSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string().nullable().optional(),
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    name: z.string(),
    displayOrder: z.number(),
});
export type MedHistoryMasterOptionUpsertReq = z.infer<typeof MedHistoryMasterOptionUpsertReqSchema>;

export const MedHistoryMasterUpsertReqSchema = z.object({
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: z.array(MedHistoryMasterOptionUpsertReqSchema).nullable().optional(),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
});
export type MedHistoryMasterUpsertReq = z.infer<typeof MedHistoryMasterUpsertReqSchema>;

export const QueryMedHistoryReqSchema = SearchablePagedReqSchema.extend({
    categories: z.array(MedicalHistoryCategorySchema).optional(),
    isActive: z.boolean().optional(),
    sortCriteria: z.array(SortCriteriaSchema).nullable().optional(),
});
export type QueryMedHistoryReq = z.infer<typeof QueryMedHistoryReqSchema>;