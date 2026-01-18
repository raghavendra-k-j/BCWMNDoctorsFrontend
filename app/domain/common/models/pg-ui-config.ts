import { z } from "zod";

export const PgUiConfigSchema = z.object({
    pgBaseUrl: z.string(),
    pgKey: z.string(),
    themeColor: z.string(),
});

export type PgUiConfig = z.infer<typeof PgUiConfigSchema>;