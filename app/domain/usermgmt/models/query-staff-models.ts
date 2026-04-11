import { PagedReqSchema } from "@/domain/common/models/paged-req";
import { SortCriteriaSchema } from "@/domain/common/models/sort-criteria";
import { z } from "zod";

export const QueryStaffsReqSchema = PagedReqSchema.extend({
    searchQuery: z.string().nullable(),
    isActive: z.boolean().nullable(),
    roleIds: z.array(z.string()).nullable(),
    sortCriteria: z.array(SortCriteriaSchema).nullable().optional(),
});

export type QueryStaffReq = z.infer<typeof QueryStaffsReqSchema>;