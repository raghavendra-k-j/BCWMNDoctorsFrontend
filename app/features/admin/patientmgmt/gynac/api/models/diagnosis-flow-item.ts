import { z } from "zod";

export const DiagnosisFlowItemSchema = z.object({
    visitDiagnosisId: z.coerce.number(),
    patientId: z.string().nullish(),
    visitId: z.coerce.number(),
    diagnosisName: z.string().nullish(),
    initialOrigin: z.string().nullish(),
    status: z.string().nullish(),
    visitDate: z.string().nullish(),
    diagnosisFollowupId: z.coerce.number().nullish(),
    icdCode: z.string().nullish(),
    // Keep these for backward compatibility if used in other places
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(),
    notes: z.string().nullish(),
    followUpChildDetails: z.array(z.object({
        finalVisitId: z.coerce.number().optional(),
        origin: z.string().nullish(),
        followUpVisitDate: z.string().nullish(),
        diagnosisName: z.string().nullish(),
        visitDiagnosisId: z.coerce.number().optional(),
        diagnosisStatus: z.string().nullish(),
        treatment: z.string().nullish(),
        notes: z.string().nullish()
    })).nullish(),
    // Keep this for backward compatibility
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
