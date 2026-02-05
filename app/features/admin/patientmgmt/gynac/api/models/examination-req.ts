import { z } from "zod";

export const ExaminationReqSchema = z.object({
    visitExaminationId: z.number().nullish(),
    visitId: z.number().nullish(),
    visitType: z.string().nullish(),
    patientId: z.string().optional(),
    height: z.number().nullish(),
    weight: z.number().nullish(),
    bmi: z.number().nullish(),
    pulse: z.number().nullish(),
    bpSystolic: z.number().nullish(),
    bpDiastolic: z.number().nullish(),
    pallor: z.string().nullish(),
    tyroid: z.string().nullish(),
    cvs: z.string().nullish(),
    breasts: z.string().nullish(),
    respiratorySystem: z.string().nullish(),
    perAbdomen: z.string().nullish(),
    vaginaVulva: z.string().nullish(),
    cervix: z.string().nullish(),
    uterus: z.string().nullish(),
    adnexa: z.string().nullish()
});

export type ExaminationReq = z.infer<typeof ExaminationReqSchema>;
