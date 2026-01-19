import { z } from "zod";

export const PgUiDataSchema = z.object({
    pgKey: z.string(),
});

export type PgUiData = z.infer<typeof PgUiDataSchema>;