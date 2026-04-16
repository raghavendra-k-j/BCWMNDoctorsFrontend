import { z } from "zod";
import { toPainDurationArray, toStringArray, toBoolean } from "./api-utils";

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
    cervicalScreeningComments: z.string().nullish(),
    lmp: z.string().nullish(),
    para: z.union([z.number(), z.string()]).nullish(),
    contraception: z.string().nullish(),
    menstrualPattern: z.string().nullish(),
    menarche: z.number().nullish(),
    flow: z.string().nullish(),
    cycleLength: z.string().optional(),
    bleedingDuration: z.string().nullish(),
    painWithPeriods: z.string().nullish(),
    painDuration: z.preprocess(toPainDurationArray, z.array(z.string()).nullish()).nullish(),
    menopauseAttainedYear: z.string().nullish(),
    interMenstrualSpotting: z.preprocess(toBoolean, z.boolean().nullish()).nullish(),
    postcoitalBleeding: z.preprocess(toBoolean, z.boolean().nullish()).nullish(),
    menstrualComments: z.string().nullish(),
    coitalHistory: z.string().nullish(),
    micturition: z.preprocess(toStringArray, z.array(z.string()).nullish()).nullish(),
    bowels: z.string().nullish(),
    weightChanges: z.string().nullish(),
    micturitionComments: z.string().nullish(),
    bowelsComments: z.string().nullish(),
    weightChangeComments: z.string().nullish()
});
export type GynaecologyReq = z.infer<typeof GynaecologyReqSchema>;
