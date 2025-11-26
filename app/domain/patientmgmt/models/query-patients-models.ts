import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

export const QueryPatientsReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().nullable(),
    hasRisks: z.boolean().nullable().optional(),
    
});

export type QueryPatientsReq = z.infer<typeof QueryPatientsReqSchema>;