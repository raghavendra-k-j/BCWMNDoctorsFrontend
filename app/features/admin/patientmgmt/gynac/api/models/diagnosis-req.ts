import { z } from "zod";

export const DiagnosisReqSchema = z.object({
    visitDiagnosisId: z.number().nullish(),
    patientId: z.string().optional(),
    visitId: z.number().nullish(),
    diagId: z.number().nullish(),
    icdCode: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(),
    diagnosisFinalVisitId: z.number().nullish(),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish(),
    diagId: z.number().nullish()
});
export type DiagnosisReq = z.infer<typeof DiagnosisReqSchema>;
