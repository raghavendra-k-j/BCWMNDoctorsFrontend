import { z } from "zod";

export const ActiveDiagnosisItemSchema = z.object({
    visitDiagnosisId: z.number(),
    patientId: z.string(),
    visitId: z.number(),
    diagnosisName: z.string().nullish(),
    diagCode: z.number().nullish(),
    icdCode: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    notes: z.string().nullish()
});

export type ActiveDiagnosisItem = z.infer<typeof ActiveDiagnosisItemSchema>;

export const ActiveDiagnosisResponseSchema = z.array(ActiveDiagnosisItemSchema);
export type ActiveDiagnosisResponse = z.infer<typeof ActiveDiagnosisResponseSchema>;