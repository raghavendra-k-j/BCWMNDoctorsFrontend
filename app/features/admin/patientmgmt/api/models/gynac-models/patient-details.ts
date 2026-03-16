import { z } from "zod";

export const PatientDetailsSchema = z.object({
    patientId: z.string(),
    name: z.string().nullish(),
    age: z.number().nullish(),
    dob: z.string().nullish(),
    bloodGroup: z.string().nullish(),
    bloodRhFactor: z.string().nullish(),
    hospitalNo: z.string().nullish(),
    phone: z.string().nullish(),
    regDate: z.string().nullish()
}).passthrough();

export type PatientDetails = z.infer<typeof PatientDetailsSchema>;
