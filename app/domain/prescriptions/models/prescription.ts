import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { z } from "zod";

export const PrescriptionDetailsSchema = z.object({
    prescriptionId: z.coerce.string(),
    doctorId: z.coerce.string().nullable(),
    patientId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    visitType: z.string().transform((val) => VisitInternalCategory.requireFromValue(val)),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    medIntakeTiming: z.string().nullable(),
});
export type PrescriptionDetails = z.infer<typeof PrescriptionDetailsSchema>;