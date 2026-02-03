import { z } from "zod";

export const DiagnosisFollowUpReqSchema = z.object({
    diagnosisFollowupId: z.number().nullish(),
    patientId: z.string(),
    visitDiagnosisId: z.number().nullish(),
    visitId: z.number().nullish(),
    initialOrigin: z.string().nullish(),
    diagnosisStatus: z.string().nullish(),
    treatment: z.string(),
    notes: z.string(),
    visitType: z.string().nullish()
});

export type DiagnosisFollowUpReq = z.infer<typeof DiagnosisFollowUpReqSchema>;
