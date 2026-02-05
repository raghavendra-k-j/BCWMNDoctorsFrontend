import { z } from "zod";
import { VisitItemSchema } from "./visit-item";

export const PaginatedVisitHistoryResponseSchema = z.array(VisitItemSchema);
export type PaginatedVisitHistoryResponse = z.infer<typeof PaginatedVisitHistoryResponseSchema>;
