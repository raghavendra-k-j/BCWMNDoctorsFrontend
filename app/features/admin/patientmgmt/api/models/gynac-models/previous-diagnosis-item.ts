import { z } from "zod";

export const PreviousDiagnosisItemSchema = z.object({
    visitDiagnosisId: z.coerce.number(),
    patientId: z.string().nullish(),
    visitId: z.coerce.number(),
    visitType: z.string().nullish(),
    icdCode: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    diagCode: z.coerce.number().nullish(),
    diagnosisInitialStatus: z.string().nullish(), // CLINICAL/CONFIRMED
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(), // ACTIVE, RESOLVED, etc.
    diagnosisFinalVisitId: z.coerce.number().nullish(),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish(),
    createdBy: z.string().nullish(),
    createdAt: z.string().nullish(),
    updatedBy: z.string().nullish(),
    updatedAt: z.string().nullish()
});

export type PreviousDiagnosisItem = z.infer<typeof PreviousDiagnosisItemSchema>;

// Previous Diagnosis Response Schema (array of diagnosis items)
export const PreviousDiagnosisResponseSchema = z.array(PreviousDiagnosisItemSchema);

export type PreviousDiagnosisResponse = z.infer<typeof PreviousDiagnosisResponseSchema>;
