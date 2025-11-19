import { z } from "zod";

export const PagedReqSchema = z.object({
    pageNumber: z.number().default(0),
    pageSize: z.number().default(10),
});

export type PagedReq = z.infer<typeof PagedReqSchema>;

export const SearchablePagedReqSchema = PagedReqSchema.extend({
    searchQuery: z.string().nullable().optional(),
});

export type SearchablePagedReq = z.infer<typeof SearchablePagedReqSchema>;