import { z } from "zod";

/**
 * Zod schema for Payment Gateway UI Configuration.
 * Holds the data required for payment processing by the client.
 */
export const PGUIConfigSchema = z.object({
    /** Base URL for the payment gateway */
    pgBaseUrl: z.string(),
    
    /** Payment Gateway Key (public key for client-side) */
    pgKey: z.string(),
    
    /** Theme Color for the payment gateway UI */
    themeColor: z.string(),
});

export type PGUIConfig = z.infer<typeof PGUIConfigSchema>;

/**
 * Parse and validate PGUIConfig from API response.
 */
export function parsePGUIConfig(data: unknown): PGUIConfig {
    return PGUIConfigSchema.parse(data);
}
