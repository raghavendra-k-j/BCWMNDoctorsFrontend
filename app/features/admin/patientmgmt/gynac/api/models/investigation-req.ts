import { z } from "zod";

export const InvestigationReqSchema = z.object({
    id: z.number().nullish(),
    patientId: z.string().optional(),
    doctorId: z.number().nullish(),
    noteId: z.number().nullish(),
    visitId: z.number().nullish(),
    visitType: z.string().nullish(),
    prescribedAt: z.string().nullish(),
    test: z.string().nullish(),
    scans: z.string().nullish(),
    doctorPresUrl: z.string().nullish(),
    testUpdatedStatus: z.string().nullish(),
    scanUpdatedStatus: z.string().nullish()
});
export type InvestigationReq = z.infer<typeof InvestigationReqSchema>;
