import { z } from "zod";

export const GynaecologyReqSchema = z.object({
    gyneVisitId: z.number().nullish(),
    patientId: z.string().optional(),
    visitId: z.number().nullish(),
    presentComplaints: z.string().nullish(),
    menstrualStatus: z.string().nullish(),
    cervicalScreeningDone: z.string().nullish(),
    cervicalScreeningType: z.string().nullish(),
    cervicalScreeningDate: z.string().nullish(),
    cervicalScreeningResult: z.string().nullish(),
    lmp: z.string().nullish(),
    para: z.union([z.number(), z.string()]).nullish(),
    contraception: z.string().nullish(),
    menstrualPattern: z.string().nullish(),
    menarche: z.number().nullish(),
    flow: z.string().nullish(),
    //added optional for testing till backend fix from number to string for cycle length
    cycleLength: z.string().optional(),
    bleedingDuration: z.number().nullish(),
    painWithPeriods: z.string().nullish(),
    painDuration: z.array(z.string()).nullish(),
    menopauseAttainedYear: z.string().nullish(),
    interMenstrualSpotting: z.boolean().or(z.string().transform(val => val === 'yes')).nullish(),
    postcoitalBleeding: z.boolean().or(z.string().transform(val => val === 'yes')).nullish(),
    micturition: z.array(z.string()).nullish(),
    bowels: z.string().nullish(),
    weightChanges: z.string().nullish(),
    micturitionComments: z.string().nullish(),
    bowelsComments: z.string().nullish(),
    weightChangeComments: z.string().nullish()
});
export type GynaecologyReq = z.infer<typeof GynaecologyReqSchema>;
