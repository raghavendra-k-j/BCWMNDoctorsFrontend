import { z } from "zod";


export const SearchableReqSchema = z.object({
    searchQuery: z.string().nullable().optional(),
});

export const PagedReqSchema = z.object({
    pageNumber: z.number().default(0),
    pageSize: z.number().default(10),
});

export type PagedReq = z.infer<typeof PagedReqSchema>;

export const SearchablePagedReqSchema = z.object({
    ...PagedReqSchema.shape,
    ...SearchableReqSchema.shape,
});

export type SearchablePagedReq = z.infer<typeof SearchablePagedReqSchema>;