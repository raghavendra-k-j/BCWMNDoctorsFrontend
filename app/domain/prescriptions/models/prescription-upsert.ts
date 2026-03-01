import { z } from "zod";

export const PrescriptionDetailsSaveReqSchema = z.object({
    id: z.coerce.string().nullable(),
    doctorId: z.coerce.string().nullable(),
    patientId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    visitType: z.string(),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    medIntakeTiming: z.string().nullable(),
});
export type PrescriptionDetailsSaveReq = z.infer<typeof PrescriptionDetailsSaveReqSchema>;

export const PrescriptionUpsertPolicySchema = z.object({
    medicineNameMinLength: z.number(),
    medicineNameMaxLength: z.number(),
    doseMaxLength: z.number(),
    timeMaxLength: z.number(),
    frequencyMaxLength: z.number(),
    durationMaxLength: z.number(),
    instructionsMaxLength: z.number(),
});
export type PrescriptionUpsertPolicy = z.infer<typeof PrescriptionUpsertPolicySchema>;
