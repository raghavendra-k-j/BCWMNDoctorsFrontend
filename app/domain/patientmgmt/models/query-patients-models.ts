import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

export const QueryPatientsReqSchema = SearchablePagedReqSchema.extend({
    searchQuery: z.string().nullable(),
    isActive: z.boolean().nullable(),
});

export type QueryPatientsReq = z.infer<typeof QueryPatientsReqSchema>;