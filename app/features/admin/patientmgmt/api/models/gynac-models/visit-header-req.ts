import { z } from "zod";

export const VisitHeaderReqSchema = z.object({
    visitHeaderId: z.number().nullish(),
    facilityId: z.number().nullish(),
    branchId: z.number().nullish(),
    patientId: z.string().optional(),
    apptId: z.string().nullish(),
    completeAppt: z.boolean().nullish(),
    consultationMode: z.string().nullish(),
    seenBy: z.number().nullish(),
    visitId: z.number().nullish(),
    visitType: z.string().nullish(),
    visitCategory: z.string().nullish(),
    visitDate: z.string().nullish(),
    visitTime: z.string().nullish(),
    advice: z.string().nullish(),
    followUpDate: z.string().nullish(),
    doctorPrivateNotes: z.string().nullish(),
    followUpMode: z.string().nullish(),
    followUpInstructions: z.string().nullish(),
    followUpUnit: z.string().nullish(),
    followUpValue: z.number().nullish(),
    //added parentVisitId for follow-up and triage visit 7-3-2026
    parentVisitId: z.number().nullish()
});
export type VisitHeaderReq = z.infer<typeof VisitHeaderReqSchema>;
