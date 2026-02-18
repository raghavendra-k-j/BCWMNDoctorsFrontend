import { z } from "zod";

export const DiagnosisFlowItemSchema = z.object({
    visitDiagnosisId: z.coerce.number(),
    patientId: z.string().nullish(),
    visitId: z.coerce.number(),
    visitType: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    diagId: z.coerce.number().nullish(),
    icdCode: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(),
    diagnosisFinalVisitId: z.coerce.number().nullish(),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish(),
    createdBy: z.custom<any>(), // Allow any type for now as schema says 0 but potentially string
    createdAt: z.string().nullish(),
    updatedBy: z.custom<any>(),
    updatedAt: z.string().nullish(),
    followUps: z.array(z.object({
        diagnosisFollowupId: z.coerce.number().optional(),
        patientId: z.string().optional(),
        visitDiagnosisId: z.coerce.number().optional(),
        visitId: z.coerce.number().optional(),
        initialOrigin: z.string().nullish(),
        diagnosisStatus: z.string().nullish(),
        treatment: z.string().nullish(),
        notes: z.string().nullish()
    })).nullish()
});

export type DiagnosisFlowItem = z.infer<typeof DiagnosisFlowItemSchema>;

export const DiagnosisFlowResponseSchema = z.array(DiagnosisFlowItemSchema);

export type DiagnosisFlowResponse = z.infer<typeof DiagnosisFlowResponseSchema>;
