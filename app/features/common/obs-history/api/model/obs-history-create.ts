import { z } from "zod";

// Obstetric History Create Request Schema
export const ObstetricHistoryCreateReqSchema = z.object({
    patientId: z.string(),
    pregnancyNo: z.number().nullable(),
    pregnancyYear: z
        .string()
        .regex(/^\d{4}$/, "Pregnancy year must be a 4-digit year")
        .nullable(),
    pregnancyOutcome: z.string(),
    gestationalAge: z.string(),
    modeOfDelivery: z.string(),
    babyGender: z.string(),
    babyWeight: z.string(),
    risks: z.union([z.string(), z.array(z.any())]),
    conceptionMethod: z.string().optional(),
    remarks: z.string(),
    tearDetails: z.string().optional()
});

export type ObstetricHistoryCreateReq = z.infer<
    typeof ObstetricHistoryCreateReqSchema
>;

// Obstetric History Update Request Schema (can reuse the same schema)
export const ObstetricHistoryUpdateReqSchema = ObstetricHistoryCreateReqSchema;

export type ObstetricHistoryUpdateReq = z.infer<
    typeof ObstetricHistoryUpdateReqSchema
>;
