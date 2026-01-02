import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

/**
 * Schema for validating consent acceptance JSON data.
 */
export const ConsentAcceptanceJsonSchema = z.object({
    currentDocumentVersion: z.number().nullable(),
    userAcceptedVersion: z.number().nullable(),
});

export type ConsentAcceptanceJson = z.infer<typeof ConsentAcceptanceJsonSchema>;

/**
 * Schema that parses and transforms JSON into a ConsentAcceptance class instance.
 */
export const ConsentAcceptanceSchema = ConsentAcceptanceJsonSchema.transform(
    (data) => new ConsentAcceptance(data)
);

/**
 * Represents the consent acceptance status for a document.
 * Tracks both the current document version and the version the user has accepted.
 */
export class ConsentAcceptance {

    readonly currentDocumentVersion: number | null;
    readonly userAcceptedVersion: number | null;

    constructor({
        currentDocumentVersion,
        userAcceptedVersion,
    }: {
        currentDocumentVersion: number | null;
        userAcceptedVersion: number | null;
    }) {
        this.currentDocumentVersion = currentDocumentVersion;
        this.userAcceptedVersion = userAcceptedVersion;
    }

    /**
     * Determines if the user needs to accept or re-accept the consent document.
     * 
     * @returns true if:
     *  - A document version exists AND the user hasn't accepted any version, OR
     *  - The user's accepted version differs from the current version
     * @returns false if:
     *  - No document version is available, OR
     *  - The user has accepted the current version
     */
    needsAcceptance(): boolean {
        if (this.currentDocumentVersion == null) return false;
        if (this.userAcceptedVersion == null) return true;
        return this.currentDocumentVersion !== this.userAcceptedVersion;
    }
}

/**
 * Parses and validates JSON data into a ConsentAcceptance instance.
 * 
 * @param json - Raw JSON object to parse
 * @returns A validated ConsentAcceptance instance
 * @throws ZodError if validation fails
 */
export function parseConsentAcceptance(json: JsonObject): ConsentAcceptance {
    const parsed = ConsentAcceptanceJsonSchema.parse(json);
    return new ConsentAcceptance(parsed);
}