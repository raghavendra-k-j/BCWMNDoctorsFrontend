import { z } from "zod";

export const VisitNumberResponseSchema = z.number();
export type VisitNumberResponse = z.infer<typeof VisitNumberResponseSchema>;
