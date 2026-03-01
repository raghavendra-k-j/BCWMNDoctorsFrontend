import { z } from "zod";
import { SortCriteriaSchema } from "../../common/models/sort-criteria";
import { NoOptionPositionSchema } from "./no-option-position";

export const MedHistoryMasterOptionUpsertReqSchema = z.object({
    medHistoryMasterOptionId: z.coerce.string().nullable().optional(),
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    name: z.string(),
    displayOrder: z.number(),
    isActive: z.boolean().nullable().optional(),
    inactiveReason: z.string().nullable().optional(),
});
export type MedHistoryMasterOptionUpsertReq = z.infer<typeof MedHistoryMasterOptionUpsertReqSchema>;

export const MedHistoryMasterUpsertReqSchema = z.object({
    medHistoryMasterId: z.coerce.string().nullable().optional(),
    category: z.string(),
    name: z.string(),
    inputType: z.string(),
    options: z.array(MedHistoryMasterOptionUpsertReqSchema).nullable().optional(),
    noOptionLabel: z.string().nullable().optional(),
    noOptionPosition: NoOptionPositionSchema.nullable().optional(),
    displayDefault: z.boolean(),
    displayOrder: z.number(),
    isActive: z.boolean().nullable().optional(),
    inactiveReason: z.string().nullable().optional(),
});
export type MedHistoryMasterUpsertReq = z.infer<typeof MedHistoryMasterUpsertReqSchema>;

export const QueryMedHistoryReqSchema = z.object({
    categories: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
    displayDefault: z.boolean().optional(),
    sortCriteria: z.array(SortCriteriaSchema).nullable().optional(),
    ignorePagination: z.boolean().optional(),
    searchQuery: z.string().nullable().optional(),
    pageNumber: z.number().nullable().optional(),
    pageSize: z.number().nullable().optional(),
});
export type QueryMedHistoryReq = z.infer<typeof QueryMedHistoryReqSchema>;