import { PagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

export const QueryStaffsReqSchema = PagedReqSchema.extend({
    searchQuery: z.string().nullable(),
    isActive: z.boolean().nullable(),
    roleIds: z.array(z.number().int()).nullable()
});

export type QueryStaffsReq = z.infer<typeof QueryStaffsReqSchema>;