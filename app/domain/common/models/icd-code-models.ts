import { z } from "zod";
import { SearchablePagedReqSchema } from "./paged-req";

export const IcdCodeListItemSchema = z.object({
    id: z.coerce.number(),
    icdCode: z.string(),
    description: z.string(),
});

export type IcdCodeListItem = z.infer<typeof IcdCodeListItemSchema>;

export const QueryIcdCodesReqSchema = SearchablePagedReqSchema.extend({});

export type QueryIcdCodesReq = z.infer<typeof QueryIcdCodesReqSchema>;
