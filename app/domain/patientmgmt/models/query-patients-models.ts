import { PagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

export const QueryPatientsReqSchema = PagedReqSchema.extend({
    searchQuery: z.string().nullable(),
    isActive: z.boolean().nullable(),
});

export type QueryPatientsReq = z.infer<typeof QueryPatientsReqSchema>;