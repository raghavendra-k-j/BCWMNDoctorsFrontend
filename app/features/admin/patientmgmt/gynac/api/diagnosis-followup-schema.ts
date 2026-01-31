import { z } from "zod";

export const DiagnosisFollowUpReqSchema = z.object({
    diagnosisFollowupId: z.number().optional().default(0),
    patientId: z.string(),
    visitDiagnosisId: z.number().optional().default(0),
    visitId: z.number(),
    initialOrigin: z.string().nullish(),
    diagnosisStatus: z.string().nullish(),
    treatment: z.string(),
    notes: z.string()
});

export type DiagnosisFollowUpReq = z.infer<typeof DiagnosisFollowUpReqSchema>;
