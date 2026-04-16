import { z } from "zod";

export const PrescriptionReqSchema = z.object({
    id: z.number().nullish(),
    patientId: z.string().optional(),
    doctorId: z.number().nullish(),
    visitId: z.number().nullish(),
    visitType: z.string().nullish(),
    noteId: z.number().nullish(),
    isCurrentMedication: z.boolean().optional(),
    visitDate: z.string().nullish(),
    medName: z.string().nullish(),
    dose: z.string().nullish(),
    frequency: z.string().nullish(),
    duration: z.string().nullish(),
    instructions: z.string().nullish(),
    url: z.string().nullish(),
    medIntakeTiming: z.string().nullish(),
    routeOfAdministration: z.string().nullish()
});
export type PrescriptionReq = z.infer<typeof PrescriptionReqSchema>;
