import { z } from "zod";
import { SearchablePagedReqSchema } from "../../common/models/paged-req";
import { SortCriteriaSchema } from "../../common/models/sort-criteria";

export const MedHistoryMasterOptionUpsertReqSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string().nullable().optional(),
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    name: z.string(),
    displayOrder: z.number(),
});
export type MedHistoryMasterOptionUpsertReq = z.infer<typeof MedHistoryMasterOptionUpsertReqSchema>;

export const MedHistoryMasterUpsertReqSchema = z.object({
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    category: z.string(),
    name: z.string(),
    inputType: z.string(),
    options: z.array(MedHistoryMasterOptionUpsertReqSchema).nullable().optional(),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
});
export type MedHistoryMasterUpsertReq = z.infer<typeof MedHistoryMasterUpsertReqSchema>;

export const QueryMedHistoryReqSchema = SearchablePagedReqSchema.extend({
    categories: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
    sortCriteria: z.array(SortCriteriaSchema).nullable().optional(),
});
export type QueryMedHistoryReq = z.infer<typeof QueryMedHistoryReqSchema>;