import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { z } from "zod";

export const PrescriptionDetailsSchema = z.object({
    prescriptionId: z.coerce.string(),
    doctorId: z.coerce.string(),
    patientId: z.coerce.string(),
    visitId: z.coerce.string(),
    visitType: z.string().transform((val) => VisitInternalCategory.requireFromValue(val)),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    meanTime: z.string().nullable(),
});
export type PrescriptionDetails = z.infer<typeof PrescriptionDetailsSchema>;


export const PrescriptionDetailsSaveReqSchema = z.object({
    prescriptionId: z.coerce.string(),
    doctorId: z.coerce.string(),
    patientId: z.coerce.string(),
    visitId: z.coerce.string(),
    visitType: z.string(),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    meanTime: z.string().nullable(),
});
export type PrescriptionDetailsSaveReq = z.infer<typeof PrescriptionDetailsSaveReqSchema>;