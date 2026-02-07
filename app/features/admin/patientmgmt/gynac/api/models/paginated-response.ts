import { z } from "zod";
import { VisitItemSchema } from "./visit-item";

export const PaginatedVisitHistoryResponseSchema = z.object({
    content: z.array(VisitItemSchema),
    totalElements: z.number().optional().default(0),
    totalPages: z.number().optional().default(0),
    size: z.number().optional().default(10),
    number: z.number().optional().default(0),
});
export type PaginatedVisitHistoryResponse = z.infer<typeof PaginatedVisitHistoryResponseSchema>;
