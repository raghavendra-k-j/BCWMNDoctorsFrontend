import { z } from "zod";

/** Zod schema for payment gateway configuration */
export const ApptPaymentConfigSchema = z.object({
    pgBaseUrl: z.string(),
    pgKey: z.string(),
    themeColor: z.string(),
});

export type ApptPaymentConfig = z.infer<typeof ApptPaymentConfigSchema>;
