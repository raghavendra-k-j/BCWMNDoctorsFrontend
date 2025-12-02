import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

export const QueryPatientsReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().nullable(),
    hasRisks: z.boolean().nullable().optional(),
    ageFrom: z.number().nullable().optional(),
  ageTo: z.number().nullable().optional(),
    createdFrom: z.string().nullable().optional(),
    createdTo: z.string().nullable().optional(),
});

export type QueryPatientsReq = z.infer<typeof QueryPatientsReqSchema>;