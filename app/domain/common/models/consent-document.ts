import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

/**
 * Schema for validating consent document JSON data.
 */
export const ConsentDocumentSchema = z.object({
    url: z.string(),
    version: z.number(),
});

export type ConsentDocument = z.infer<typeof ConsentDocumentSchema>;

/**
 * Parses and validates JSON data into a ConsentDocument.
 * 
 * @param json - Raw JSON object to parse
 * @returns A validated ConsentDocument
 * @throws ZodError if validation fails
 */
export function parseConsentDocument(json: JsonObject): ConsentDocument {
    return ConsentDocumentSchema.parse(json);
}
